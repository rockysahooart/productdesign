#!/usr/bin/env python3
"""05W assets: one persistent isometric city (both civic squares), the Landing's Glass Plinth and the VFINAL2
twelve-sheet sculpture, generated from the same deterministic city generator that drew every approved 05W Figma frame
(tools/w05/gen6lib.py; per-lot seeds from absolute lot coordinates, so every camera sees one city).

  python3 tools/w05_build.py            # writes assets/vf/w05/*

Outputs (all self-hosted, no runtime requests elsewhere):
  world-dusk.svg    the Landing light (SUNSET mood), full camera path, approved light levels, golden accents
  world-night.svg   the same geometry in the Projects district light (DISTRICT mood)
  world-phone-dusk.webp / world-phone-night.webp   2x rasters of the phone camera path (memory-safe on phones)
  plinth.svg        the Landing Glass Plinth (warm glass) in world coordinates
  sculpture.svg     the twelve VFINAL2 sheets (thin illuminated contours, localized glow), one <g> per sheet
  meta.json         world size, base scale, camera anchors for square A (Landing) and square B (Projects district)

Approved decisions encoded here (05W FINAL HANDOFF, owner 2026-12-01): environment light levels (floor light 30%,
atmosphere 35% of WINNERS), golden accents (#F3C15A / #E9A832 on about a third of streetlamps and a few lit windows),
sheet edges (#FFD3A6 contour, #F28A4C glow, dark warm faces), warm Landing plinth glass.
"""
import json, math, os, re, sys, base64, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(HERE, 'w05'))
import gen6lib as G  # noqa: E402

OUT = os.path.join(ROOT, 'assets', 'vf', 'w05')
KX, KY, KZ, CELL = .70711, .40825, .8165, 54.0
S0 = 0.7516                      # base scale = the Projects district camera (sharpest needed); Landing shows it at .898x
X0, X1, Y0, Y1 = -2000, 2600, -950, 1250   # world box in iso units (covers every device camera along the path)
A, B = (7.0, 7.0), (27.0, -5.0)  # civic squares: Landing (A) and the Projects district (B)
RA, RB = 6.9, 7.8
SUN = dict(haze='#21130b', lit='#eda15a', glow='#ef6a24', glow2='#b8441c', floor='#3a2622')
DIS = dict(haze='#0b0908', lit='#7a5236', glow='#3a1d10', glow2='#2a160c', floor='#120d0a')


def iso(X, Y, Z=0.0):
    return (KX * CELL * (X - Y), KY * CELL * (X + Y) - KZ * CELL * Z)


def wpx(X, Y, Z=0.0):
    """world pixel of a city point (the SVG's own coordinates)"""
    q = iso(X, Y, Z)
    return ((q[0] - X0) * S0, (q[1] - Y0) * S0)


W = int((X1 - X0) * S0)
H = int((Y1 - Y0) * S0)
FOCAL = wpx(*A)   # the generator places world point A at this pixel when centre = A


def accents(svg, mood_lit):
    """golden-yellow practical light, sparingly: every third street light's lamp, about one lit window path in six"""
    n = [0]

    def lamp(m):
        n[0] += 1
        g = m.group(0)
        if n[0] % 3 != 1:
            return g
        return g.replace('#e9d3a6', '#F3C15A').replace('#b8a27a', '#E9A832').replace('fill="#f1cf96"', 'fill="#F3C15A"')
    svg = re.sub(r'<g id="Street light">.*?</g>', lamp, svg)
    k = [0]

    def win(m):
        k[0] += 1
        return m.group(0).replace(mood_lit, '#F3C15A') if k[0] % 6 == 3 else m.group(0)
    svg = re.sub(r'fill="%s"' % re.escape(mood_lit), win, svg)
    return svg


def levels(svg):
    """approved environment light (share of WINNERS): floor light 30%, atmosphere 35%"""
    svg = svg.replace('<g id="Floor light (mood)"', '<g id="Floor light (mood)" opacity=".30"', 1)
    svg = svg.replace('<g id="Atmosphere · haze over the far city, horizon wash"',
                      '<g id="Atmosphere · haze over the far city, horizon wash" opacity=".35"', 1)
    return svg


def world(mood, key, quiet):
    G.MOODS[key] = mood
    cfg = dict(v='26A', kind='W', sz='D', W=W, H=H, s=S0, focal=FOCAL, plaza=14, disk=RA,
               squares=[(A[0], A[1], RA), (B[0], B[1], RB)], centre=A, quiet=quiet, sparse=False, ui=[],
               out=os.path.join(tempfile.gettempdir(), 'w05_%s.svg' % key))
    fn, m = G.render(key, cfg)
    s = open(fn).read()
    s = levels(s)
    s = accents(s, mood['lit'])
    return s, m


# ---------------------------------------------------------------- plinth (warm Landing glass) and sculpture
def P(X, Y, Z=0.0):
    return wpx(X, Y, Z)


def pts(a):
    return ' '.join('%.2f,%.2f' % p for p in a)


def boxp(x, y, w, d, z0, h, top, left, right, eo, ew, edge='#F6D2B4'):
    L = [P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)]
    R = [P(x + w, y, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x + w, y, z0 + h)]
    T = [P(x, y, z0 + h), P(x + w, y, z0 + h), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)]
    st = 'stroke="%s" stroke-opacity="%.2f" stroke-width="%.2f" stroke-linejoin="round"' % (edge, eo, ew)
    return ''.join('<polygon class="%s" points="%s" fill="%s" %s/>' % (n, pts(q), f, st)
                   for n, q, f in (('l', L, left), ('r', R, right), ('t', T, top)))


def plinth(a=5.0, Z=1.49, ring=6.0):
    X, Y = A
    ew = 1.0
    g = []
    n = 128
    rp = [P(X + ring * math.cos(2 * math.pi * i / n), Y + ring * math.sin(2 * math.pi * i / n)) for i in range(n)]
    g.append('<polygon class="ring" points="%s" fill="none" stroke="#e58a4f" stroke-opacity=".40" stroke-width="%.2f"/>' % (pts(rp), ew))
    sh = [P(X - a / 2 - .1, Y - a / 2 + .4), P(X + a / 2 + .9, Y - a / 2 + .4), P(X + a / 2 + .9, Y + a / 2 + 1.2), P(X - a / 2 - .1, Y + a / 2 + 1.2)]
    g.append('<polygon class="shadow" points="%s" fill="#000" fill-opacity=".38" filter="url(#w05soft)"/>' % pts(sh))
    g.append('<g class="plate">' + boxp(X - a / 2 - .18, Y - a / 2 - .18, a + .36, a + .36, 0, .1, '#2E2420', '#3A2D27', '#221A16', .10, ew) + '</g>')
    g.append('<g class="slab">' + boxp(X - a / 2, Y - a / 2, a, a, .1, Z - .1, 'url(#w05gT)', 'url(#w05gL)', 'url(#w05gR)', .22, ew) + '</g>')
    gl = ''
    for t in range(1, int(a * 5)):
        u = t * .2
        p1 = P(X - a / 2 + u, Y - a / 2, Z); p2 = P(X - a / 2 + u, Y + a / 2, Z)
        p3 = P(X - a / 2, Y - a / 2 + u, Z); p4 = P(X + a / 2, Y - a / 2 + u, Z)
        gl += '<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/><line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/>' % (p1 + p2 + p3 + p4)
    g.append('<g class="grid" stroke="#8A6A58" stroke-width=".5" stroke-opacity=".30">%s</g>' % gl)
    e1 = P(X - a / 2, Y + a / 2, Z); e2 = P(X + a / 2, Y + a / 2, Z); e3 = P(X + a / 2, Y - a / 2, Z)
    g.append('<polyline class="rim" points="%s" fill="none" stroke="#f6b98a" stroke-opacity=".5" stroke-width="1.1"/>' % pts([e1, e2, e3]))
    k = ring / math.sqrt(2)
    for nm, (mx, my), h, top in (('mk-l', (X - k, Y + k), .5, '#f2c49e'), ('mk-r', (X + k, Y - k), .5, '#f2c49e'), ('pillar', (X + k, Y + k), .9, '#F3C15A')):
        g.append('<g class="%s">' % nm + boxp(mx - .13, my - .13, .26, .26, 0, h, top, '#5A463C', '#3A2C25', .12, .8) + '</g>')
    defs = ('<filter id="w05soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>'
            '<linearGradient id="w05gT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86675a"/><stop offset="1" stop-color="#634c40"/></linearGradient>'
            '<linearGradient id="w05gL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8826a"/><stop offset="1" stop-color="#86644f"/></linearGradient>'
            '<linearGradient id="w05gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#563a2c"/><stop offset="1" stop-color="#3e2a20"/></linearGradient>')
    top_c = P(X, Y, Z)
    return ''.join(g), defs, dict(top=top_c, a=a, Z=Z, ring=ring, halfw=KX * CELL * a * S0)


def compact(a=5.0, Z=1.39):
    """the gallery's compact Glass Plinth: the Orbit plinth in its Projects state (warm night glass), without ring and floor"""
    X, Y = B
    g = []
    sh = [P(X - a / 2 - .1, Y - a / 2 + .4), P(X + a / 2 + .9, Y - a / 2 + .4), P(X + a / 2 + .9, Y + a / 2 + 1.2), P(X - a / 2 - .1, Y + a / 2 + 1.2)]
    g.append('<polygon class="shadow" points="%s" fill="#000" fill-opacity=".5" filter="url(#w05csoft)"/>' % pts(sh))
    g.append('<g class="plate">' + boxp(X - a / 2 - .18, Y - a / 2 - .18, a + .36, a + .36, 0, .1, '#2E2420', '#3A2D27', '#221A16', .08, 1) + '</g>')
    g.append('<g class="slab">' + boxp(X - a / 2, Y - a / 2, a, a, .1, Z - .1, 'url(#w05cT)', 'url(#w05cL)', 'url(#w05cR)', .18, 1) + '</g>')
    gl = ''
    for t in range(1, int(a * 5)):
        u = t * .2
        p1 = P(X - a / 2 + u, Y - a / 2, Z); p2 = P(X - a / 2 + u, Y + a / 2, Z)
        p3 = P(X - a / 2, Y - a / 2 + u, Z); p4 = P(X + a / 2, Y - a / 2 + u, Z)
        gl += '<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/><line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/>' % (p1 + p2 + p3 + p4)
    g.append('<g class="grid" stroke="#8A6A58" stroke-width=".5" stroke-opacity=".30">%s</g>' % gl)
    e1 = P(X - a / 2, Y + a / 2, Z); e2 = P(X + a / 2, Y + a / 2, Z); e3 = P(X + a / 2, Y - a / 2, Z)
    g.append('<polyline class="rim" points="%s" fill="none" stroke="#F6B98A" stroke-opacity=".35" stroke-width="1.1"/>' % pts([e1, e2, e3]))
    defs = ('<filter id="w05csoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>'
            '<linearGradient id="w05cT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5E4A40"/><stop offset="1" stop-color="#46372F"/></linearGradient>'
            '<linearGradient id="w05cL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5E4E"/><stop offset="1" stop-color="#5F4839"/></linearGradient>'
            '<linearGradient id="w05cR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C2A21"/><stop offset="1" stop-color="#2C1F18"/></linearGradient>')
    return ''.join(g), defs, P(X, Y, Z)


def sheets(top, halfw, lift=8.0, fit=0.78):
    """the twelve VFINAL2 sheets from their measured face polygons (live build, 1.05 s), seated on the plinth top"""
    D = json.load(open(os.path.join(HERE, 'w05', 'v2faces.json')))

    def area(q):
        return abs(sum(q[i][0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * q[i][1] for i in range(4))) / 2
    boxes = []
    for o in D['out']:
        F = {f['c']: f for f in o['faces']}
        if 'tp' not in F or area(F['tp']['q']) < 50 or o['op'] < .05:
            continue
        boxes.append(F)
    boxes.sort(key=lambda F: -sum(p[1] for p in F['tp']['q']) / 4)
    bot = boxes[0]['tp']['q']
    bc = (sum(p[0] for p in bot) / 4, sum(p[1] for p in bot) / 4)
    bhw = (max(p[0] for p in bot) - min(p[0] for p in bot)) / 2
    f = fit * halfw / bhw
    tf = lambda p: (top[0] + (p[0] - bc[0]) * f, top[1] - lift + (p[1] - bc[1]) * f)
    out = []
    for n, F in enumerate(boxes):
        parts = []
        for c, nm, col in (('fl', 'l', '#4A3328'), ('fr', 'r', '#2A1D17')):
            q = [tf(p) for p in F[c]['q']]
            if area(q) < .3:
                continue
            parts.append('<polygon class="%s" points="%s" fill="%s"/>' % (nm, pts(q), col))
        q = [tf(p) for p in F['tp']['q']]
        parts.append('<polygon class="t" points="%s" fill="#2d221d" stroke="#FFD3A6" stroke-width=".9" '
                     'stroke-linejoin="round" vector-effect="non-scaling-stroke" filter="url(#w05glow)"/>' % pts(q))
        out.append('<g class="sheet" data-i="%d">%s</g>' % (n + 1, ''.join(parts)))
    sq = [tf(p) for p in bot]
    sq = [(x, y + lift * .9) for x, y in sq]
    shadow = '<polygon class="contact" points="%s" fill="#000" fill-opacity=".42" filter="url(#w05sb)"/>' % pts(sq)
    contact = sq
    defs = ('<filter id="w05glow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#F28A4C" flood-opacity=".28"/></filter>'
            + '<filter id="w05sb" x="-30%%" y="-30%%" width="160%%" height="160%%"><feGaussianBlur stdDeviation="%.1f"/></filter>' % (6 * f))
    cx = sum(p[0] for p in contact) / 4
    cy = sum(p[1] for p in contact) / 4
    gold = '<rect class="gold" x="%.1f" y="%.1f" width="%.1f" height="1" fill="#F3C15A" fill-opacity=".4"/>' % (cx - halfw * .3, cy, halfw * .6)
    return shadow + gold + ''.join(out), defs


def crop_svg(body, defs, pad=40):
    nums = [float(v) for v in re.findall(r'(-?\d+\.\d+),(-?\d+\.\d+)', body) for v in v]
    xs, ys = nums[0::2], nums[1::2]
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%.1f %.1f %.1f %.1f">'
           '<defs>%s</defs>%s</svg>') % (round(x1 - x0), round(y1 - y0), x0, y0, x1 - x0, y1 - y0, defs, body)
    return svg, [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]


# ---------------------------------------------------------------- phone rasters (2x WebP via local headless Chrome)
# iso units: the phone camera path. Widened on the left (was x0 -360) for the pulled-back phone camera (owner,
# 2026-12-01: s .52 and solved per viewport, down to .42 on a 320 x 568), whose view of square A reached past the raster's
# left edge; the density follows that camera (2 x .52, was 2 x .62), so the raster has fewer pixels than before.
PHONE = dict(x0=-760, x1=1760, y0=-960, y1=1250)


def phone_raster(svg_path, out_path, scale=2 * 0.52):
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    from cdp import Browser
    vx = (PHONE['x0'] - X0) * S0; vy = (PHONE['y0'] - Y0) * S0
    vw = (PHONE['x1'] - PHONE['x0']) * S0; vh = (PHONE['y1'] - PHONE['y0']) * S0
    k = scale / S0
    cw, ch = int(vw * k), int(vh * k)
    data = base64.b64encode(open(svg_path, 'rb').read()).decode()
    b = Browser(port=9361)
    try:
        b.call('Emulation.setDeviceMetricsOverride', width=400, height=400, deviceScaleFactor=1, mobile=False)
        b.goto('about:blank', settle=.2)
        url = b.eval("""(async()=>{const im=new Image();im.src='data:image/svg+xml;base64,%s';await im.decode();
          const c=document.createElement('canvas');c.width=%d;c.height=%d;const x=c.getContext('2d');
          x.drawImage(im,%f,%f,%f,%f,0,0,%d,%d);return c.toDataURL('image/webp',0.82);})()""" % (data, cw, ch, vx, vy, vw, vh, cw, ch))
        open(out_path, 'wb').write(base64.b64decode(url.split(',', 1)[1]))
    finally:
        b.close()
    return dict(x=round(vx, 1), y=round(vy, 1), w=round(vw, 1), h=round(vh, 1), px=[cw, ch], k=round(k, 4))


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = dict(W=W, H=H, s0=S0, A=[round(v, 1) for v in wpx(*A)], B=[round(v, 1) for v in wpx(*B)],
                squares=dict(A=list(A) + [RA], B=list(B) + [RB]), iso=dict(KX=KX, KY=KY, KZ=KZ, CELL=CELL, X0=X0, Y0=Y0))
    for name, mood, key, quiet in (('dusk', SUN, 'W05_DUSK', False), ('night', DIS, 'W05_NIGHT', True)):
        s, m = world(mood, key, quiet)
        p = os.path.join(OUT, 'world-%s.svg' % name)
        open(p, 'w').write(s)
        meta['world_' + name] = dict(bytes=len(s), counts=m['cnt'])
        meta['phone_' + name] = phone_raster(p, os.path.join(OUT, 'world-phone-%s.webp' % name))
        print(name, len(s) // 1024, 'KB', m['cnt'])
    body, defs, pm = plinth()
    svg, box = crop_svg(body, defs)
    open(os.path.join(OUT, 'plinth.svg'), 'w').write(svg)
    meta['plinth'] = dict(box=box, top=[round(v, 1) for v in pm['top']], halfw=round(pm['halfw'], 2))
    sb, sd = sheets(pm['top'], pm['halfw'])
    svg, box = crop_svg(sb, sd)
    open(os.path.join(OUT, 'sculpture.svg'), 'w').write(svg)
    meta['sculpture'] = dict(box=box)
    cb, cd, ctop = compact()
    svg, box = crop_svg(cb, cd, pad=8)
    open(os.path.join(OUT, 'plinth-compact.svg'), 'w').write(svg)
    meta['compact'] = dict(box=box, top=[round(v, 1) for v in ctop])
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'meta.js'), 'w').write('/* generated by tools/w05_build.py */\nwindow.W05_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print(json.dumps({k: v for k, v in meta.items() if not k.startswith('world')}, indent=1))


def phone_only():
    """python3 tools/w05_build.py --phone: re-rasterise only the phone WebPs from the existing world SVGs and update
    their entries in meta.json / meta.js (the SVGs, plinth and sculpture are left as they are)"""
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    for name in ('dusk', 'night'):
        meta['phone_' + name] = phone_raster(os.path.join(OUT, 'world-%s.svg' % name), os.path.join(OUT, 'world-phone-%s.webp' % name))
        print(name, meta['phone_' + name])
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'meta.js'), 'w').write('/* generated by tools/w05_build.py */\nwindow.W05_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')


def plinth_core():
    """python3 tools/w05_build.py --plinth-core: plinth-core.svg, Plinth A without its ring and marker posts (owner,
    2026-12-02: the ring and markers are construction UI that resolves away by the end of the Projects journey). The
    same drawing with those parts at zero opacity, so its box is plinth.svg's to the pixel and the two crossfade in place."""
    body, defs, pm = plinth()
    body = body.replace('<polygon class="ring"', '<polygon class="ring" opacity="0"')
    for nm in ('mk-l', 'mk-r', 'pillar'):
        body = body.replace('<g class="%s">' % nm, '<g class="%s" opacity="0">' % nm)
    svg, box = crop_svg(body, defs)
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    assert box == meta['plinth']['box'], (box, meta['plinth']['box'])
    open(os.path.join(OUT, 'plinth-core.svg'), 'w').write(svg)
    print('plinth-core.svg', box, len(svg))


if __name__ == '__main__' and '--plinth-core' in sys.argv:
    plinth_core()
elif __name__ == '__main__' and '--phone' in sys.argv:
    phone_only()
elif __name__ == '__main__':
    main()
