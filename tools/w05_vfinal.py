"""Recover the original VFINAL sculpture (the Landing emblem from before VFINAL2) for the 05W Landing stage.

Source: vf/boards/VF-2-Landing-r18.html, the VFINAL desktop Landing board, mounted from the owner's handoff in 28c1e7c.
Its emblem (.emb) is VFINAL's Morph:
  - twelve sheets (.slab) with one keyframe track each, mc0-mc11, on one 29.4s cycle and staggered 70ms by --k;
  - the glaze that breathes once per form (mcglaze);
  - the slow 30s turn (jturn);
  - the ring (.orb) and its marker (.omy/.omk).
This script copies those rules and that markup verbatim; nothing is retimed, re-eased or redrawn. Three changes only:
  - every selector gains the .w05-vf scope, so the VFINAL rules never meet the VFINAL2 boards' own;
  - the identity-column placement rules (.embw/.embl) are left behind, because 05W places the emblem itself;
  - THE FIRST FORM SITS ON THE CITY'S AXES (owner, 2026-12-02 correction "VFINAL Isometric Alignment Only"). The
    stack of sheets that opens the cycle (each track's 0%, its 8.844% hold and the 100% it returns to, and the
    sheets' inline pose) was seen front-on through VFINAL's own camera (.jg rotateX(-14deg)): front edges flat,
    sides converging, against a city and plinth drawn in true isometric. Its sheets now take the city camera's pose,
    derived from assets/vf/w05/meta.json's projection rather than chosen: yaw 45deg (KX = cos 45) and an elevation
    of asin(KY / KX) = 35.264deg, of which VFINAL's camera already supplies 14. The city is drawn without
    perspective and VFINAL's camera has one (1400px), which alone would leave the lowest sheet at ~33.5deg and the
    highest at ~26.6deg; so each sheet's added tilt is solved through VFINAL's camera as CSS composes it (_edges)
    until its four projected edges average the streets' 30deg exactly: 15.1deg for the lowest sheet rising to
    26.4deg for the highest. What is left is the perspective's own convergence inside a sheet (near edges ~28.1deg,
    far ~31.9deg), which only changing VFINAL's camera for every form would remove. The bottom sheet then lies
    parallel to the plinth's top face. The extra tilt must stay about the screen's axis while VFINAL's 30 s turn goes on, so the
    turn's angle is also carried as a registered custom property (--vf-turn, animated by jturn with the same
    keyframes); the first form cancels it, tilts, and applies it again, so the sheets keep turning exactly as before,
    flat in the city's ground. Every other form, the timing, the eases and the camera are untouched. One keyframe
    is rewritten without changing its pose: the twisted stack's first keyframe (14.286%) is written in the first
    form's own function list (the turn cancelled and reapplied, tilt 0, yaw 0, so the same matrix), so the sheets
    leave the city's pose by untilting and turning back function by function; written as VFINAL wrote it, the
    browser fell back to matrix interpolation, which swung the lower sheets through edge-on. The return to the
    first form (94.558% -> 100%) was already a matrix interpolation in VFINAL and reads cleanly. Without @property
    support --vf-turn stays 0 and the first form holds the pose for the turn's starting angle.
The 05W material (thin warm contour, warm glaze, dark glass faces) is layered on top in assets/vf/w05.css.

    python3 tools/w05_vfinal.py      # writes assets/vf/w05/vfinal.css and assets/vf/w05/vfinal.html
"""
import json
import math
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'vf', 'boards', 'VF-2-Landing-r18.html')
OUT = os.path.join(ROOT, 'assets', 'vf', 'w05')


def rules(css):
    i, n = 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            return
        depth, k = 1, j + 1
        while depth and k < n:
            depth += {'{': 1, '}': -1}.get(css[k], 0)
            k += 1
        yield re.sub(r'/\*.*?\*/', '', css[i:j], flags=re.S).strip(), css[j:k]
        i = k


def _mul(a, b):
    if not isinstance(b[0], list):
        return [sum(a[i][k] * b[k] for k in range(4)) for i in range(4)]
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def _m(*ms):
    out = ms[0]
    for m in ms[1:]:
        out = _mul(out, m)
    return out


def _eye(**cells):
    m = [[1.0 if i == j else 0.0 for j in range(4)] for i in range(4)]
    for k, v in cells.items():
        m[int(k[1])][int(k[2])] = v
    return m


def _rot(axis, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    if axis == 'x':
        return _eye(m11=c, m12=-s, m21=s, m22=c)
    return _eye(m00=c, m02=s, m20=-s, m22=c)


def _edges(cam, y, tilt, yaw):
    """The four projected edge angles of a first-form sheet at translateY(y), turn 0: VFINAL's camera as CSS composes
    it (.ldc perspective about its origin; .jg placed, 2D-scaled and pitched; the sheet centred on its 180px box)."""
    ox, oy, d, jx, jy, k, pitch = cam
    M = _m(_eye(m03=ox, m13=oy), _eye(m32=-1.0 / d), _eye(m03=-ox, m13=-oy), _eye(m03=jx, m13=jy),
           _eye(m00=k, m11=k), _rot('x', pitch), _eye(m13=y), _rot('x', -tilt), _rot('y', yaw), _rot('x', 90))
    q = []
    for u, v in ((-90, -90), (90, -90), (90, 90), (-90, 90)):
        p = _mul(M, [u, v, 0.0, 1.0])
        q.append((p[0] / p[3], p[1] / p[3]))
    a = [abs(math.degrees(math.atan2(q[(i + 1) % 4][1] - q[i][1], q[(i + 1) % 4][0] - q[i][0]))) % 180 for i in range(4)]
    return [min(x, 180 - x) for x in a]


def iso_first_form(keep, html):
    """The first form's sheets in the city camera's pose (see the module docstring)."""
    iso = json.load(open(os.path.join(OUT, 'meta.json'), encoding='utf-8'))['iso']
    yaw = round(math.degrees(math.acos(iso['KX'])), 3)          # 45
    street = math.degrees(math.atan(iso['KY'] / iso['KX']))     # 30: the streets' angle on screen
    css = ' '.join(keep)
    jg = re.search(r'class="jg" style="left:([\d.]+)px;top:([\d.]+)px;transform:scale\(([\d.]+)\) rotateX\((-?[\d.]+)deg\)', html)
    po = re.search(r'perspective-origin:([\d.]+)px ([\d.]+)px', html)
    cam = (float(po.group(1)), float(po.group(2)), float(re.search(r'\.ldc\{[^}]*perspective:([\d.]+)px', css).group(1)),
           float(jg.group(1)), float(jg.group(2)), float(jg.group(3)), float(jg.group(4)))
    tilts = {}
    for y in sorted({int(v) for v in re.findall(r'class="slab" style="transform:translateY\((-?\d+)px\)', html)}):
        lo, hi = 0.0, 60.0
        for _ in range(60):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if sum(_edges(cam, y, mid, yaw)) / 4 < street else (lo, mid)
        tilts[y] = round(lo, 3)
        assert abs(sum(_edges(cam, y, tilts[y], yaw)) / 4 - street) < 0.01
    first = r'translateY\((-?\d+)px\) rotateX\(90deg\)'
    def turning(m):
        y = int(m.group(2))
        return (m.group(1) + 'translateY(%dpx) rotateY(calc(0deg - var(--vf-turn))) rotateX(-%gdeg) '
                'rotateY(calc(var(--vf-turn) + %gdeg)) rotateX(90deg)' % (y, tilts[y], yaw))
    out = []
    for r in keep:
        if re.match(r'@keyframes mc\d+\{', r):
            r, n = re.subn(r'((?:0\.000%|8\.844%|100%)\{transform:)' + first, turning, r)
            assert n == 3, 'expected the first form at 0%, 8.844% and 100%'
            r, n = re.subn(r'(14\.286%\{transform:)translateY\((-?\d+)px\) rotateX\(90deg\) (rotateZ\(-?\d+deg\))',
                           lambda m: m.group(1) + 'translateY(%spx) rotateY(calc(0deg - var(--vf-turn))) rotateX(0deg) '
                           'rotateY(calc(var(--vf-turn) + 0deg)) rotateX(90deg) %s' % (m.group(2), m.group(3)), r)
            assert n == 1, "expected the twisted stack's first keyframe at 14.286%"
        elif r.startswith('@keyframes jturn'):
            assert r == '@keyframes jturn{from{transform:rotateY(0deg)}to{transform:rotateY(360deg)}}'
            r = '@keyframes jturn{from{transform:rotateY(0deg);--vf-turn:0deg}to{transform:rotateY(360deg);--vf-turn:360deg}}'
        out.append(r)
    out.insert(0, '@property --vf-turn{syntax:"<angle>";inherits:true;initial-value:0deg}')
    html, n = re.subn(r'(class="slab" style="transform:)' + first, lambda m: m.group(1) + 'translateY(%dpx) rotateX(-%gdeg) rotateY(%gdeg) rotateX(90deg)'
                      % (int(m.group(2)), tilts[int(m.group(2))], yaw), html)
    assert n == 12
    print('first form: yaw %g, tilt %g (bottom) .. %g (top), each sheet\'s edges averaging %.3f deg'
          % (yaw, tilts[max(tilts)], tilts[min(tilts)], street))
    return out, html


def main():
    s = open(SRC, encoding='utf-8').read()
    css = ' '.join(re.findall(r'<style[^>]*>(.*?)</style>', s, re.S))
    keep = []
    for sel, body in rules(css):
        if re.match(r'@keyframes (mc\d+|mcglaze|jturn)$', sel):
            keep.append(sel + body)
        elif sel.startswith('.emb') and not sel.startswith(('.embw', '.embl')):
            keep.append(', '.join('.w05-vf ' + p.strip() for p in sel.split(',')) + body)
    assert len([k for k in keep if re.match(r'@keyframes mc\d+\{', k)]) == 12, 'expected the twelve sheet tracks mc0-mc11'
    k = s.find('<div class="emb"')
    depth = 0
    for m in re.finditer(r'<(/?)div\b[^>]*>', s[k:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            html = s[k:k + m.end()]
            break
    assert html.count('class="slab"') == 12
    keep, html = iso_first_form(keep, html)
    head = '/* GENERATED by tools/w05_vfinal.py from vf/boards/VF-2-Landing-r18.html (VFINAL, 28c1e7c). Do not edit. */\n'
    open(os.path.join(OUT, 'vfinal.css'), 'w', encoding='utf-8').write(head + '\n'.join(keep) + '\n')
    open(os.path.join(OUT, 'vfinal.html'), 'w', encoding='utf-8').write(html + '\n')
    print('vfinal.css: %d rules; vfinal.html: %d bytes' % (len(keep), len(html)))


if __name__ == '__main__':
    main()
