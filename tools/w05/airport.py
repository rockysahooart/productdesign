# The Landing's airport (owner, 2026-12-11: "Replace abstract animation with an isometric airport"). It replaces the
# round civic square A, the Glass Plinth and the VFINAL sculpture that stood on it: the same 3 x 5 lots of the city's
# lattice (cells x -0.5..24.5, y -0.5..14.5, bounded by the city's own streets) become one airport, drawn by the city
# generator in its own projection, palette and depth tone, so it reads as a district of the city, not an illustration
# laid over it.
#
#   landside  the boulevard at y -0.5 is the terminal frontage; the city's avenues x 4.5 / 9.5 / 14.5 end on it, and
#             x 14.5 runs on into the airport as its service road
#   terminal  x 2..12, a glazed central hall, three jet bridges; the control tower at its left end; a parking garage
#   apron     three aircraft parked at the gates (nose to the terminal), a fourth stand open (the CTA stands over it at
#             1440), tugs, a baggage train, a fuel truck, floodlight masts
#   taxiway   y 10.0, with connectors to the runway; the taxiing aircraft (w05.js AIRCRAFT) uses it, the x 4.5 connector
#             and the runway
#   runway    y 11.6..12.8, x 0.8..24.2: edge lights, thresholds, centreline, touchdown marks
#   hangars, cargo shed, fuel farm, fire station: east of the apron and behind the terminal (seen as the camera moves)
#
# Everything is a deterministic function of the cell coordinates. Heights stay low (the tower, 3.5 cells, is the one
# vertical) so the airport fills the former stage without rising into the copy.
import math
import r4lib as R
from r4lib import pts, box, building, vehicle, H

RECT = (-0.5, -0.5, 24.5, 14.5)   # cells: the district, centre lines of its four bounding streets
TAXI_Y = 10.0
RWY = (0.8, 11.6, 24.2, 12.8)     # x0, y0, x1, y1
GATES = (2.9, 5.9, 8.9)           # parked aircraft; the fourth stand (11.9) stands open
STAND4 = 11.9
CONN = (4.5, 12.6, 23.3)          # taxiway-runway connectors; the taxiing aircraft (w05.js) turns at x 4.5


def inside(X, Y):
    """strictly inside the district (its bounding streets, centred on the edge, stay city)"""
    x0, y0, x1, y1 = RECT
    return x0 + 0.5 < X < x1 - 0.5 and y0 + 0.5 < Y < y1 - 0.5


def lot_in(li, lj):
    x0, y0, x1, y1 = RECT
    return li >= x0 and lj >= y0 and li + 4 <= x1 and lj + 4 <= y1


# ---------------------------------------------------------------- the aircraft (one low-poly model, any heading)
# local cells: a along the nose, b to the left wing, z up. Boxes (a0, a1, b0, b1, z0, z1, top, left, right) and flat
# wing / stabiliser polygons. Shared with w05.js (PLANE), which draws the taxiing aircraft from the same numbers.
PLANE_BOX = [
    ('fus', -1.38, 1.30, -0.17, 0.17, 0.12, 0.44),
    ('nose', 1.30, 1.56, -0.12, 0.12, 0.16, 0.38),
    ('cone', -1.62, -1.38, -0.09, 0.09, 0.26, 0.42),
    ('eng-l', -0.02, 0.42, 0.52, 0.70, 0.03, 0.15),
    ('eng-r', -0.02, 0.42, -0.70, -0.52, 0.03, 0.15),
]
PLANE_WING = [(0.36, 0.17), (-0.22, 1.32), (-0.46, 1.32), (-0.34, 0.17)]   # one side; mirrored in b
PLANE_STAB = [(-1.20, 0.09), (-1.48, 0.56), (-1.62, 0.56), (-1.58, 0.09)]
PLANE_FIN = [(-1.12, 0.44), (-1.46, 0.98), (-1.64, 0.98), (-1.62, 0.44)]   # (a, z) in b = 0
PLANE_COL = dict(top='#77726b', left='#5c5852', right='#3f3c38', wing='#4f4b46', eng='#2c2a28', fin='#6e5236', win='#eda15a')


def _rot(hd, a, b):
    """local (a, b) to a world offset; hd: 0 nose +x, 1 nose +y, 2 nose -x, 3 nose -y"""
    c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][hd]
    return (a * c - b * s, a * s + b * c)


def plane(X, Y, hd, F, P=None):
    P = P or R.P
    col = lambda c, k=1.0: R.col(c, k, F)
    edge = 'stroke="#000" stroke-opacity=".35" stroke-width=".6" stroke-linejoin="round"'

    def W(a, b, z=0.0):
        o = _rot(hd, a, b)
        return P(X + o[0], Y + o[1], z)
    parts = []
    # depth key of a part: its centre's x + y in world cells (smaller is further back)

    def key(a, b):
        o = _rot(hd, a, b)
        return o[0] + o[1]

    def boxpart(nm, a0, a1, b0, b1, z0, z1):
        c = PLANE_COL['eng'] if nm.startswith('eng') else None
        corners = [(a0, b0), (a1, b0), (a1, b1), (a0, b1)]
        svg = []
        # side faces whose outward normal faces the viewer (+x or +y in world)
        for i in range(4):
            p, q = corners[i], corners[(i + 1) % 4]
            na, nb = q[1] - p[1], -(q[0] - p[0])          # outward normal in local (counter-clockwise corners)
            n = _rot(hd, na, nb)
            d = n[0] + n[1]
            if d <= 1e-6:
                continue
            shade = 'left' if n[1] > n[0] else 'right'
            fill = col(c or PLANE_COL[shade], 1.0 if shade == 'left' else 0.9)
            svg.append('<polygon points="%s" fill="%s" %s/>' % (pts([W(p[0], p[1], z0), W(q[0], q[1], z0), W(q[0], q[1], z1), W(p[0], p[1], z1)]), fill, edge))
        svg.append('<polygon points="%s" fill="%s" %s/>' % (pts([W(a, b, z1) for a, b in corners]), col(c or PLANE_COL['top'], 1.1), edge))
        if nm == 'fus':   # a row of lit cabin windows on each visible side
            for side in (b0, b1):
                n = _rot(hd, 0, 1 if side > 0 else -1)
                if n[0] + n[1] <= 0:
                    continue
                for k in range(9):
                    a = 0.95 - k * 0.24
                    p = W(a, side, 0.34)
                    svg.append('<circle cx="%.1f" cy="%.1f" r="1.1" fill="%s" fill-opacity="%.2f"/>' % (p[0], p[1], PLANE_COL['win'], 0.35 + 0.35 * F))
        return ''.join(svg)
    for nm, a0, a1, b0, b1, z0, z1 in PLANE_BOX:
        parts.append((key((a0 + a1) / 2, (b0 + b1) / 2) + (0.0 if nm != 'fus' else 0.01), boxpart(nm, a0, a1, b0, b1, z0, z1)))
    for sgn in (1, -1):
        wq = [W(a, b * sgn, 0.17) for a, b in PLANE_WING]
        parts.append((key(-0.05, 0.75 * sgn), '<polygon points="%s" fill="%s" %s/>' % (pts(wq), col(PLANE_COL['wing'], 1.15), edge)))
        sq = [W(a, b * sgn, 0.40) for a, b in PLANE_STAB]
        parts.append((key(-1.4, 0.3 * sgn), '<polygon points="%s" fill="%s" %s/>' % (pts(sq), col(PLANE_COL['wing'], 1.1), edge)))
    fq = [W(a, 0, z) for a, z in PLANE_FIN]
    parts.append((key(-1.4, 0) + 0.02, '<polygon points="%s" fill="%s" %s/>' % (pts(fq), col(PLANE_COL['fin'], 1.0), edge)))
    # wings sit under the fuselage: a wing drawn before the body when it is on the far side, after it when near
    parts.sort(key=lambda p: p[0])
    shadow = [W(1.5, 0.2), W(1.5, -0.2), W(-1.5, -0.6), W(-1.5, 0.6)]
    return ('<g id="Aircraft"><polygon points="%s" fill="#000" fill-opacity=".28"/>' % pts(shadow)
            + ''.join(p[1] for p in parts) + '</g>')


# ---------------------------------------------------------------- the district
def build(sc, gF, add, ground, defs, signs):
    P = R.P
    col = R.col
    x0, y0, x1, y1 = RECT

    def quad(a, b, c, d):
        return pts([P(*a), P(*b), P(*c), P(*d)])

    def rect(xa, ya, xb, yb, fill, extra=''):
        return '<polygon points="%s" fill="%s" %s/>' % (quad((xa, ya), (xb, ya), (xb, yb), (xa, yb)), fill, extra)

    def line(a, b, z=0.0):
        p, q = P(a[0], a[1], z), P(b[0], b[1], z)
        return '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (p + q)

    F0 = lambda X, Y: gF(X, Y)
    # ---- ground: the airfield (kerbed like a lot, one surface), infield, apron, taxiways, runway
    g = []
    ins = 0.5
    g.append('<polygon points="%s" fill="%s" stroke="%s" stroke-width="1.1"/>' % (
        quad((x0 + ins, y0 + ins), (x1 - ins, y0 + ins), (x1 - ins, y1 - ins), (x0 + ins, y1 - ins)), col('#1b1b1e', 1, 1), col('#34343a', 1, 1)))
    g.append(rect(x0 + 0.74, y0 + 0.74, x1 - 0.74, y1 - 0.74, col('#141713', 1, 1)))                      # infield
    # apron (concrete, a step lighter than the asphalt) and the service road from avenue x 14.5
    g.append(rect(0.9, 3.0, 24.0, TAXI_Y - 0.45, col('#1d1d20', 1, 1), 'stroke="%s" stroke-width=".8"' % col('#2e2e33', 1, 1)))
    g.append(rect(14.1, x0 + 0.26, 14.9, 3.0, col('#141417', 1, 1)))
    # the landside forecourt along the terminal (drop-off lane between the frontage and the terminal)
    g.append(rect(1.2, 0.0, 14.1, 0.45, col('#18181b', 1, 1)))
    # taxiway and its connectors to the runway
    tw = []
    tw.append(rect(0.9, TAXI_Y - 0.4, 24.0, TAXI_Y + 0.4, col('#151518', 1, 1)))
    for cx in CONN:
        tw.append(rect(cx - 0.4, TAXI_Y + 0.4, cx + 0.4, RWY[1], col('#151518', 1, 1)))
    g += tw
    # runway
    rx0, ry0, rx1, ry1 = RWY
    g.append(rect(rx0, ry0, rx1, ry1, col('#111113', 1, 1), 'stroke="%s" stroke-width=".7"' % col('#2c2c31', 1, 1)))
    mk = []
    cy = (ry0 + ry1) / 2
    u = rx0 + 2.4
    while u < rx1 - 2.4:                                                                                 # centreline
        mk.append(line((u, cy), (u + 0.55, cy)))
        u += 1.05
    for e in (ry0 + 0.1, ry1 - 0.1):                                                                     # edge lines
        mk.append(line((rx0 + 0.2, e), (rx1 - 0.2, e)))
    ground_marks = '<g stroke="#d9d6cf" stroke-opacity=".22" stroke-width=".9">%s</g>' % ''.join(mk)
    keys = ''
    for xa, dirn in ((rx0 + 0.25, 1), (rx1 - 0.25, -1)):                                                # threshold piano keys
        for k in range(6):
            yy = ry0 + 0.18 + k * 0.17
            a = (xa, yy); b = (xa + 0.75 * dirn, yy); keys += '<polygon points="%s"/>' % quad(a, b, (b[0], yy + 0.08), (a[0], yy + 0.08))
        for k in (1.7, 2.9):                                                                              # touchdown zone
            for yy in (ry0 + 0.28, ry1 - 0.36):
                a = (xa + k * dirn, yy); b = (xa + (k + 0.6) * dirn, yy); keys += '<polygon points="%s"/>' % quad(a, b, (b[0], yy + 0.08), (a[0], yy + 0.08))
    ground_marks += '<g fill="#d9d6cf" fill-opacity=".16">%s</g>' % keys
    # taxiway centre line and stand lead-in lines (the generator's road-marking gold, faint)
    tl = [line((1.5, TAXI_Y), (23.3, TAXI_Y))]
    for cx in CONN:
        tl.append(line((cx, TAXI_Y), (cx, RWY[1] - 0.05)))
    for cx in GATES + (STAND4,):
        tl.append(line((cx, 4.35), (cx, TAXI_Y)))
        tl.append(line((cx - 0.5, 4.55), (cx + 0.5, 4.55)))                                             # stop bar
    ground_marks += '<g stroke="#b59a55" stroke-opacity=".34" stroke-width="1">%s</g>' % ''.join(tl)
    # hold-short bars at the runway entries
    hs = ''.join(line((cx - 0.38, RWY[1] - 0.3), (cx + 0.38, RWY[1] - 0.3)) for cx in CONN)
    ground_marks += '<g stroke="#c99a52" stroke-opacity=".38" stroke-width="1.6">%s</g>' % hs
    # perimeter fence, just inside the kerb
    fi = x0 + 0.62
    fence = [line((fi, fi), (14.0, fi)), line((15.0, fi), (x1 - 0.62, fi)), line((x1 - 0.62, fi), (x1 - 0.62, y1 - 0.62)),
             line((x1 - 0.62, y1 - 0.62), (fi, y1 - 0.62)), line((fi, y1 - 0.62), (fi, fi))]
    ground_marks += '<g stroke="#3a3a3f" stroke-width=".8">%s</g>' % ''.join(fence)
    # ---- light on the ground: apron floodlight pools, the runway's edge and threshold lights, taxiway glow
    li = [0]

    def pool(X, Y, r, op):
        li[0] += 1
        d_, g_ = R.pool(X, Y, 900 + li[0], r, op)
        defs.append(d_)
        return g_
    lights = ''
    for X in (1.2, 4.4, 7.4, 10.4):
        lights += pool(X + 0.6, 7.2, 2.0, 0.12)
    dots = []
    u = rx0 + 0.15
    while u <= rx1 - 0.1:
        for e in (ry0 - 0.06, ry1 + 0.06):
            p = P(u, e)
            dots.append('<circle cx="%.1f" cy="%.1f" r="1.7"/>' % p)
        u += 0.62
    lights += '<g fill="#f1cf96" fill-opacity=".52">%s</g>' % ''.join(dots)
    th = []
    for xa in (rx0 - 0.08, rx1 + 0.08):
        for k in range(9):
            p = P(xa, ry0 + 0.1 + k * 0.125)
            th.append('<circle cx="%.1f" cy="%.1f" r="1.9"/>' % p)
    for k in range(4):                                                                                   # approach lights
        p = P(rx0 - 0.3 - k * 0.32, (ry0 + ry1) / 2); th.append('<circle cx="%.1f" cy="%.1f" r="1.6"/>' % p)
    lights += '<g fill="#F3C15A" fill-opacity=".62">%s</g>' % ''.join(th)
    tg = []
    u = 1.8
    while u < 23.2:
        p = P(u, TAXI_Y + 0.42); tg.append('<circle cx="%.1f" cy="%.1f" r="1.2"/>' % p); u += 0.9
    lights += '<g fill="#e9a832" fill-opacity=".34">%s</g>' % ''.join(tg)
    ground.append(('Airport · airfield, apron, taxiway, runway', ''.join(g)))
    ground.append(('Airport · markings and fence', ground_marks))
    ground.append(('Airport · runway, taxiway and apron lights', lights))

    # ---- volumes (each an item in the city's painter's order)
    ident = [0]

    def item(kind, x, y, w, d, h, svg, z0=0.0, occ=None):
        # occ: the volume's real boxes (x, y, w, d, z0, h) where its bounding box is not its shape; w05_traffic.py
        # masks the cars with them (the tower: a box the cab's width down to the ground cut cars beside the shaft)
        ident[0] += 1
        pr = dict(x=x, y=y, w=w, d=d, h=h, z0=z0, i=-ident[0], air=1)
        if occ:
            pr['occ'] = occ
        add(kind, 0, 0, svg, pr=pr)

    def tone(c, k, X, Y):
        return col(c, k, max(0.3, F0(X, Y)))
    # the terminal: two wings and a glazed central hall
    for (xa, xb) in ((2.0, 5.2), (8.8, 12.0)):
        b = dict(x=xa, y=0.7, w=xb - xa, d=2.3, h=0.72, z0=0.0)
        item('Airport', b['x'], b['y'], b['w'], b['d'], b['h'], building(sc, b, 'civic', signs))
    hx0, hx1, hy0, hy1, hh = 5.2, 8.8, 0.45, 3.2, 1.15
    F = max(0.3, F0(7, 2))
    hall = box(hx0, hy0, hx1 - hx0, hy1 - hy0, hh, 0.0, col('#3a3530', 1.15, F), col('#2b3038', 1.0, F), col('#262a31', 0.8, F),
               'stroke="#000" stroke-opacity=".45" stroke-width=".8" stroke-linejoin="round"')
    # its airside curtain wall: lit glazing between mullions, a darker spandrel at the roof
    gl = []
    n = 14
    for k in range(n):
        ua = hx0 + (k + 0.12) * (hx1 - hx0) / n; ub = hx0 + (k + 0.88) * (hx1 - hx0) / n
        gl.append('<polygon points="%s"/>' % pts([P(ua, hy1, 0.1), P(ub, hy1, 0.1), P(ub, hy1, hh - 0.16), P(ua, hy1, hh - 0.16)]))
    hall += '<g fill="%s" fill-opacity="%.2f">%s</g>' % (R.LIT, 0.22 + 0.35 * F, ''.join(gl))
    # a curved roof read as three shallow bands
    for k, (za, zb) in enumerate(((0.0, 0.08), (0.08, 0.13), (0.13, 0.15))):
        ia = 0.12 * (k + 1)
        hall += '<polygon points="%s" fill="%s" stroke="#000" stroke-opacity=".3" stroke-width=".5"/>' % (
            pts([P(hx0 + ia, hy0 + ia, hh + zb), P(hx1 - ia, hy0 + ia, hh + zb), P(hx1 - ia, hy1 - ia, hh + zb), P(hx0 + ia, hy1 - ia, hh + zb)]), col('#3f3a34', 1.1 + 0.08 * k, F))
    item('Airport', hx0, hy0, hx1 - hx0, hy1 - hy0, hh + 0.15, hall)
    # jet bridges to the three parked aircraft, each reaching its nose (to 4.5; the nose is at 4.54); the open stand
    # keeps its rotunda only (owner, 2026-12-12: "objects clashing"; its bridge ran out to no aircraft)
    for cx in GATES + (STAND4,):
        Fb = max(0.3, F0(cx, 3.6))
        s = box(cx - 0.42, 2.95, 0.5, 0.45, 0.32, 0.0, col('#3b3935', 1.1, Fb), col('#34322e', 1.0, Fb), col('#262421', 1.0, Fb))   # rotunda
        if cx != STAND4:
            s += box(cx - 0.1, 3.4, 0.2, 1.1, 0.18, 0.26, col('#4a4640', 1.1, Fb), col('#3d3a35', 1.0, Fb), col('#2b2926', 1.0, Fb))
            a, b = P(cx, 4.25, 0), P(cx, 4.25, 0.26)
            s += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.6"/>' % (a + b + (col('#2a2826', 1, Fb),))
        item('Airport', cx - 0.42, 2.95, 0.84, 1.55, 0.5, s)
    # the control tower at the terminal's west end: shaft, lit cab, roof, mast. Its cab is the airport's one brighter
    # light (owner, 2026-12-11: "the airport tower should be made brighter, but not too bright"): glazing .55/.40 ->
    # .80/.62 and held near full regardless of the falloff, the shaft a step lighter, the beacon .70 -> .85; no halo
    tx, ty = 0.95, 1.05
    Ft = max(0.35, F0(tx, ty))
    t = box(tx - 0.24, ty - 0.24, 0.48, 0.48, 2.85, 0.0, col('#423d37', 1.1, Ft), col('#48433c', 1.0, Ft), col('#302c28', 1.0, Ft))
    t += box(tx - 0.36, ty - 0.36, 0.72, 0.72, 0.12, 2.85, col('#2f2c28', 1.1, Ft), col('#34312c', 1.0, Ft), col('#23211e', 1.0, Ft))
    t += box(tx - 0.42, ty - 0.42, 0.84, 0.84, 0.36, 2.97, col('#2c2a27', 1.2, Ft), col('#5a4a36', 1.0, Ft), col('#463a2c', 1.0, Ft))
    for (fa, fb, side) in (((tx - 0.42, ty + 0.42), (tx + 0.42, ty + 0.42), 'L'), ((tx + 0.42, ty - 0.42), (tx + 0.42, ty + 0.42), 'R')):
        q = [P(fa[0], fa[1], 3.03), P(fb[0], fb[1], 3.03), P(fb[0], fb[1], 3.27), P(fa[0], fa[1], 3.27)]
        t += '<polygon points="%s" fill="%s" fill-opacity="%.2f"/>' % (pts(q), R.LIT, (0.80 if side == 'L' else 0.62) * (0.85 + 0.15 * Ft))
    t += box(tx - 0.46, ty - 0.46, 0.92, 0.92, 0.07, 3.33, col('#3a3631', 1.2, Ft), col('#33302b', 1.0, Ft), col('#24221f', 1.0, Ft))
    a, b = P(tx, ty, 3.4), P(tx, ty, 3.85)
    t += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.2"/>' % (a + b + (col('#4a4640', 1, Ft),))
    t += '<circle cx="%.1f" cy="%.1f" r="1.9" fill="#F3C15A" fill-opacity=".85"/>' % b
    item('Airport', tx - 0.46, ty - 0.46, 0.92, 0.92, 3.9, t,
         occ=[(tx - 0.24, ty - 0.24, 0.48, 0.48, 0.0, 2.85), (tx - 0.46, ty - 0.46, 0.92, 0.92, 2.85, 0.55),
              (tx - 0.03, ty - 0.03, 0.06, 0.06, 3.4, 0.45)])
    # the parking garage between the terminal and the service road
    b = dict(x=12.35, y=0.6, w=1.55, d=2.2, h=0.82, z0=0.0)
    item('Airport', b['x'], b['y'], b['w'], b['d'], b['h'], building(sc, b, 'garage', signs))
    # cargo shed and fuel farm behind the east apron; hangars on it; a fire station by the runway
    b = dict(x=15.4, y=0.6, w=4.2, d=1.9, h=0.62, z0=0.0)
    item('Airport', b['x'], b['y'], b['w'], b['d'], b['h'], building(sc, b, 'comm', signs))
    for k, (X, Y) in enumerate(((20.6, 1.1), (21.8, 1.1), (20.6, 2.3), (21.8, 2.3))):
        Fk = max(0.3, F0(X, Y))
        c = P(X, Y, 0.5); c0 = P(X, Y, 0)
        rx = 0.42 * R.CELL * 0.866; ry = rx * 0.577
        s = '<path d="M%.1f,%.1f L%.1f,%.1f A%.1f,%.1f 0 0 0 %.1f,%.1f L%.1f,%.1f Z" fill="%s" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>' % (
            c[0] - rx, c[1], c0[0] - rx, c0[1], rx, ry, c0[0] + rx, c0[1], c[0] + rx, c[1], col('#3d3a35', 1.0, Fk))
        s += '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>' % (c[0], c[1], rx, ry, col('#4d4943', 1.15, Fk))
        item('Airport', X - 0.42, Y - 0.42, 0.84, 0.84, 0.5, s)
    for (xa, xb) in ((16.4, 19.6), (20.2, 23.4)):
        item('Airport', xa, 5.0, xb - xa, 3.3, 1.3, hangar(sc, xa, 5.0, xb - xa, 3.3, 0.85, 0.45, F0))
    b = dict(x=13.4, y=13.15, w=1.7, d=0.85, h=0.46, z0=0.0)
    item('Airport', b['x'], b['y'], b['w'], b['d'], b['h'], building(sc, b, 'garage', []))
    # floodlight masts along the apron's edge, each in a screen column clear of the aircraft (owner, 2026-12-12:
    # "objects clashing"): at x 5.0 / 8.0 / 11.0 a mast's head stood in the column of the aircraft's tail behind it
    # (tails span x - y in [gate - 8.3, gate - 6.7]); now x 3.2 / 6.3 / 9.3, between those columns, and no fourth mast
    # by the open stand under View Projects
    for Xm in (3.2, 6.3, 9.3):
        Ym = TAXI_Y - 0.62
        Fm = max(0.4, F0(Xm, Ym))
        a, b2 = P(Xm, Ym, 0), P(Xm, Ym, 2.1)
        s = '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3b3b3f" stroke-width="2"/>' % (a + b2)
        s += box(Xm - 0.16, Ym - 0.06, 0.32, 0.12, 0.08, 2.08, '#4a4740', '#e9d3a6', '#b8a27a')
        s += '<circle cx="%.1f" cy="%.1f" r="7" fill="#f1cf96" fill-opacity="%.2f"/>' % (b2[0], b2[1], 0.08 + 0.08 * Fm)
        add('Airport lights', Xm, Ym, s, (0.12, 0.12))
    # the aircraft at the gates, nose to the terminal
    for cx in GATES:
        Fp = max(0.35, F0(cx, 6.2))
        item('Airport', cx - 1.32, 4.55, 2.64, 3.2, 1.0, plane(cx, 6.1, 3, Fp))
    # ground vehicles: tugs and a baggage train, a catering truck beside the nose of the third aircraft (was under its
    # wing, at 9.95, 6.9), a service car; the van on the open stand is gone (it stood under View Projects)
    for (X, Y, ax, dirn, kind, c) in ((3.95, 7.6, 1, 1, 'car', '#6a5a3a'), (6.95, 4.9, 1, -1, 'van', '#55565a'),
                                      (9.46, 5.1, 1, 1, 'truck', '#6a5838'),
                                      (15.6, 9.1, 0, 1, 'car', '#8a7740')):
        add('Airport vehicles', X, Y, vehicle(sc, X, Y, ax, dirn, kind, c), (0.9, 0.42) if ax == 0 else (0.42, 0.9))
    for k in range(3):   # a baggage train behind its tug
        X, Y = 3.95, 8.35 + k * 0.42
        Fv = max(0.3, F0(X, Y))
        s = box(X - 0.15, Y - 0.17, 0.3, 0.34, 0.16, 0.05, col('#4a4640', 1.15, Fv), col('#3c3934', 1.0, Fv), col('#2a2825', 1.0, Fv))
        add('Airport vehicles', X, Y, s, (0.3, 0.34))


def hangar(sc, x, y, w, d, hw, rise, F0):
    """a barrel-roofed hangar, door on its +y face (to the apron), the roof drawn as six facets"""
    P = R.P
    F = max(0.3, F0(x + w / 2, y + d / 2))
    col = lambda c, k=1.0: R.col(c, k, F)
    edge = 'stroke="#000" stroke-opacity=".4" stroke-width=".7" stroke-linejoin="round"'
    n = 6
    prof = [(x + w * k / n, hw + rise * math.sin(math.pi * k / n)) for k in range(n + 1)]   # (x, z) across the span
    o = []
    # +x side wall (right face) up to the eave
    o.append('<polygon points="%s" fill="%s" %s/>' % (pts([P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, y + d, hw), P(x + w, y, hw)]), col('#3a3732', 0.8), edge))
    # roof facets, back to front in x
    for k in range(n):
        (xa, za), (xb, zb) = prof[k], prof[k + 1]
        shade = 1.25 - 0.09 * k
        o.append('<polygon points="%s" fill="%s" %s/>' % (pts([P(xa, y, za), P(xb, y, zb), P(xb, y + d, zb), P(xa, y + d, za)]), col('#3c3833', shade), edge))
    # the gable (+y face, to the apron): wall, the arch, the door with its lit interior
    gable = [P(x, y + d, 0), P(x + w, y + d, 0)] + [P(px, y + d, pz) for px, pz in reversed(prof)]
    o.append('<polygon points="%s" fill="%s" %s/>' % (pts(gable), col('#48433c', 1.0), edge))
    da, db, dh = x + w * 0.1, x + w * 0.9, hw * 0.92
    o.append('<polygon points="%s" fill="%s"/>' % (pts([P(da, y + d, 0), P(db, y + d, 0), P(db, y + d, dh), P(da, y + d, dh)]), col('#16171a', 1.0)))
    o.append('<polygon points="%s" fill="%s" fill-opacity="%.2f"/>' % (pts([P(da + 0.1, y + d, 0), P(db - 0.1, y + d, 0), P(db - 0.1, y + d, 0.22), P(da + 0.1, y + d, 0.22)]), R.LIT, 0.18 + 0.3 * F))
    seams = ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (P(da + (db - da) * k / 6, y + d, 0) + P(da + (db - da) * k / 6, y + d, dh)) for k in range(1, 6))
    o.append('<g stroke="#000" stroke-opacity=".5" stroke-width=".6">%s</g>' % seams)
    return '<g id="Hangar">' + ''.join(o) + '</g>'
