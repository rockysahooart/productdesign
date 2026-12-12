#!/usr/bin/env python3
"""05W logical traffic (owner, 2026-12-01 addendum: "lightweight, logical city traffic"; it replaced the first pass's
154 CSS-animated cars on every visible lane).

The Landing city (world-dusk.svg) is one flat drawing, so a car laid over it would cross the buildings in front of its
street. The city generator knows every street and every volume, so the traffic is built from the same geometry:

  - the routes: four block loops near the sculpture, inside the 1440 desktop view and, first, the phone view (square A
    and its streets excluded); a car keeps the block's inner lane (right-hand, 0.22 cell off each street's centre
    line, the generator's own lane offset) and turns at each corner. Adjacent blocks use opposite lanes, so no two
    routes share one;
  - the junctions: the loop corners, each with an offset into one shared 8 s signal cycle (traffic.json);
  - the cars: 2 per loop, the generator's own low-poly vehicles (vehicle(): body, cabin, glass, wheels) in its kinds
    and colours, drawn once per heading (4 shapes per car); w05.js moves them (one requestAnimationFrame loop);
  - the occlusion: one vector mask. For each route side, its band (the lane strip raised to car height, 0.6 cell on
    into each junction for the turn) is open, and every volume in front of it (a building, a parked car, a shelter, a
    pole on the nearer side) is cut out with its exact iso silhouette, so a car passes behind buildings;
  - the static traffic in world-dusk.svg (<g id="Traffic">) is removed, so moving cars never meet painted ones; the
    phone raster is re-made from that city (python3 tools/w05_build.py --phone). Parked cars along the kerbs stay.

    python3 tools/w05_traffic.py      # writes assets/vf/w05/traffic.svg and traffic.json, strips world-dusk.svg, meta
"""
import json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import w05_build as WB  # noqa: E402
G = WB.G
import r4lib as R  # noqa: E402  (on sys.path through w05_build)

OUT = WB.OUT
REG = (150.0, -220.0, 1980.0, 1360.0)   # world px seen by the Landing camera at every size, phones included (measured)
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
        elif k.startswith('Airport') and it.get('pr') and it['pr']['h'] >= 0.3:
            # THE AIRPORT's volumes (owner, 2026-12-11: "cars are going through the tower"): the tower, terminal,
            # hangars, garage and the rest are their own kind, so they occluded nothing until listed here; flat or
            # low pieces (markings, lights, vehicles under 0.3 cell) stay out, as the city's ground does
            p = it['pr']
            if p.get('occ'):   # the volume's own boxes where its bounding box is not its shape (the tower: shaft, cab, mast)
                for (ox, oy, ow, od, oz, oh) in p['occ']:
                    qq = boxhull(ox, oy, ow, od, oz, oh)
                    solid.append(dict(c=(ox + ow / 2, oy + od / 2), q=qq, b=bbox(qq)))
                continue
            q = boxhull(p['x'], p['y'], p['w'], p['d'], p.get('z0', 0.0), p['h'] + 0.1)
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
    # LOGICAL TRAFFIC (owner, 2026-12-01 addendum): 4 block loops on the generator's own lanes, right-hand traffic (0.22
    # cell off each street's centre line, the generator's lane), 2 cars each; junctions at the loop corners share one
    # timed signal cycle (offset per junction); w05.js moves the cars (one requestAnimationFrame loop)
    VIEW_D = (283, 317, 1886, 1319); VIEW_P = (1221, 2, 1785, 1222)   # world px: the 1440 desktop and the phone Landing views
    inpl = L['inplaza']
    def wpx(X, Y):
        q = R.P(X, Y); return (q[0] * s, q[1] * s)
    cands = []
    for li in range(-40, 60, 5):
        for lj in range(-40, 60, 5):
            x0_, y0_, x1_, y1_ = li - 0.5, lj - 0.5, li + 4.5, lj + 4.5
            pts_ = [(x0_, y0_), (x1_, y0_), (x1_, y1_), (x0_, y1_), ((x0_ + x1_) / 2, y0_), (x1_, (y0_ + y1_) / 2), ((x0_ + x1_) / 2, y1_), (x0_, (y0_ + y1_) / 2)]
            if any(inpl(X, Y, 0.6) for X, Y in pts_):
                continue
            wp = [wpx(X, Y) for X, Y in pts_[:4]]
            ind = all(VIEW_D[0] + 40 < x < VIEW_D[2] - 40 and VIEW_D[1] + 40 < y < VIEW_D[3] - 40 for x, y in wp)
            inp = all(VIEW_P[0] + 20 < x < VIEW_P[2] - 20 and VIEW_P[1] + 20 < y < VIEW_P[3] - 20 for x, y in wp)
            if not ind:
                continue
            c = wpx(li + 2, lj + 2); A_ = wpx(*WB.A)
            cands.append((0 if inp else 1, abs(c[0] - A_[0]) + abs(c[1] - A_[1]) * 1.5, (x0_, y0_, x1_, y1_)))
    cands.sort()
    loops = []
    for _, _, lp in cands:
        if all(abs(lp[0] - o_[0]) + abs(lp[1] - o_[1]) >= 5 for o_ in loops):   # distinct blocks (adjacent ones share no lane: opposite directions)
            loops.append(lp)
        if len(loops) == 4:
            break
    junc = {}
    for lp in loops:
        for X, Y in ((lp[2], lp[1]), (lp[2], lp[3]), (lp[0], lp[3]), (lp[0], lp[1])):
            junc.setdefault('%g,%g' % (X, Y), round(R.H(X, Y, 31) * 8.0, 2))
    # the lanes the cars use: each loop side, its own lane (right-hand, inside the block), from corner to corner and 0.6
    # cell on into each junction so a turning car stays inside its band; nothing else is masked (the mask is per frame)
    lanes = []
    for lp in loops:
        bx0, by0, bx1, by1 = lp
        for ax, cc, dirn, a_, b_ in ((0, by0, 1, bx0, bx1), (1, bx1, 1, by0, by1), (0, by1, -1, bx0, bx1), (1, bx0, -1, by0, by1)):
            lane = 0.22 * dirn
            XY = (lambda u, cc=cc, lane=lane: (u, cc + lane)) if ax == 0 else (lambda u, cc=cc, lane=lane: (cc - lane, u))
            lanes.append(dict(ax=ax, cc=cc, dirn=dirn, lane=lane, u0=a_ + 0.6, u1=b_ - 0.6, XY=XY))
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
    KINDS = [('car', 70), ('taxi', 10), ('van', 14), ('truck', 6)]
    cars = []
    for li_, lp in enumerate(loops):
        f = round(max(0.3, sc.F((lp[0] + lp[2]) / 2, (lp[1] + lp[3]) / 2)) * 5) / 5
        for j in range(2):
            h = R.H(li_, j, 23) * 100; kind = 'car'
            for kk, w in KINDS:
                if h < w:
                    kind = kk; break
                h -= w
            col = '#8a7740' if kind == 'taxi' else CC[int(R.H(li_, j, 7) * len(CC)) % len(CC)]
            sym = []
            for hd, (ax, dirn) in enumerate(((0, 1), (1, 1), (0, -1), (1, -1))):
                key = 'w05c%d%d%d' % (li_, j, hd)
                shapes[key] = '<g id="%s">%s</g>' % (key, R.vehicle(FixF(f), 0.0, 0.0, ax, dirn, kind, col))
                sym.append(key)
            cars.append(dict(loop=li_, u=round(j * 10.0 + R.H(li_, j, 29) * 3, 2), sym=sym))
    o0 = R.P(0.0, 0.0)
    tj = dict(s=s, KX=KX, KY=KY, CELL=CELL, O=[round(o0[0], 3), round(o0[1], 3)], loops=[list(l) for l in loops], junctions=junc, cars=cars,
              cycle=8.0, green=3.6, speed=1.0, stopLine=0.9, gap=1.4)
    json.dump(tj, open(os.path.join(OUT, 'traffic.json'), 'w'), separators=(',', ':'))
    # the layer is only as large as the routes (world px, + a car's height and a margin): it was the whole visible city
    # (1830 x 1580), which cost a phone 90-140 MB of layer memory in WebKit for four blocks of cars (measured)
    allb = [v for ln in lanes for v in boxhull(*((ln['u0'] - 1.2, ln['cc'] + ln['lane'] - 0.27, ln['u1'] - ln['u0'] + 2.4, 0.54) if ln['ax'] == 0 else (ln['cc'] - ln['lane'] - 0.27, ln['u0'] - 1.2, 0.54, ln['u1'] - ln['u0'] + 2.4)), 0, 0.8)]
    x0 = math.floor(min(v[0] for v in allb) * s) - 12; y0 = math.floor(min(v[1] for v in allb) * s) - 12
    x1 = math.ceil(max(v[0] for v in allb) * s) + 12; y1 = math.ceil(max(v[1] for v in allb) * s) + 12
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%.0f %.0f %.0f %.0f" overflow="visible">'
           '<defs>%s%s<mask id="w05tm" maskUnits="userSpaceOnUse" x="%.0f" y="%.0f" width="%.0f" height="%.0f">'
           '<g transform="scale(%.5f)">%s</g></mask></defs>'
           '<g mask="url(#w05tm)"><g id="w05-cars" transform="scale(%.5f)"></g></g></svg>') % (
        x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0, ''.join(shapes.values()), ''.join(clips), x0, y0, x1 - x0, y1 - y0, s, ''.join(mask), s)
    open(os.path.join(OUT, 'traffic.svg'), 'w').write(svg)
    # the static traffic leaves the Landing city
    p = os.path.join(OUT, 'world-dusk.svg')
    cur = open(p).read()
    stripped, ng = strip_traffic(cur)
    if ng:
        open(p, 'w').write(stripped)
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    meta['traffic'] = dict(box=[x0, y0, x1 - x0, y1 - y0], lanes=len(lanes), cars=len(cars), loops=len(loops), bytes=len(svg))
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'meta.js'), 'w').write('/* generated by tools/w05_build.py */\nwindow.W05_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('loops', loops, 'junctions', len(junc), 'lanes', len(lanes), 'cars', len(cars), 'traffic.svg', len(svg) // 1024, 'KB', 'static traffic groups removed', ng,
          'world-dusk', len(cur) // 1024, '->', len(stripped) // 1024, 'KB')


if __name__ == '__main__':
    main()
