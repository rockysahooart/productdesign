#!/usr/bin/env python3
"""05W moving traffic (owner, 2026-12-01 addendum: "subtle, believable low-poly moving traffic on the streets").

The Landing city (world-dusk.svg) is one flat drawing, so a car laid over it would cross the buildings in front of its
street. The city generator knows every street and every volume, so the traffic is built from the same geometry:

  - the lanes: each street the Landing camera sees (at every desktop and tablet size, measured: world px x 150-1980,
    y -130-1360), both directions, at the generator's own lane offset (0.22 of a cell); a lane runs the whole visible
    street, so a car starts and ends off screen (it fades over its first and last 4% where a street ends at a square);
  - the cars: the generator's own low-poly vehicles (vehicle(): body, cabin, glass, wheels), its kinds and colours,
    1 per ~20 cells of lane, one steady speed per lane (0.7-1.2 cells/s), so no car overtakes another;
  - the occlusion: one vector mask. For each lane, its band (the lane strip raised to car height) is open, and every
    volume in front of that lane (a building, a parked car, a shelter, a pole on the nearer side) is cut out of it with
    its exact iso silhouette. A car is drawn only where nothing stands in front of it, so it passes behind buildings;
  - the static traffic in world-dusk.svg (the generator's parked-in-lane vehicles, <g id="Traffic">) is removed, so
    moving cars never meet painted ones. Parked cars along the kerbs stay. The phone raster and the night city keep
    their static traffic (no moving traffic on phones, and none in the Projects district).

    python3 tools/w05_traffic.py      # writes assets/vf/w05/traffic.svg, strips traffic from world-dusk.svg, meta
"""
import json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import w05_build as WB  # noqa: E402
G = WB.G
import r4lib as R  # noqa: E402  (on sys.path through w05_build)

OUT = WB.OUT
REG = (150.0, -130.0, 1980.0, 1360.0)   # world px seen by the Landing camera at every non-phone size (measured)
KX, KY, KZ, CELL = WB.KX, WB.KY, WB.KZ, WB.CELL


def hull(p):
    p = sorted(set(p))
    if len(p) < 3:
        return p
    def cr(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for q in p:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], q) <= 0:
            lo.pop()
        lo.append(q)
    for q in reversed(p):
        while len(up) >= 2 and cr(up[-2], up[-1], q) <= 0:
            up.pop()
        up.append(q)
    return lo[:-1] + up[:-1]


def boxhull(x, y, w, d, z0, h):
    return hull([R.P(a, b, z) for a in (x, x + w) for b in (y, y + d) for z in (z0, z0 + h)])


def overlap(a, b):
    """convex polygons a, b intersect (separating axis test)"""
    for P_ in (a, b):
        for i in range(len(P_)):
            p1, p2 = P_[i], P_[(i + 1) % len(P_)]
            nx, ny = p2[1] - p1[1], p1[0] - p2[0]
            pa = [nx * v[0] + ny * v[1] for v in a]; pb = [nx * v[0] + ny * v[1] for v in b]
            if max(pa) < min(pb) or max(pb) < min(pa):
                return False
    return True


def bbox(q):
    xs = [v[0] for v in q]; ys = [v[1] for v in q]
    return min(xs), min(ys), max(xs), max(ys)


def pts(q):
    return ' '.join('%.1f,%.1f' % v for v in q)


def strip_traffic(svg):
    """remove every <g id="Traffic">...</g> run (balanced), leaving all else byte-identical"""
    out, i, n = [], 0, 0
    while True:
        k = svg.find('<g id="Traffic">', i)
        if k < 0:
            out.append(svg[i:]); break
        out.append(svg[i:k]); depth = 0
        for m in re.finditer(r'<(/?)g\b[^>]*?(/?)>', svg[k:]):
            if m.group(2):
                continue
            depth += -1 if m.group(1) else 1
            if depth == 0:
                i = k + m.end(); n += 1; break
    return ''.join(out), n


def main():
    s_dusk, m = WB.world(WB.SUN, 'W05_DUSK', False)
    L = G.LAST; s = L['s']; sc = L['sc']; items = L['items']
    R0 = (REG[0] / s, REG[1] / s, REG[2] / s, REG[3] / s)           # the region in generator units
    def inreg(p, mg=0):
        return R0[0] - mg < p[0] < R0[2] + mg and R0[1] - mg < p[1] < R0[3] + mg
    # streets -> contiguous runs
    runs = {}
    for ax, cc, s0, s1 in L['segs']:
        runs.setdefault((ax, cc), []).append((s0, s1))
    lanes = []
    for (ax, cc), sg in sorted(runs.items()):
        sg.sort(); cur = [sg[0][0], sg[0][1]]; merged = []
        for a, b in sg[1:]:
            if abs(a - cur[1]) < 1e-6:
                cur[1] = b
            else:
                merged.append(cur); cur = [a, b]
        merged.append(cur)
        for a, b in merged:
            for dirn in (1, -1):
                lane = 0.22 * dirn
                XY = (lambda u, cc=cc, lane=lane: (u, cc + lane)) if ax == 0 else (lambda u, cc=cc, lane=lane: (cc - lane, u))
                us = [a + (b - a) * t / 200.0 for t in range(201)]
                vis = [u for u in us if inreg(R.P(*XY(u)), 140 / s)]
                if len(vis) < 4:
                    continue
                u0, u1 = vis[0], vis[-1]
                if u1 - u0 < 3:
                    continue
                # a lane that ends inside the view (at a square) fades there; one that leaves the view does not show its ends
                lanes.append(dict(ax=ax, cc=cc, dirn=dirn, lane=lane, u0=u0, u1=u1, XY=XY))
    # occluders: everything solid that is not the static traffic
    solid = []
    for it in items:
        k = it['kind']
        if k == 'Traffic':
            continue
        if k == 'Buildings':
            p = it['pr']; q = boxhull(p['x'], p['y'], p['w'], p['d'], p.get('z0', 0.0), p['h'] + 0.25)
        elif k == 'Parked cars':
            q = boxhull(it['x'], it['y'], it['w'], it['d'], 0, 0.55)
        elif k == 'Transit stops':
            q = boxhull(it['x'] - 0.3, it['y'] - 0.3, 0.9, 0.9, 0, 0.7)
        elif k in ('Street lights', 'Traffic signals'):
            q = boxhull(it['x'] - 0.04, it['y'] - 0.04, 0.12, 0.12, 0, 1.45)
        elif k == 'Utility poles' and it['w'] > 0.02:
            q = boxhull(it['x'] - 0.04, it['y'] - 0.04, 0.12, 0.12, 0, 1.9)
        else:
            continue
        solid.append(dict(c=(it['x'] + it['w'] / 2, it['y'] + it['d'] / 2), q=q, b=bbox(q)))
    KINDS = [('car', 76), ('taxi', 8), ('van', 10), ('truck', 6)]
    CC = ['#4a3a3a', '#3a4a4c', '#4c4a42', '#3c4252', '#55565a', '#2f3e3a', '#5a5650', '#383840', '#4a4038']
    class FixF:  # the generator's depth tone, held for a whole lane (shapes are then shared)
        def __init__(self, f):
            self.f = f
        def F(self, X, Y):
            return self.f
    clips, mask, cars, shapes = [], [], [], {}
    for li, ln in enumerate(lanes):
        ax, dirn, u0, u1, XY, lane = ln['ax'], ln['dirn'], ln['u0'] - 1.2, ln['u1'] + 1.2, ln['XY'], ln['lane']
        # the lane band: the strip the cars occupy, raised to car height
        if ax == 0:
            band = boxhull(u0, ln['cc'] + lane - 0.27, u1 - u0, 0.54, 0, 0.8)
        else:
            band = boxhull(ln['cc'] - lane - 0.27, u0, 0.54, u1 - u0, 0, 0.8)
        bb = bbox(band)
        front = []
        for o in solid:
            depth_ok = (o['c'][1] > ln['cc'] + lane + 0.05) if ax == 0 else (o['c'][0] > ln['cc'] - lane + 0.05)
            if not depth_ok:
                continue
            ob = o['b']
            if ob[0] > bb[2] or ob[2] < bb[0] or ob[1] > bb[3] or ob[3] < bb[1]:
                continue
            if overlap(o['q'], band):
                front.append(o['q'])
        clips.append('<clipPath id="w05tc%d"><polygon points="%s"/></clipPath>' % (li, pts(band)))
        mask.append('<g clip-path="url(#w05tc%d)"><polygon points="%s" fill="#fff"/>%s</g>' % (
            li, pts(band), ''.join('<polygon points="%s" fill="#000"/>' % pts(q) for q in front)))
        # cars: one per ~9 cells, a steady lane speed
        Ln = u1 - u0
        n = max(1, int(round(Ln / 20.0)))
        speed = 0.7 + 0.5 * R.H(ln['cc'], ax, dirn, 21)
        dur = Ln / speed
        for j in range(n):
            h = R.H(ln['cc'], ax, dirn, j, 23)
            t = h * 100; kind = 'car'
            for kk, w in KINDS:
                if t < w:
                    kind = kk; break
                t -= w
            col = '#8a7740' if kind == 'taxi' else CC[int(R.H(ln['cc'], ax, dirn, j, 7) * len(CC)) % len(CC)]
            start = u0 if dirn > 0 else u1
            X, Y = XY(start)
            # one shape per kind / heading / colour / depth tone, drawn at the origin and placed by <use>
            f = round(max(0.3, sc.F(*XY((u0 + u1) / 2))) * 5) / 5
            key = 'w05v%s%d%d%s%d' % (kind[0], ax, dirn + 1, col[1:], int(f * 10))
            if key not in shapes:
                shapes[key] = '<g id="%s">%s</g>' % (key, R.vehicle(FixF(f), 0.0, 0.0, ax, dirn, kind, col))
            o = R.P(0.0, 0.0); q = R.P(X, Y)
            du = (u1 - u0) * dirn
            dx = (KX * CELL * du) if ax == 0 else (-KX * CELL * du)
            dy = KY * CELL * du
            delay = -dur * ((j + 0.15 + 0.7 * R.H(ln['cc'], dirn, j, 29)) / n)
            # the car's whole route, in world px (w05.js drops cars whose route never crosses the view)
            e0, e1 = R.P(*XY(u0)), R.P(*XY(u1))
            rb = (min(e0[0], e1[0]) * s - 30, min(e0[1], e1[1]) * s - 30, max(e0[0], e1[0]) * s + 30, max(e0[1], e1[1]) * s + 30)
            cars.append('<use href="#%s" x="%.1f" y="%.1f" class="w05-car" data-r="%.0f %.0f %.0f %.0f" style="--dx:%.1fpx;--dy:%.1fpx;animation-duration:%.1fs;animation-delay:%.1fs"/>'
                        % (key, q[0] - o[0], q[1] - o[1], rb[0], rb[1], rb[2], rb[3], dx, dy, dur, delay))
    x0, y0, x1, y1 = REG
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%.0f %.0f %.0f %.0f" overflow="visible">'
           '<defs>%s%s<mask id="w05tm" maskUnits="userSpaceOnUse" x="%.0f" y="%.0f" width="%.0f" height="%.0f">'
           '<g transform="scale(%.5f)">%s</g></mask></defs>'
           '<g mask="url(#w05tm)"><g transform="scale(%.5f)">%s</g></g></svg>') % (
        x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0, ''.join(shapes.values()), ''.join(clips), x0, y0, x1 - x0, y1 - y0, s, ''.join(mask), s, ''.join(cars))
    open(os.path.join(OUT, 'traffic.svg'), 'w').write(svg)
    # the static traffic leaves the Landing city
    p = os.path.join(OUT, 'world-dusk.svg')
    cur = open(p).read()
    stripped, ng = strip_traffic(cur)
    if ng:
        open(p, 'w').write(stripped)
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    meta['traffic'] = dict(box=[x0, y0, x1 - x0, y1 - y0], lanes=len(lanes), cars=len(cars), bytes=len(svg))
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'meta.js'), 'w').write('/* generated by tools/w05_build.py */\nwindow.W05_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('lanes', len(lanes), 'cars', len(cars), 'traffic.svg', len(svg) // 1024, 'KB', 'static traffic groups removed', ng,
          'world-dusk', len(cur) // 1024, '->', len(stripped) // 1024, 'KB')


if __name__ == '__main__':
    main()
