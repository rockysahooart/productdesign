/* 05W | 26A · Abstract System, Warm (owner-approved 2026-12-01; Figma page "05W | 26A · Abstract System, Warm FINAL
   HANDOFF", the visual and interaction source of truth). Dark theme only; the light theme keeps VFINAL2 unchanged.

   ONE CITY, ONE BASE (owner, 2026-12-01 final direction; Figma 873:207617; replaces the A -> B travel between two civic
   squares, Plinth B and the sunset -> night grade). One camera (world point C at screen focal f, scale s) frames square
   A (tools/w05_build.py, cell 7,7); Landing and Projects share it, its base (Plinth A) and VFINAL. "View Projects" moves
   it on one axis only: desktop on x, so the base reaches the horizontal centre while VFINAL's own slabs become the
   Orbit's wheel (THE JOURNEY); phones and tablets on y, so the base reaches the first project, centred in the usable
   viewport (MOBILE). The city dims; the cars drive on (LOGICAL TRAFFIC). Reduced motion gets a 200 ms crossfade.
   THE AIRPORT (owner, 2026-12-11) replaced the base and VFINAL on square A: what follows about Plinth A, the sculpture
   and the wheel is the record of what the camera was solved for; the camera, the CTA and the journey's clock are unchanged.

   THE BOARD STAYS THE BOARD. The VFINAL2 Landing board is mounted as before (its Orbit runtime, live slots, prototypes,
   phone gallery, header and menu are untouched). The Landing mode hides it and shows the 05W composition, built from the
   board's own copy and portrait (moved, never retyped); the Projects mode (/projects) shows the board's Orbit (desktop,
   >= 1170 x 731) or its vertical gallery (narrower), restyled per the handoff.

   ROUTES. /projects is a real path (projects/index.html is the same shell, written by tools/bust.py); the Landing CTA
   and the "Projects" links pushState into it, Back / Forward play the same move the other way, a direct visit opens
   Projects at rest. Hash routes (#/carry ...) are unchanged. */
(function () {
  'use strict';
  var W05 = window.W05 = { on: false };
  W05.nowSlot = function () { return heroParts.now || null; }; /* the Landing's Listening card slot (app.js nowCard) */
  var BASE = 'assets/vf/w05/';
  var KX = 0.70711, KY = 0.40825, CELL = 54;
  var A = [7, 7], B = [27, -5];
  var M = null, host = null, root = null, isD = false, narrow = false, phone = false, mode = 'landing';
  /* FRESH PAGES (owner, 2026-12-17: "Fix caching glitches and just glitches in general. This should be absolutely 100%
     smooth for anyone opening it"). GitHub Pages lets a browser keep the page and its files for 10 minutes, so a visit
     soon after a deploy could pair a stale page with new scripts, or bring back a page frozen mid-animation from the
     back/forward cache. (1) The page's own build (the ?v= on this script) is checked against /build.txt (written by
     tools/bust.py with the same hash), past every cache; a page from an older build refreshes its copy and loads itself
     again, once per build. (2) A page brought back whole from the back/forward cache loads itself again. */
  (function () {
    try {
      var me = document.querySelector('script[src*="w05.js?v="]'), have = me ? (me.getAttribute('src').split('v=')[1] || '') : '';
      if (have && window.fetch) fetch('/build.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        t = (t || '').trim(); if (!/^[0-9a-f]{10}$/.test(t) || t === have) return;
        var k = 'vf-fresh-' + t; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; }
        fetch(location.href, { cache: 'reload' }).then(function () { location.reload(); }, function () { location.reload(); });
      }, function () {});
    } catch (e) {}
    window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  })();
  var NVS = 0.40, PSN = 0.72, DUSK = 0.43, /* the city on the Landing (Projects: DUSK_P), as w05.css */ dGrade = null, traffic = null, goVia = false, world, cam, dusk, lights = null, hero, wash, shade, floorG, haze, grade, veil = null;
  var cur = null, ver = '', travelling = null;
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function still() { return RM || document.documentElement.classList.contains('vf-still'); }
  function H5() { return document.documentElement; }
  function el(t, c, p) { var e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; }
  function rect(e) { var g = Element.prototype.__vfRect || Element.prototype.getBoundingClientRect; return g.call(e); } /* true screen px (vf2Fit reports board px inside the zoomed root) */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   /* cubic-bezier(.65,0,.35,1) */
  function easeOut(t) { var a = 1 - t; return 1 - a * a * a; }                              /* ~ cubic-bezier(.2,.7,.2,1) */
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  /* ---------------------------------------------------------------- camera */
  function isoW(X, Y) { return [(KX * CELL * (X - Y) - M.iso.X0) * M.s0, (KY * CELL * (X + Y) - M.iso.Y0) * M.s0]; }
  function camLanding() {
    var W = window.innerWidth, H = window.innerHeight;
    if (!narrow) { /* the desktop world re-framed per device: cover, anchored on the plinth (handoff F) */
      var kk = Math.max(W / 1440, H / 900);
      return { C: A, s: 0.6752 * kk, f: [W - 343.9 * kk + (W < 1300 ? 0.053 * W : 0), H / 2 + 114.8 * kk] };
    }
    return fitNarrow(phone ? 0.52 * Math.min(W / 390, 1.15) : 0.72 * (W / 820), W / 2);
  }
  /* PHONE AND TABLET STAGE: THE TEXT AND THE SCULPTURE IN SEPARATE ZONES (owner, 2026-12-01 addendum: the city too zoomed
     in, the sculpture and base oversized, 53px of overlap at 390 x 664 with Safari's bars shown). The camera is pulled
     back (phone 0.52, was 0.62; tablet 0.72, was 0.81) and then solved per viewport: the sculpture's highest point over
     its whole 29.4s cycle (measured: 186 world px above the plinth's top face at the desktop scale, here scaled with it)
     stays 60px below the byline (48 on short screens) and the plinth's body clears the CTA by 18px; if the zone is too
     short the camera pulls back further, if it is taller the stage sits in its middle. The isometric camera is the same
     one; only its scale and focal point change.
     THE AIRPORT (owner, 2026-12-11) stands where the sculpture and its base stood: the zone keeps the span they were solved
     for (M.stage.top, the base's top face, and 186 px above it at the desktop scale), so the camera, and with it the
     airport's framing on phones and tablets, is the one the owner approved for the sculpture. */
  function fitNarrow(s, fx) {
    var P = heroParts, H = window.innerHeight, k = s / M.s0, Ay = isoW(A[0], A[1])[1], pt = M.stage.top[1];
    var Ts = pt - 186 * NVS / 0.48, Pb = pt + PSN * 132.3, span = Pb - Ts;
    var yT = P.sub ? rect(P.sub).bottom : H * 0.46, /* the copy's last element: the supporting line (the marquee sits above it) */ yC = P.cta ? P.cta.offsetTop : H - 86;
    if (yC < H * 0.7) { yT = yC + 52; yC = H - 16; } /* tablet: the CTA is in the copy column; the stage is below it */
    var G = H < 720 ? 48 : 60, room = yC - 18 - (yT + G);
    /* never smaller than 0.42 (a 320 x 568 phone): there the plinth's foot passes behind the CTA rather than the
       sculpture shrinking to a token */
    if (span * k > room) k = Math.max(room / span, Math.min(k, 0.42));
    var top = yT + G + Math.max(0, room - span * k) * 0.5;
    return { C: A, s: k * M.s0, f: [fx, top - (Ts - Ay) * k] };
  }
  function camX(c) {
    var k = c.s / M.s0, p = isoW(c.C[0], c.C[1]), tx = c.f[0] - p[0] * k, ty = c.f[1] - p[1] * k, pt = M.stage.top, sx = tx + pt[0] * k, sy = ty + pt[1] * k;
    return { k: k, tx: tx, ty: ty, bx: sx, by: sy, cam: 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + k.toFixed(5) + ')' };
  }
  function at(c) { var X = camX(c); cam.style.transform = X.cam; cur = c; return X; }

  /* ---------------------------------------------------------------- the world */
  function img(src, cls, box, parent) {
    var i = el('img', cls, parent); i.alt = ''; i.decoding = 'async'; i.draggable = false;
    i.style.left = box[0] + 'px'; i.style.top = box[1] + 'px'; i.style.width = box[2] + 'px'; i.style.height = box[3] + 'px';
    if (src) i.src = src; return i;
  }
  /* THE PEOPLE'S PLACES (owner, 2026-12-22: "save the city as it is appearing right now ... hide it for now ... I want
     the background to be the illustrations that are used for each of the projects ... cycle through based on the person
     that's affected", then "dont show anything related to the product (mobile/web mockups), clinicians is the design
     system audit, and a slow push in"). On the desktop Landing the city is hidden, kept whole (BG_ON = false brings it
     back exactly as it was; tag rollback/pre-people-places), and each person in the headline brings in their project's
     scene, framed on the moment that matters: bankers, the banker and client at the desk (SBL); billing teams, the
     claims desk (OptiFlow); clinicians, the audit's layered sheets (Design System Audit, the owner's screenshot);
     patients, the patient and doctor (Carry); music students, the lesson at the piano (Scale); car buyers, the lot
     (Craigslist); people new to encryption, Alice, Bob and Eve listening between them in the cafe (the encryption project, Buffer
     Crypto Playground; owner, 2026-12-22); Texans, the Texas Capitol at night, its dome
     lit, the Great Walk and downtown around it (drawn for this from the building as photographed: tools/w05/capitol.py, w05/bg/tx.svg;
     owner, 2026-12-22; was the TexCivic records room). The scenes are the vector illustrations
     without their devices (pcv3/sbl-NN.svg), cut to the area around each shot (w05/bg/NN.svg; the Audit has no vector,
     so its 2880 picture, w05/bg/06.webp), each placed so its moment stands right of the headline (76% across, 45%
     down) under the same 120deg shade the city had, so nothing shows behind the words. Each one fades in over 1.2s as
     the person changes and pushes in slowly (5%) while it holds; the outgoing one keeps its push as it fades. Only the
     next scene loads ahead. Reduced motion and the site's pause: bankers' scene, still. f: the focal point in the cut
     file's own units; z: how far in (1 = the whole scene's height on screen). */
  var BG_ON = true, BG_TX = 0.76, BG_TY = 0.45, BG_IN = 1200, BG_PUSH = 1.05;
  /* In the roles' order (owner, 2026-12-22: "first 4: ...new to encryption, patients, clinicians, texans", then
     "do clinicians first", "then people learning about encryption", "and then texans"; was bankers first). BG[i] belongs to LWR[i]: reorder them together. */
  var BG = [['06', 'webp', 3065, 1916, 2119, 887, 1.15], ['03', 'svg', 3065, 1916, 2118, 888, 1.15], ['tx', 'svg', 3357, 2098, 2320, 972, 1.05], ['02', 'svg', 2712, 1695, 1874, 785, 1.3], ['08', 'svg', 2820, 1763, 1949, 816, 1.25], ['04', 'svg', 2350, 1469, 1625, 680, 1.5], ['10', 'svg', 2712, 1695, 1875, 785, 1.3], ['01', 'svg', 2938, 1836, 2030, 850, 1.2]];
  var bgL = null, bgI = [], bgCur = -1;
  function bgImg(i) {
    if (!bgI[i]) { var b = BG[i], im = el('img', 'w05-bgi', bgL); im.alt = ''; im.decoding = 'async'; im.src = BASE + 'bg/' + b[0] + '.' + b[1] + (ver ? '?v=' + ver : ''); bgI[i] = im; bgPlace(i); }
    return bgI[i];
  }
  function bgPlace(i) {
    var im = bgI[i]; if (!im) return; var b = BG[i], W = window.innerWidth, H = window.innerHeight, k = b[6] * Math.max(W / 2880, H / 1620);
    im.style.width = Math.round(b[2] * k) + 'px'; im.style.height = Math.round(b[3] * k) + 'px';
    im.style.left = Math.round(BG_TX * W - b[4] * k) + 'px'; im.style.top = Math.round(BG_TY * H - b[5] * k) + 'px';
    im.style.transformOrigin = Math.round(b[4] * k) + 'px ' + Math.round(b[5] * k) + 'px';
  }
  function bgBuild(w) {
    bgL = el('div', 'w05-bgs', w); H5().setAttribute('data-w05-bg', '');
    window.addEventListener('resize', function () { for (var i = 0; i < bgI.length; i++) bgPlace(i); });
    bgShow(0, true);
  }
  function bgShow(i, first) {
    if (!bgL || i === bgCur) return;
    var still = RM || document.documentElement.classList.contains('vf-still'), nx = bgImg(i), old = bgCur >= 0 ? bgI[bgCur] : null;
    if (old) { old.classList.remove('on'); old.classList.add('out'); (function (o) { setTimeout(function () { if (!o.classList.contains('on')) { o.classList.remove('out'); o.style.transition = 'none'; o.style.transform = 'scale(1)'; } }, BG_IN + 60); })(old); }
    nx.classList.remove('out'); nx.style.transition = 'none'; nx.style.transform = 'scale(1)'; void nx.offsetWidth;
    nx.style.transition = first && still ? 'none' : ''; nx.classList.add('on');
    if (!still) nx.style.transform = 'scale(' + BG_PUSH + ')';
    bgCur = i; bgImg((i + 1) % BG.length); /* the next one loads now, while this one holds */
  }
  function buildWorld(nightNow) {
    world = el('div', 'w05-world'); world.setAttribute('aria-hidden', 'true');
    if (narrow) world.classList.add('w05-narrow');
    cam = el('div', 'w05-cam', world);
    if (BG_ON && !narrow) bgBuild(world); /* THE PEOPLE'S PLACES (below): between the city and the shade */
    var q = ver ? '?v=' + ver : '';
    /* ONE CITY LAYER (owner, 2026-12-01 final direction): the night city and its dusk -> night crossfade are retired; Landing
       and Projects are the same city, dimmed further on Projects (w05.css) */
    if (phone) { var pd = M.phone_dusk; dusk = img(BASE + 'world-phone-dusk.webp' + q, 'w05-dusk', [pd.x, pd.y, pd.w, pd.h], cam); }
    else dusk = img(BASE + 'world-dusk.svg' + q, 'w05-dusk', [0, 0, M.W, M.H], cam);
    /* THE CITY'S LIGHTS LEAD (owner, 2026-12-16: "make the contrast higher and focus on making the lights brighter, like
       the airport tower, car lights, and street lights"): world-lights.svg is the city drawing's own light sources, cut
       from world-dusk.svg in place (the lit faces and cap of each street-lamp head, the tower's lit cab and beacon, the
       airfield lights; lamps hidden behind a building left out), shown at w05.css .w05-lights over the city at .43, so
       the lit things are about twice as bright and nothing else is. No halos, pools or blend: the lights pass that
       raised those read as a wash (2026-12-16). Gone on Projects. */
    lights = img(BASE + 'world-lights.svg' + q, 'w05-lights', [0, 0, M.W, M.H], cam);
    /* LOGICAL TRAFFIC (owner, 2026-12-01 addendum: "lightweight, logical city traffic"; tools/w05_traffic.py, which
       replaced 154 CSS-animated cars on every visible lane): 8 of the generator's own low-poly vehicles (6 on a phone or
       a modest device) circle four blocks near the sculpture on fixed routes, right-hand, turning at the corners; the
       corners are junctions with timed signals, so a car stops at a red and keeps its distance from the car ahead. The
       one vector mask (every volume in front of a route cut out of it) keeps them behind the buildings. Driven by one
       requestAnimationFrame loop at 30fps (trafficRun), it runs only on the Landing, with the tab visible and motion on;
       under reduced motion or the site's pause the cars stand where they are. It sits on the city layer, dimmed with
       it; independent of navigation, the sculpture and Projects. Phones too: their raster no longer paints traffic. */
    if (M.traffic) {
      traffic = el('div', 'w05-traffic', cam);
      var tb = M.traffic.box; traffic.style.left = tb[0] + 'px'; traffic.style.top = tb[1] + 'px'; traffic.style.width = tb[2] + 'px'; traffic.style.height = tb[3] + 'px';
      var tq = function () { Promise.all([fetch(BASE + 'traffic.svg' + q).then(function (r) { return r.text(); }), fetch(BASE + 'traffic.json' + q).then(function (r) { return r.json(); })])
        .then(function (v) { traffic.innerHTML = v[0]; trafficStart(v[1]); }).catch(function () {}); };
      (window.requestIdleCallback || function (f) { return setTimeout(f, 1200); })(tq);
    }
    /* THE AIRPORT (owner, 2026-12-11: "Replace abstract animation with an isometric airport"; Figma 787:2, section
       1135:207617). The VFINAL sculpture, Plinth A with its surface grid, ring and marker posts, its ring-free twin and the
       uplight under it are retired with their assets (vfinal.css / .html, plinth.svg, plinth-core.svg, sculpture.svg):
       square A is now an airport district of the same city, drawn into world-dusk.svg by the city generator
       (tools/w05/airport.py). Nothing in it moves (owner, 2026-12-11: "No airplane movements or moving airplanes"): a
       taxiing aircraft was built and removed; the parked ones are part of the still city and the cars stay its only motion. */
    wash = el('div', 'w05-wash', world);
    shade = el('div', 'w05-shade', world); floorG = el('div', 'w05-floor', world); haze = el('div', 'w05-haze', world); el('div', 'w05-lift', world); /* the phone Landing's light below the copy (w05.css THE CITY BRIGHTER) */
    dGrade = el('div', 'w05-dgrade', world); grade = el('div', 'w05-grade', world);
    document.body.insertBefore(world, document.body.firstChild);
  }
  /* the traffic controller. A route is a block's inner lane (0.22 cell inside each street's centre line), its corners
     rounded (radius .3 cell); a car's place on it is u, 0..the route's length. Each tick: the limit ahead is the nearer
     of the stop line of a red junction (0.9 cell before its centre; a car already too close to stop goes on, as at an
     amber) and 1.4 cells behind the car in front; the car accelerates to 1 cell/s and brakes to meet that limit.
     Signals: one 8 s cycle, offset per junction (X green 3.6 s, all red .4 s, Y green 3.6 s, all red .4 s). */
  var TR = null;
  function trafficStart(j) {
    var g = traffic.querySelector('#w05-cars'); if (!g || !j || !j.loops) return;
    var lite = phone; try { lite = lite || !!(navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4); } catch (e) {}
    var IN = 0.22, CR = 0.3, SVGNS = 'http://www.w3.org/2000/svg';
    var loops = j.loops.map(function (lp) {
      var x0 = lp[0] + IN, y0 = lp[1] + IN, x1 = lp[2] - IN, y1 = lp[3] - IN, w = x1 - x0, h = y1 - y0;
      var sides = [{ p: [x0, y0], d: [1, 0], L: w, j: lp[2] + ',' + lp[1], ax: 0 }, { p: [x1, y0], d: [0, 1], L: h, j: lp[2] + ',' + lp[3], ax: 1 },
        { p: [x1, y1], d: [-1, 0], L: w, j: lp[0] + ',' + lp[3], ax: 0 }, { p: [x0, y1], d: [0, -1], L: h, j: lp[0] + ',' + lp[1], ax: 1 }];
      var c = 0; sides.forEach(function (sd) { sd.c = c; c += sd.L; });
      return { sides: sides, per: c, box: lp, on: true, cars: [] };
    });
    var cars = [];
    j.cars.forEach(function (c, i) {
      if (lite && c.loop >= 2 && i % 2) return;   /* 6 cars: the far two routes keep one each */
      var u = document.createElementNS(SVGNS, 'use'); g.appendChild(u);
      var car = { lp: loops[c.loop], u: c.u, v: 0, brk: -1, sym: c.sym, el: u, hd: -1, x: null };
      car.lp.cars.push(car); cars.push(car);
    });
    loops.forEach(function (L) { L.cars.sort(function (a, b) { return a.u - b.u; }); });
    TR = { j: j, loops: loops, cars: cars, t: 0, last: 0, raf: 0, CR: CR, IN: IN };
    trafficView(); trafficDraw();
    document.addEventListener('visibilitychange', trafficRun);
    try { var mq = matchMedia('(prefers-reduced-motion: reduce)'); (mq.addEventListener ? mq.addEventListener('change', function () { RM = mq.matches; trafficRun(); }) : mq.addListener(function () { RM = mq.matches; trafficRun(); })); } catch (e) {}
    new MutationObserver(trafficRun).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    trafficRun();
  }
  function trafficOn() { return TR && mode === 'landing' && !J && !document.hidden && !still() && !(window.LW && window.LW.on); }
  function trafficRun() {
    if (!TR) return;
    if (!trafficOn()) { if (TR.raf) cancelAnimationFrame(TR.raf); TR.raf = 0; return; }
    if (TR.raf) return;
    TR.last = 0;
    var frame = function (now) {
      if (!trafficOn()) { TR.raf = 0; return; }
      TR.raf = requestAnimationFrame(frame);
      if (TR.last && now - TR.last < 31) return;   /* 30fps */
      var dt = TR.last ? Math.min(0.1, (now - TR.last) / 1000) : 0; TR.last = now;
      trafficStep(dt); trafficDraw();
    };
    TR.raf = requestAnimationFrame(frame);
  }
  function trafficSignal(key, ax) {
    var off = TR.j.junctions[key] || 0, ph = ((TR.t + off) % TR.j.cycle + TR.j.cycle) % TR.j.cycle, gr = TR.j.green, half = TR.j.cycle / 2;
    return ax === 0 ? ph < gr : (ph >= half && ph < half + gr);
  }
  function trafficStep(dt) {
    if (!dt) return;
    TR.t += dt;
    var A = 1.6, V = TR.j.speed, gap = TR.j.gap, stopBack = TR.j.stopLine - TR.IN;
    TR.loops.forEach(function (L) {
      var n = L.cars.length, ahead = L.cars.map(function (c, i) {
        var lim = Infinity;
        if (n > 1) { var o = L.cars[(i + 1) % n]; lim = ((o.u - c.u) % L.per + L.per) % L.per - gap; }
        /* the next junction: this side's end */
        for (var k = 0; k < 4; k++) { var sd = L.sides[k]; if (c.u >= sd.c && c.u < sd.c + sd.L) break; }
        sd = L.sides[k % 4];
        var stop = sd.c + sd.L - stopBack, d = stop - c.u;
        /* a red: a car that can still stop (or has begun to) stops at the line; one too close goes on, as at an amber */
        var red = d >= 0 && !trafficSignal(sd.j, sd.ax);
        if (red && (c.brk === k || d > c.v * c.v / (2 * A))) { lim = Math.min(lim, d); c.brk = k; } else c.brk = -1;
        return Math.max(0, lim);
      });
      L.cars.forEach(function (c, i) {
        var want = Math.min(V, Math.sqrt(2 * A * ahead[i]));
        c.v = Math.max(0, Math.min(c.v + A * dt, want));
        c.u = (c.u + Math.min(c.v * dt, ahead[i])) % L.per;
      });
    });
  }
  function trafficPos(L, u) {
    for (var k = 0; k < 4; k++) if (u >= L.sides[k].c && u < L.sides[k].c + L.sides[k].L) break;
    var sd = L.sides[k % 4], t = u - sd.c, R = TR.CR, prev = L.sides[(k + 3) % 4], nx = L.sides[(k + 1) % 4], a, b, phi;
    if (t > sd.L - R) { a = sd; b = nx; phi = (t - (sd.L - R)) / (2 * R); }
    else if (t < R) { a = prev; b = sd; phi = 0.5 + t / (2 * R); }
    else return { X: sd.p[0] + sd.d[0] * t, Y: sd.p[1] + sd.d[1] * t, hd: k % 4 };
    var E = b.p, cx = E[0] - a.d[0] * R + b.d[0] * R, cy = E[1] - a.d[1] * R + b.d[1] * R, q = phi * Math.PI / 2;
    return { X: cx - b.d[0] * R * Math.cos(q) + a.d[0] * R * Math.sin(q), Y: cy - b.d[1] * R * Math.cos(q) + a.d[1] * R * Math.sin(q), hd: L.sides.indexOf(phi < 0.5 ? a : b) };
  }
  function trafficDraw() {
    var j = TR.j, kx = j.KX * j.CELL, ky = j.KY * j.CELL;
    TR.cars.forEach(function (c) {
      if (!c.lp.on && c.x !== null) return;
      var p = trafficPos(c.lp, c.u), x = kx * (p.X - p.Y), y = ky * (p.X + p.Y);
      if (p.hd !== c.hd) { c.hd = p.hd; c.el.setAttribute('href', '#' + c.sym[p.hd]); }
      if (c.x === null || Math.abs(x - c.x) > 0.05 || Math.abs(y - c.y) > 0.05) { c.x = x; c.y = y; c.el.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')'); }
    });
  }
  /* only the routes in this view are drawn (a moved car repaints its part of the masked layer): the view in world px,
     from the dusk city's placement; re-run on resize */
  function trafficView() {
    if (!TR || !dusk) return;
    var d = dusk.getBoundingClientRect(); if (!d.width) return;
    var wk = (phone ? M.phone_dusk.w : M.W) / d.width, ox = phone ? M.phone_dusk.x : 0, oy = phone ? M.phone_dusk.y : 0;
    var v = [ox - d.left * wk, oy - d.top * wk, ox + (innerWidth - d.left) * wk, oy + (innerHeight - d.top) * wk], j = TR.j, s = j.s;
    TR.loops.forEach(function (L) {
      var b = L.box, xs = [], ys = [];
      [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].forEach(function (c) { xs.push((j.O[0] + j.KX * j.CELL * (c[0] - c[1])) * s); ys.push((j.O[1] + j.KY * j.CELL * (c[0] + c[1])) * s); });
      L.on = Math.max.apply(0, xs) + 30 > v[0] && Math.min.apply(0, xs) - 30 < v[2] && Math.max.apply(0, ys) + 30 > v[1] && Math.min.apply(0, ys) - 50 < v[3];
    });
  }
  /* ---------------------------------------------------------------- the Landing composition (from the board's own nodes) */
  var heroParts = {}, openTxt = '';
  function buildHero() {
    hero = el('div', 'w05-hero lc'); hero.setAttribute('data-w05', 'hero');
    var src = root.querySelector('h1.h1'), face = root.querySelector('img.vf-me');
    var said = src ? src.textContent.replace(/\s+/g, ' ').trim() : '';
    var h = el('h1', 'h1 w05-h1', hero);
    /* one h1 per page: the board's own headline stays in place (hidden, it still sets the .lc geometry the board
       anchors to) but becomes a <p> with the same class and content, so the composed headline is the page's only h1 */
    if (src) { var p = document.createElement('p'); p.className = src.className; p.innerHTML = src.innerHTML; p.setAttribute('aria-hidden', 'true'); src.parentNode.replaceChild(p, src); }
    var fimg = face ? '<span class="w05-glass"><img class="w05-face" src="' + face.getAttribute('src') + '" alt="" width="54" height="54" decoding="async"></span>' : ''; /* the span carries the size and, above the phone, the glass (w05.css THE PORTRAIT) */
    if (/^I.m Rocky, a Product Designer based in Austin, TX\.$/.test(said)) {
      /* the approved composition: one size for every word, three phrase-locked lines; colour, the italic and the
         portrait carry the hierarchy; each role word keeps its own gradient. Owner, 2026-12-15 (for recruiters who give
         the site under 30 seconds): "I'm Rocky, a Product Designer based in Austin, TX", the portrait still before
         Rocky; was "a product designer and creative technologist." */
      /* THE NAME IN ODIA IN PLACE OF THE PORTRAIT (owner, 2026-12-18: "replace my image that's in line inside the header
         with the Oriya version of my name"): ରକି (Rocky), orange, in Noto Sans Oriya; the portrait (fimg) is kept above,
         unused, to bring back. Spelling not yet confirmed by a native speaker. */
      var odia = '<span class="w05-odia" lang="or">ରକି</span>';
      h.innerHTML = '<span class="ln"><span class="cn">I’m</span>' + odia + '<em class="vf-rk w">Rocky</em><span class="cn">,</span></span>' +
        ' <span class="ln"><span class="w05-rw"><span class="w05-rw0"><span class="cn">a</span> <span class="vf-gt w">Product</span></span></span> <span class="vf-gt w">Designer</span></span>' +
        ' <span class="ln"><span class="cn">making</span> <span class="w05-lw w05-lp"></span></span> <span class="ln"><span class="cn">for</span> <span class="w05-lw w05-lr"></span></span>';
      /* MAKING WORK LIGHTER (owner, 2026-12-21: "instead of \"based in Austin, TX\" say making work lighter for and then
         rotate between roles"): the people each project was made for, from the Light work title (lw.js ROT), each in its
         own colour, every one at least 9.9:1 on the page; two rows ("making work lighter" / "for bankers."), as one row
         it set the whole headline about 40% smaller. The roles turn below (LWR). Was: "based in Austin, TX." */
      said = 'I’m Rocky, a Product Designer making portal work lighter for clinicians, learning easier for people new to encryption, bills easier to follow for Texans, doctor visits easier for patients, loan work lighter for bankers, AI review lighter for billing teams, teachers easier to find for music students and car shopping easier for car buyers.'; /* owner, 2026-12-16 ("so rows with single words. try to fit 3-4 words on each row"; chose "3 rows, Designer glides"): three rows again, the turning phrase and "Designer" on row 2; Designer slides to follow the phrase's width (THE ROLE WORD TURNS). It replaced, the same day, "Designer" alone on a row of its own, which kept everything still but left one-word rows */
    } else if (src) { h.innerHTML = src.innerHTML; } /* copy changed upstream: keep it verbatim rather than guess */
    h.setAttribute('aria-label', said || 'Introduction');
    /* THE ROLE WORD TURNS (owner, 2026-12-16: "make product in product designer rotate between "interface" "experience"
       "interaction" and give each one different colors, size them accordingly so none of the other text moves"; then
       "use "an" when appropriate and fix alignment, reduce hero size to match if needed"): a Product, an Interface, an
       Experience, an Interaction, each role in its own colour, 2.6s each with a .35s cross-fade. Every phrase is the
       headline's own size (they were scaled to Product's width, which set them small and off the line); line 2 ends with
       the phrase, so a longer one only uses more of the line's end, and the headline is sized for the longest
       (layoutHero, hlWidest). The h1 is read by its aria-label; the turning phrases are decoration. Still under reduced
       motion and the site's pause: a Product alone */
    /* WHAT WAS MADE LIGHTER TURNS WITH THEM (owner, 2026-12-22: "on the title, depending on the work, rewrite everything
       after making so that it adjusts to the role its talking about", then "still try to stay around the central narrative:
       something was made lighter or made easier"): row 3 is "making" and the third item of each LWR entry, from that
       project's own case-study title, cross-fading with its person in a box as wide as the longest (.w05-lp), in the
       headline's plain colour. Was "making work lighter" for everyone. Encryption's is "learning easier" (owner: "the maths lighter" "hurts to read", then
       "making learning lighter? grammar correct that"). */
    /* LWR: the people, turning. Every name stands in one box as wide as the longest, at the end of its row (so the row is
       measured at its widest and nothing after it moves), and cross-fades every 2.1s; under reduced motion or the site's
       pause, bankers alone */
    var lwb = h.querySelector('.w05-lr'), lpb = h.querySelector('.w05-lp');
    if (lwb) {
      /* each person holds 4.5s, the time their scene needs to fade in and settle (was 2.1s, before THE PEOPLE'S PLACES) */
      var LW_HOLD = bgL ? 4500 : 2100;
      var LWR = [['clinicians', '#8FD9AA', 'portal work lighter'], ['people new to encryption', '#D7E08A', 'learning easier'], ['Texans', '#6FD3CF', 'bills easier to follow'], ['patients', '#F4A3BF', 'doctor visits easier'], ['bankers', '#F7A56A', 'loan work lighter'], ['billing teams', '#7CC4F2', 'AI review lighter'], ['music students', '#C9B9FA', 'teachers easier to find'], ['car buyers', '#F0B77A', 'car shopping easier']]; /* people new to encryption (owner, 2026-12-22: first "developers", then "say people learning about encryption", then the shorter wording: on one line the long one set the headline at 53px at 1440), the encryption project's people, in a pale chartreuse, 13.9:1 */
      LWR.forEach(function (r, i) { var e = el('span', 'w05-lwr' + (i ? '' : ' on'), lwb); e.setAttribute('aria-hidden', 'true'); e.textContent = r[0] + '.'; e.style.color = r[1];
        var q = el('span', 'cn w05-lwr' + (i ? '' : ' on'), lpb); q.setAttribute('aria-hidden', 'true'); q.textContent = r[2]; });
      var li = 0, lstep = function () {
        if (!(RM || document.documentElement.classList.contains('vf-still') || document.hidden || (window.LW && window.LW.on) || document.querySelector('.w05-op'))) {
          lwb.children[li].classList.remove('on'); lpb.children[li].classList.remove('on'); li = (li + 1) % LWR.length; lwb.children[li].classList.add('on'); lpb.children[li].classList.add('on'); bgShow(li); }
        setTimeout(lstep, LW_HOLD);
      };
      setTimeout(lstep, LW_HOLD);
    }
    /* ONE TITLE (owner, 2026-12-21: "dont rotate between roles", then, of the two turning parts, "Designer title"): the
       headline stays "a Product Designer"; only the people after "making work lighter for" turn (LWR above). The turn
       below is kept, switched off (TURN_ROLES), to bring back. */
    var TURN_ROLES = false;
    var rw = h.querySelector('.w05-rw');
    if (rw && TURN_ROLES) {
      /* owner, 2026-12-16: "to that second row, add illustrator and musician and adjust the a/an when needed": the two
         roles the site's Illustration and Music pages show. They stand alone, so "Designer" fades while they show */
      var RW = [['an', 'Interface', '#8FB4FF'], ['an', 'Experience', '#C3A6FF'], ['an', 'Interaction', '#6FD3B0'], ['an', 'Illustrator', '#F2C27A', 1], ['a', 'Musician', '#F49AB8', 1]];
      RW.forEach(function (r) {
        var a = el('span', 'w05-rwa', rw); a.setAttribute('aria-hidden', 'true');
        a.innerHTML = '<span class="cn"></span> <span class="w05-rwr"></span>'; a.firstChild.textContent = r[0]; a.lastChild.textContent = r[1]; a.lastChild.style.color = r[2]; });
      var dz = rw.nextElementSibling; h.__rw = RW; /* layoutHero sizes the phone headline for every role (AS LARGE AS FITS) */
      /* the phrase box takes the shown phrase's width (w05.css eases it), so "Designer" glides; layoutHero calls this
         again after every resize, as the type size changes */
      var ri = 0, fit = h.__rwFit = function () { var e = ri ? rw.children[ri] : rw.firstChild; rw.style.width = (e.offsetWidth || e.getBoundingClientRect().width) + 'px';
        if (dz) dz.classList.toggle('w05-rwoff', !!(ri && RW[ri - 1][3])); };
      /* PRODUCT FIRST, HELD LONGER (owner, 2026-12-16: "make sure product designer is the first that appears and holds a
         slightly longer duration than the rest", "hold \"product\" longer"): a Product holds 4.2s, every other role
         2.1s (was 2.6s; "the others should be slightly faster"); while the opening still covers the headline (.w05-op) the turn waits on a Product, so the
         headline always arrives on it and its first hold starts when it is seen (was one 2.6s interval from load) */
      var held = 0, step = function () {
        if (RM || document.documentElement.classList.contains('vf-still') || document.hidden || (window.LW && window.LW.on) || document.querySelector('.w05-op')) { /* LW.on: nobody sees this board under the Landing or About, so its role stops turning (and measuring) there */
          if (ri) { ri = 0; rw.removeAttribute('data-i'); fit(); } held = 1; setTimeout(step, 400); return; }
        if (held) { held = 0; setTimeout(step, 4200); return; } /* seen again: a Product's full hold first */
        ri = (ri + 1) % (RW.length + 1); if (ri) rw.setAttribute('data-i', ri); else rw.removeAttribute('data-i'); fit();
        setTimeout(step, ri ? 2100 : 4200);
      };
      held = 1; setTimeout(step, 400);
    }
    /* THE OPENING (owner, 2026-12-15, Figma "Landing · Invitation direction", prototype A; replaces the rotating
       supporting line of earlier the same day): the supporting sentence is the opening's first beat, alone and centred
       over the city once the Loading lifts (opening() below), and is not part of the Landing after it, which reads
       headline, logos, View Projects. The board's own line is taken out of the page, so nothing reads it twice; rotSub
       stays below for the record, unused. */
    var sub = root.querySelector('.vf-sub'); openTxt = sub ? sub.textContent.replace(/\s+/g, ' ').trim() : '';
    if (sub) { sub.style.setProperty('display', 'none', 'important'); sub = null; }
    /* THE LOGO MARQUEE (owner, 2026-12-11, second brief; replaces the identity block, its Odia name, the "Previously
       worked with" label and the eight-mark marquee; 2026-12-12: "it's a logo marquee, not static", so the one-day static
       row moves again). The header already carries both names, so the byline under the supporting line went; five
       employers, in the owner's order, travel slowly left to right as the introduction's last element: the list, then an
       identical decorative copy (aria-hidden), moved by exactly one set's width so the loop has no seam. Each mark is the
       board's own mask (its --m, --ar and optically normalised --h, tools/vfinal_build.py LOGOS), so marks, ink and sizes
       stay defined in one place. Hover, keyboard focus, the site's pause and reduced motion hold it (w05.css). The board's
       marquee stays where it was, hidden and out of the tab order, so the board's own geometry does not move. */
    var row = null, mq = root.querySelector('.vf-logos');
    if (mq) {
      mq.style.visibility = 'hidden'; mq.removeAttribute('tabindex');
      var lis = [].slice.call(mq.querySelectorAll('.vf-mq-s:not([aria-hidden]) li'));
      /* matched on the raw style attribute: WebKit serialises a custom property's value with CSS escapes
         (url(assets\/vf\/logos\/pnc\.png)), so reading --m back found nothing on Safari and the phones' marquee was empty */
      var pick = function (k) { for (var j = 0; j < lis.length; j++) if ((lis[j].getAttribute('style') || '').indexOf('/' + k + '.png') > -1) return lis[j]; return null; };
      /* THE MARQUEE AGAIN (owner, 2026-12-16: "make sure the logo marquee is on"), still under the headline and above View
         Projects as the Figma page placed it. It replaced the still row of 2026-12-15 (one list, class w05-lgstill, whose
         rules stay in w05.css unused): two lists again, the copy decorative, and the row a Tab stop so it can be paused */
      /* THE LABEL (owner, 2026-12-16: "Trusted clients" to the left of the marquee, on its row, centred with the marks;
         above it, left-aligned, on phones too narrow for one row). The row is now the label and a window beside it: the
         window holds the track and its edge fades (w05.css .w05-lgv), so the marks never pass under the label. The row
         keeps its width, its Tab stop and its pause; it is named by the label (was aria-label "Trusted by") */
      row = el('div', 'w05-lgrow', hero); row.setAttribute('role', 'region'); row.setAttribute('aria-labelledby', 'w05-lglab'); row.tabIndex = 0;
      if (sub) hero.insertBefore(row, sub); /* reading order follows the page: headline, marquee, supporting line */
      var lab = el('span', 'w05-lglab', row); lab.id = 'w05-lglab'; lab.textContent = 'Trusted clients:'; /* the colon (owner, 2026-12-17) */
      var trk = el('div', 'w05-lgt', el('div', 'w05-lgv', row));
      [false, true].forEach(function (copy) {
        var ul = el('ul', '', trk); if (copy) ul.setAttribute('aria-hidden', 'true'); else ul.setAttribute('role', 'list');
        ['natera', 'pnc', 'cognizant', 'fub', 'cvs'].forEach(function (k) {
          var src = pick(k); if (!src) return;
          var li = el('li', '', ul); li.setAttribute('style', src.getAttribute('style') || '');
          li.style.setProperty('--m', 'url("' + new URL('assets/vf/logos/' + k + '.png', document.baseURI).href + '")'); /* absolute: a url() in a custom property resolves against the stylesheet using it (w05.css, in assets/vf/) */
          var sp = src.querySelector('span'), m = el('span', '', li); if (!copy) { m.setAttribute('role', 'img'); m.setAttribute('aria-label', sp ? sp.getAttribute('aria-label') : k); }
        });
      });
    }
    /* THE TOOLS MARQUEE (owner, 2026-12-16: "a logo marquee of tools that i use ... above the header, and in the
       opposite direction as the company logo marquees"). Above the headline, the clients' row turned the other way (w05.css
       .w05-tools). Squared marks: each tool's white glyph on a rounded tile in its brand colour. The glyphs are Simple
       Icons 16.41.0 (CC0), self-hosted in assets/vf/tools/, filled white; only the tools that collection still carries
       (owner: "only for the ones that are free"): Adobe Creative Cloud, Photoshop, Illustrator and OpenAI / ChatGPT were
       withdrawn from it at their owners' request and are left out */
    var TOOLS = [['figma', 'Figma', '#F24E1E'], ['vercel', 'Vercel', '#000000'], ['supabase', 'Supabase', '#3FCF8E'], ['nextdotjs', 'Next.js', '#000000'], ['github', 'GitHub', '#181717'], ['miro', 'Miro', '#050038']];
    /* QUIET (owner, 2026-12-16: "too much going on", choosing quiet tools): no visible label and no coloured tiles; the
       glyphs in the clients' grey ink, small, so the two rows read as one quiet frame round the headline. The region is
       still named "Tools I use" for assistive tech (was a visible label, w05-tllab) */
    var tools = el('div', 'w05-lgrow w05-tools', hero); tools.setAttribute('role', 'region'); tools.setAttribute('aria-labelledby', 'w05-tllab'); tools.tabIndex = 0;
    /* THE LABEL BACK (owner, 2026-12-17: "add 'tools:' to the left of the top marquee"): the clients' label type, before
       the window, so the row reads as the clients' does. It names the region (was aria-label "Tools I use") */
    var tlab = el('span', 'w05-lglab', tools); tlab.id = 'w05-tllab'; tlab.textContent = 'Tools:';
    hero.insertBefore(tools, row || null); /* reading order: headline, tools, clients */
    var ttrk = el('div', 'w05-lgt', el('div', 'w05-lgv', tools));
    /* FEWER AT ONCE (owner, 2026-12-17: "max of 2 logos at once for the trusted clients ... [tools] only 4 logos at a
       time ... just increasing the fade in and out"): each window is as wide as that many of its marks (their average
       pitch, mark plus gap, measured from the first list) and fades over a quarter of its width at each end (w05.css
       .w05-lgv), so two clients and four tools are seen at a time. Re-measured on resize, since the marks scale. */
    var winFit = function () { [[row, 2], [tools, 4]].forEach(function (r) { var R = r[0]; if (!R) return;
      var v = R.querySelector('.w05-lgv'), ul = v && v.querySelector('ul'); if (!ul) return;
      var lis = [].filter.call(ul.children, function (li) { return !li.hasAttribute('aria-hidden'); }), w = 0;
      lis.forEach(function (li) { w += li.offsetWidth + (parseFloat(getComputedStyle(li).marginRight) || 0); });
      if (lis.length && w) v.style.setProperty('--win', Math.round(w / lis.length * r[1]) + 'px'); }); };
    requestAnimationFrame(winFit); window.addEventListener('resize', winFit);
    /* two lists for the loop, as the clients' row; six tiles are narrower than the window, so each list holds the set
       twice (the repeat, and the whole second list, hidden from assistive tech) */
    [false, true].forEach(function (copy) {
      var ul = el('ul', '', ttrk); if (copy) ul.setAttribute('aria-hidden', 'true'); else ul.setAttribute('role', 'list');
      TOOLS.concat(TOOLS).forEach(function (t, i) {
        var li = el('li', '', ul), tile = el('span', 'w05-tile', li); if (!copy && i >= TOOLS.length) li.setAttribute('aria-hidden', 'true');
        var im = el('img', '', tile); im.src = new URL('assets/vf/tools/' + t[0] + '.svg', document.baseURI).href; im.alt = copy || i >= TOOLS.length ? '' : t[1]; im.width = 16; im.height = 16; im.decoding = 'async';
      });
    });
    var cta = el('a', 'w05-cta', hero); /* before the logos in reading order (both are placed, not flowed) */
    cta.href = '/projects'; cta.innerHTML = 'View Projects <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 8h12M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    cta.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('projects', true); });
    /* LISTENING NOW (owner, 2026-12-17): the slot for the Spotify card, after View Projects in reading order. app.js
       nowCard fills it and marks it .on while a card is shown; layoutHero places it (phones: in the middle of the room
       32 under the logo marquee's block; wider: the bottom-right corner, above the pill). Empty, it is not drawn. */
    var now = el('div', 'w05-now', hero);
    /* BOOK A CALL ON A PHONE (owner, 2026-12-17: "on mobile, the book me link is missing"; first a small underlined link
       under the Listening card, then "Change the book a call a CTA. Move it within the same row as view projects ... like
       a pill, except ... there's no fill. The pill is basically outlined and the text is in white ... view projects
       should ultimately be wider"): the header's Book a call (Calendly, as at the right of the desktop header) as an
       outlined pill left of View Projects, which keeps 60% of the row. Phones only. */
    /* and on a wider screen (owner, the same day: "what happened to the book me on desktop? ... it also deserves its own
       pill that just like mobile is rendered to the left of view projects ... match the height and the width ...
       stroked white ... the text is white and it doesn't have a fill"; "It should say book a call with me"). Its class
       is w05-bcta: w05-book is the header's link (w05.js ORBIT HEADER), which a phone-only rule on this pill had hidden. */
    var book = el('a', 'w05-bcta', hero); hero.insertBefore(book, cta); /* first in reading order, as it stands first in the row */
    book.href = 'https://calendly.com/rockysahooart/30min'; book.target = '_blank'; book.rel = 'noopener';
    book.textContent = narrow ? 'Book a call' : 'Book a call with me';
    var pill = null, nav = !narrow && root.querySelector('header.hd nav');
    if (nav) {
      pill = el('nav', 'w05-pill', hero); pill.setAttribute('aria-label', 'Primary');
      var first = true;
      [].forEach.call(nav.querySelectorAll('a'), function (a) {
        if (!first) el('i', '', pill); first = false;
        var b = el('a', '', pill); b.textContent = a.textContent.trim(); b.href = a.getAttribute('href');
        if (a.target) { b.target = a.target; b.rel = a.rel; }
        if (/^\s*(home|start here)\s*$/i.test(b.textContent)) { b.setAttribute('aria-current', 'page'); b.classList.add('vf-home'); } /* Home (was Start here, owner 2026-12-02) */
        if (/^projects$/i.test(b.textContent)) projectsLink(b);
      });
    }
    heroParts = { h: h, sub: sub, row: row, tools: tools, cta: cta, pill: pill, now: now, book: book };
    /* READING ORDER (stability pass 2026-12-01: keyboard focus went Trusted by -> View Projects -> the pill -> the name ->
       pause -> theme, the header last). The hero is fixed and z-indexed, so where it sits in the DOM changes nothing on
       screen; after the board, the header (name, pause, theme) comes first, then View Projects, Trusted by, the pill. */
    host.appendChild(hero);
    var mb = root.querySelector(':scope > #mnb'), ht = root.querySelector(':scope > header.top'); /* phone: the name, then Menu (fixed: no visual change) */
    if (mb && ht && mb.compareDocumentPosition(ht) & 4) root.insertBefore(mb, ht.nextSibling);
  }
  /* THE SUPPORTING LINE ROTATES (owner, 2026-12-15; was "I make complicated things simple, for patients, bankers and
     everyday Texans. Come see how."). The board carries the sentence with the first group; here it is set on three lines,
     "Somewhere in this city," / the group / "are having an easier day.", and the middle line turns through the owner's
     five groups, in order, looping. Every group is laid out at once in one grid cell, so the cell is always as wide and
     as tall as the largest of them at this width: nothing around it ever moves, and nothing is measured while it turns
     (one read at layout, sub.__fit below). A group holds 5 s, then the next crossfades in (w05.css .w05-rg: ~650 ms, a 3px drift); one
     timer, class changes only. The clock starts once the line is on screen after the Loading, waits while the tab is
     hidden, the line is off screen, the Landing is not showing or the site's Pause motion is on, and resumes with what
     was left (no catching up). Every load starts at the first group. Screen readers get the one static sentence; the
     visible lines are aria-hidden. Reduced motion: the first group, still (w05.css). */
  var ROT = ['a patient, a banker, and a Texan', 'a developer, a music teacher, and a student', 'a doctor, a billing specialist, and a car buyer',
    'a banker, a developer, and a patient', 'a music teacher, a doctor, and an everyday Texan'], ROT_A = 'Somewhere in this city,', ROT_Z = 'are having an easier day.';
  function rotSub(sub) {
    var said = sub.textContent.replace(/\s+/g, ' ').trim();
    if (said !== ROT_A + ' ' + ROT[0] + ' ' + ROT_Z) return; /* copy changed upstream: keep it verbatim rather than guess */
    sub.textContent = '';
    el('span', 'w05-vh', sub).textContent = said;
    var vis = el('span', 'w05-rv', sub); vis.setAttribute('aria-hidden', 'true');
    el('span', 'w05-rl', vis).textContent = ROT_A;
    var box = el('span', 'w05-rg', vis), gs = ROT.map(function (t, i) { var g = el('span', i ? '' : 'on', box); g.textContent = t; return g; });
    el('span', 'w05-rl', vis).textContent = ROT_Z;
    /* ONE LINE COUNT FOR EVERY GROUP (measured at layout, never while it turns): the cell is as tall as the tallest
       group, so a group that took one line where another took two left a hole above "are having an easier day.". Each
       group's one-line width is read once; if the longest fits the line, nothing is set; if not (a small phone), the cell
       is narrowed to just under the shortest group, so all five break onto two lines, balanced (text-wrap) */
    sub.__fit = function () {
      box.style.maxWidth = '';
      var z = sub.offsetWidth ? rect(sub).width / sub.offsetWidth : 1, ws = [];
      /* nowrap on each group itself: its text-wrap: balance (w05.css) resets the wrap mode it would inherit */
      gs.forEach(function (g) { g.style.whiteSpace = 'nowrap'; var r = document.createRange(); r.selectNodeContents(g); var w = r.getBoundingClientRect().width / (z || 1); g.style.whiteSpace = ''; if (w) ws.push(w); });
      var av = parseFloat(getComputedStyle(sub).maxWidth) || 0, lo = Math.min.apply(Math, ws), hi = Math.max.apply(Math, ws);
      if (ws.length > 1 && av && hi > av && hi < 2 * (lo - 1) * 0.92) box.style.maxWidth = Math.floor(lo - 1) + 'px';
    };
    var vf = document.getElementById('vf'), R = { i: 0, o: null, t: 0, due: 0, left: 5000, seen: true, rm: RM, first: true, live: false }, obs = [];
    function want() {
      return !R.rm && R.seen && !document.hidden && mode === 'landing' && !H5().classList.contains('vf-still') && !document.getElementById('vf-loading') &&
        !(vf && vf.classList.contains('vf-stage') && !vf.classList.contains('vf-in-1'));
    }
    function sync() {
      /* the line is built before the hero is in the page: only a line that was in it and has left takes everything down */
      if (!sub.isConnected) { if (R.live) { clearTimeout(R.t); R.t = 0; obs.forEach(function (o) { o.disconnect(); }); document.removeEventListener('visibilitychange', sync); } return; }
      R.live = true;
      var w = want();
      if (w && !R.t) {
        /* the first start can come as the line begins its 600 ms entrance (index.html vf-in-1): the 5 s count from its end */
        if (R.first) { R.first = false; if (vf && vf.classList.contains('vf-stage')) R.left += 600; }
        R.due = performance.now() + R.left; R.t = setTimeout(tick, R.left);
      } else if (!w && R.t) { clearTimeout(R.t); R.t = 0; R.left = Math.max(0, R.due - performance.now()); }
    }
    function tick() {
      R.t = 0;
      if (R.o) R.o.className = '';
      R.o = gs[R.i]; R.o.className = 'out'; R.i = (R.i + 1) % gs.length; gs[R.i].className = 'on';
      R.left = 5650; /* the crossfade (~650 ms), then 5 s fully visible */
      sync();
    }
    function still(on) { R.rm = on; if (on) { gs.forEach(function (g, i) { g.className = i ? '' : 'on'; }); R.i = 0; R.o = null; R.left = 5000; } sync(); }
    document.addEventListener('visibilitychange', sync);
    var mo = new MutationObserver(sync); obs.push(mo);
    mo.observe(H5(), { attributes: true, attributeFilter: ['class', 'data-w05'] });
    if (vf) mo.observe(vf, { attributes: true, attributeFilter: ['class'] });
    mo.observe(document.body, { childList: true }); /* the Loading frame leaving */
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { R.seen = es[es.length - 1].isIntersecting; sync(); }); io.observe(box); obs.push(io); }
    try { var mq = matchMedia('(prefers-reduced-motion: reduce)'), ch = function () { still(mq.matches); window.dispatchEvent(new Event('resize')); }; /* the cell's height follows (w05.css), so the copy column is placed again */
      if (mq.addEventListener) mq.addEventListener('change', ch); else mq.addListener(ch); } catch (e) {}
    sync();
  }
  /* the headline's widest line at 100px, counting row 2 with each turning role phrase in place */
  /* the headline's leading as ink: [box top to the capitals' top, last baseline to the box foot] (EVEN SPACE) */
  function inkPads(h) {
    var cs = getComputedStyle(h), c = document.createElement('canvas').getContext('2d');
    c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = c.measureText('H'), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent, L = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2, hl = (L - A - D) / 2;
    if (!(A > 0)) return [0, 0];
    return [hl + A - m.actualBoundingBoxAscent, hl + D];
  }
  function hlWidest(h) {
    var keep = h.style.getPropertyValue('--w05-h'), w = 0; h.style.setProperty('--w05-h', '100px');
    var rw = h.querySelector('.w05-rw'), rww = rw ? rw.style.width : ''; if (rw) rw.style.width = '';
    [].forEach.call(h.querySelectorAll('.ln'), function (l) { l.style.whiteSpace = 'nowrap'; l.style.width = 'max-content'; var lw = l.getBoundingClientRect().width; w = Math.max(w, lw);
      if (rw && l.contains(rw)) { var p0 = rw.firstChild.getBoundingClientRect().width; [].forEach.call(rw.querySelectorAll('.w05-rwa'), function (a) { w = Math.max(w, lw - p0 + a.getBoundingClientRect().width); }); } /* row 2 with each phrase in Product's place */
      l.style.whiteSpace = ''; l.style.width = ''; });
    if (rw) rw.style.width = rww;
    h.style.setProperty('--w05-h', keep); return w || 1;
  }
  function layoutHero() {
    var W = window.innerWidth, H = window.innerHeight, P = heroParts, c = camLanding();
    if (!P.h) return;
    /* the phone values below are inline; every other range starts from the shared rules (a rotation or resize) */
    if (P.h.__rwFit) setTimeout(P.h.__rwFit, 0); /* the phrase box, at the new type size */
    if (!phone) { P.h.style.removeProperty('line-height'); if (P.sub) { P.sub.style.lineHeight = ''; P.sub.style.color = ''; } }
    if (!narrow) {
      var su = Math.min(W / 1440, H / 900), sh = su * (W < 1300 ? 0.95 : 1), sb = Math.max(1, su), tv = W >= 1900 && H <= 1100;
      /* the headline frame at 200 (Figma 789:8837): its first line is 113 tall around the 0.957em portrait, so the text of
         every line lands where Figma has it (219 / 313 / 407) */
      /* ultrawide (Figma 792:73, 2560x1440) is its own frame: the headline at 160 with its frame at 368, then the
         supporting line 33 below it, the identity 76 below that, the logos 28 below (all x H/1440) */
      var uk = W >= 2400 ? H / 1440 : 0;
      /* ONE LEFT EDGE (owner, 2026-12-28: "line everything up on the same 2 or 3 edges"): the headline, both logo rows and
         the buttons start where the name in the header starts. Was 88 at 1440, 24 in from the name; the title's size is
         still worked out from the old column (mx0), so it does not grow. */
      var mx0 = Math.round(Math.max(88 * su, W * 0.05, 48)), idn = document.querySelector('#vf .root .hd .idn'), ir = document.createRange(), ix = idn ? (ir.selectNodeContents(idn), ir.getBoundingClientRect().left) : 0, /* the words' own edge: the board is zoomed, and its boxes read unzoomed */
        mx = ix > 20 && ix < W * 0.12 ? Math.round(ix) : mx0, y = Math.round(uk ? 368 * uk : 200 * H / 900);
      /* the size: as before, but never wider than the column the old composition used (its widest line ended at 59% of
         the width), now that line 3 opens with "Designer" (owner, 2026-12-16: "reduce hero size to match if needed") */
      /* 5px under the old size (owner, 2026-12-22: "reduce the size of title text by 5 px"; was 92 x sh, 160 x uk) */
      var fd = Math.min((uk ? 160 * uk : 92 * sh) - 5, 100 * (0.62 * W - Math.max(mx, mx0)) / hlWidest(P.h)); /* 62% since the three fuller rows (was 59%) */
      P.h.style.setProperty('--w05-h', fd.toFixed(1) + 'px'); P.h.style.left = mx + 'px'; P.h.style.top = y + 'px';
      /* the tools marquee above the headline, 28 above it, as wide and as scaled as the clients' row (owner, 2026-12-16) */
      /* EVEN SPACE ABOVE AND BELOW THE HEADLINE (owner, 2026-12-22: "fix vertical spacing between the marquees and the
         title, even it out"): the gaps were set from the headline's box, whose leading sits mostly above the capitals, so
         the space read 49 above and 32 below at 1440. Now the same total, split evenly between the tools' foot and the
         capitals' top, and the last baseline and the clients' row (inkPads). Was: 28 above and 25 below the box. */
      var ip = inkPads(P.h), gA = 28 * sb, gB = uk ? 33 * uk : 25 * sb, ev = (gA + ip[0] + gB + ip[1]) / 2;
      gA = ev - ip[0]; gB = ev - ip[1];
      if (P.tools) { P.tools.style.width = '520px'; P.tools.style.left = mx + 'px'; P.tools.style.transform = 'scale(' + sb + ')'; P.tools.style.transformOrigin = '0 0'; P.tools.style.top = Math.round(y - P.tools.offsetHeight * sb - gA) + 'px'; }
      y += P.h.offsetHeight + gB;
      /* THE MARQUEE UNDER THE HEADLINE (owner, 2026-12-12: "put it below the title above the subtitle"; it closed the
         introduction under the supporting line). Headline, then the marquee at the headline's old gap, then the
         supporting line 28 below it; the headline itself does not move */
      if (P.row) { P.row.style.width = '520px'; P.row.style.left = mx + 'px'; P.row.style.top = y + 'px'; P.row.style.transform = 'scale(' + sb + ')'; P.row.style.transformOrigin = '0 0'; y += P.row.offsetHeight * sb + (uk ? 40 * uk : 28 * sb); }
      var y0 = y; /* the supporting line's top */
      if (P.sub) { if (P.sub.__fit) P.sub.__fit(); P.sub.style.left = mx + 'px'; P.sub.style.top = y + 'px'; P.sub.style.transform = 'scale(' + sb + ')'; P.sub.style.transformOrigin = '0 0'; y += P.sub.offsetHeight * sb + 32 * sb; }
      var kk = c.s / 0.6752, R = c.f[0] + (1352 - 1096.1) * kk, CY = c.f[1] + (647 - 564.8) * kk, safe = tv ? 96 : mx;
      P.cta.style.transform = 'scale(' + sb + ')'; P.cta.style.width = 'auto';
      /* the column, always, since the logos stand under the headline (owner, 2026-12-15: headline, logos, then View
         Projects); the plinth corner is kept only for a Landing without logos */
      if (W - R >= safe && !P.row) {
        /* the CTA stands off the plinth's front-right corner, as in the frames */
        P.cta.style.transformOrigin = '100% 50%';
        P.cta.style.left = 'auto'; P.cta.style.right = Math.round(W - R) + 'px'; P.cta.style.top = Math.round(CY - 26) + 'px';
        if (uk) { P.cta.style.transformOrigin = '100% 0'; P.cta.style.top = Math.round(y0 + ((P.sub ? P.sub.offsetHeight : 0) - P.cta.offsetHeight) * sb / 2) + 'px'; } /* ultrawide: level with the supporting line, now the copy's last element (was level with the logo row (was on the identity row, Figma 1086 / 1087) */
      } else {
        /* narrow landscape (1024 - ~1300): clamping the corner position onto the screen pushed the CTA over the plinth;
           it joins the copy column instead, under the logo group (owner, 2026-12-11: it stood between the identity line
           and the logos, which split the group and, at 1280x800, pushed the marks into the pill; placed below) */
        P.cta.style.transformOrigin = '0 0';
        P.cta.style.right = 'auto'; P.cta.style.left = mx + 'px';
      }
      if (P.cta.style.left !== 'auto') P.cta.style.top = Math.round(y) + 'px'; /* in the column: under the logo group, left of the pill */
      if (P.book) { if (P.cta.style.left !== 'auto') { /* Book a call with me first in the row, View Projects 12 after it, the two one width and height */
          P.book.style.display = ''; P.book.style.transform = P.cta.style.transform; P.book.style.transformOrigin = '0 0'; P.book.style.width = 'auto';
          var bw2 = Math.max(P.book.offsetWidth, P.cta.offsetWidth); P.book.style.width = P.cta.style.width = bw2 + 'px';
          P.book.style.left = mx + 'px'; P.book.style.top = P.cta.style.top; P.cta.style.left = Math.round(mx + (bw2 + 12) * sb) + 'px';
        } else P.book.style.display = 'none'; }
      if (P.pill) { P.pill.style.transform = 'translateX(-50%) scale(' + sb + ')'; P.pill.style.transformOrigin = '50% 100%'; P.pill.style.left = '50%';
        P.pill.style.top = 'auto'; P.pill.style.bottom = Math.round(tv ? 54 : (900 - 817 - 47) * sb) + 'px'; } /* Figma: the 47px pill at 817 of 900 (36 below); it stood 20px higher */
      /* short landscape screens (e.g. 1280x800): when the copy column would run into the pill nav, the whole column
         rises together (never above 120px, clear of the header) instead of the two overlapping */
      var low = P.sub || (P.cta.style.left !== 'auto' ? P.cta : null), col = [P.tools, P.h, P.sub, P.row, P.cta.style.left !== 'auto' || uk ? P.cta : null, P.book && P.book.style.display !== 'none' ? P.book : null];
      if (P.pill && low) {
        var over = rect(low).bottom - (rect(P.pill).top - 20), lift = Math.min(Math.max(over, 0), Math.round(200 * H / 900) - 120);
        /* the downward settle of 2026-12-11 (with the identity block gone, the column dropped up to 56 x scale toward the pill)
           is retired (owner, 2026-12-15: "the title should move upwards ... the subtitle is too low"); the three-line
           rotating subtitle fills that room, and the headline is back on its frame's anchor (200 of 900) */
        if (lift) col.forEach(function (n) { if (n) n.style.top = Math.round(parseFloat(n.style.top) - lift) + 'px'; });
      }
      /* the Listening card in the bottom-right corner, 32 from the right edge and 32 above the pill's resting top (the
         opening holds the pill 10px low), as scaled as the column (owner, Figma playground 1197:2, 2026-12-17) */
      if (P.now) { var nf = P.pill ? H - parseFloat(P.pill.style.bottom) - P.pill.offsetHeight * sb : H;
        P.now.style.width = '400px'; P.now.style.left = Math.round(W - 432 * sb) + 'px'; P.now.style.transform = 'scale(' + sb + ')'; P.now.style.transformOrigin = '0 0';
        P.now.style.top = Math.round(nf - 128 * sb) + 'px'; }
    } else if (phone || narrow) {
      /* AN iPAD IS THE PHONE, LARGER (owner, 2026-12-17: "optimize the landing page for iPad mini, iPad Pro, and all iPad
         products ... It should just basically be an iPad version of the mobile"): every narrow screen 600 and wider (an
         iPad, mini to 13-inch Pro, held upright) takes the phone's composition (tools, headline, clients, the Listening
         card, the block in the middle of the screen, Book a call and View Projects at the foot) in a column 48 in from
         each side, the header's margin (the Listening card at most 560 wide); the header card ends 14 under its Menu (w05.css AN iPAD IS THE PHONE). Held sideways an iPad is
         1024 or wider and keeps the desktop Landing. The tablet layout of 2026-12-01 below is kept, unused. */
      var tab = !phone, FB = tab ? 56 : 34, HT = 104;
      if (tab) { var mbr = document.getElementById('mnb'); HT = Math.round((mbr ? mbr.getBoundingClientRect().bottom : 100) + 14 + 18);
        document.documentElement.style.setProperty('--w05-card', (HT - 18) + 'px'); } /* the header card's foot, 18 above the block's top limit */
      /* the headline and its portrait larger (owner, 2026-12-16: "double the size of the hero text (including the pfp) on
         mobile", then sized by the marquee, below; it was 37 x k, Figma 792:9355); the portrait is .72em, so it follows */
      var k = Math.min(W / 390, 1.15), fs = 74 * k, x = tab ? 48 : Math.round(20 * k); /* an iPad's column from the header's own margin, 48, as a phone's is from its 20 */
      /* Mobile 01 Landing (Figma 792:9355): the headline's three lines 41px apart at 37 (1.108; the shared 1.04 rule is
         !important, so this must be too), the supporting line and the byline in #A3A099, and no Odia line under the
         byline (the header carries the name) */
      P.h.style.setProperty('--w05-h', fs.toFixed(1) + 'px'); P.h.style.setProperty('line-height', '1.108', 'important'); P.h.style.left = x + 'px'; P.h.style.top = Math.round(150 * Math.min(1, H / 844)) + 'px';
      P.h.style.maxWidth = (W - 2 * x) + 'px'; /* the lines wrap inside the column (w05.css) */
      /* ITS SIZE (owner, 2026-12-16: "make it uniform", after two sizes for the signature line were tried and dropped;
         the one-size rule of 2026-12-02 holds): one size for all three lines, the largest at which each stands on one
         line in the column (never above 80 x k), so nothing wraps raggedly. Then the headline moves so the logo marks'
         middle sits at 42% of the screen's height (was half), never under the header (top 104 at least) */
      var cw0 = W - 2 * x;
      var hw = hlWidest(P.h); fs = Math.min(80 * k, 100 * cw0 / hw);
      /* 1.5px LARGER (owner, 2026-12-17: "Increase the header text and the profile picture by 1.5 px ... Make sure ... words
         don't have to ... get onto another row ... just slightly a little bit larger"): the headline (and the portrait,
         .72em) 1.5px over the size that fills the column; the widest line may reach 6 short of the screen's right edge
         (the column ends at x), never further, so each line stays one line */
      var RL = tab ? W - x : W - 16; /* the widest line's right limit: 16 short of a phone's edge; on an iPad the column's own edge */
      fs = 100 * (RL - x) / hw; P.h.style.setProperty('--w05-h', fs.toFixed(1) + 'px'); P.h.style.maxWidth = (W - x) + 'px';
      /* then "as much as you can ... I just don't want it to affect the way that the words are handled with the rows ...
         This is mobile only ... I don't want it touching the edges of the phone": measured as drawn, every role the middle
         line rotates through included, the widest line ends 16 short of the screen's right edge (measured 12, with the
         widest role a few px wider than at measuring) */
      /* every line as drawn; the role line for each role in turn: "Designer" glides right by the role's extra width, and
         stands down for Illustrator and Musician (measured with a Product showing, "an Interaction Designer" ran 30px
         past and wrapped onto a second row, over the clients row; owner's screenshot, 2026-12-17) */
      var hr = 0, rwl = P.h.querySelector('.w05-rw'); [].forEach.call(P.h.querySelectorAll('.ln'), function (l) {
        if (rwl && l.contains(rwl)) { var rr = rwl.getBoundingClientRect(), p0w = rwl.firstChild.getBoundingClientRect().width, dzl = rwl.nextElementSibling, dzr = dzl ? dzl.getBoundingClientRect() : null, gap = dzr ? dzr.left - rr.right : 0, dzw = dzr ? dzr.width : 0;
          hr = Math.max(hr, rr.left + p0w + gap + dzw);
          [].forEach.call(rwl.querySelectorAll('.w05-rwa'), function (al, i) { var aw = al.getBoundingClientRect().width, solo = P.h.__rw && P.h.__rw[i] && P.h.__rw[i][3]; hr = Math.max(hr, rr.left + aw + (solo ? 0 : gap + dzw)); });
          return; }
        var rg = document.createRange(); rg.selectNodeContents(l); [].forEach.call(rg.getClientRects(), function (q) { if (q.width) hr = Math.max(hr, q.right); }); });
      if (hr > x) { fs = fs * (RL - x) / (hr - x); P.h.style.setProperty('--w05-h', fs.toFixed(1) + 'px'); }
      var mk = P.row && P.row.querySelector('.w05-lgv'), mc = P.row ? (mk ? mk.offsetTop + mk.offsetHeight / 2 : P.row.offsetHeight / 2) + 20 : 0; /* the marks' middle, not the label's */
      if (P.tools) { P.tools.style.width = cw0 + 'px'; P.tools.style.left = x + 'px'; P.tools.style.transform = ''; }
      var ip = inkPads(P.h), ev = (18 + ip[0] + 20 + ip[1]) / 2; /* the same even split as the desktop's (EVEN SPACE) */
      var th = P.tools ? P.tools.offsetHeight + (ev - ip[0]) : 0; /* the tools marquee above the headline (was 18 above its box) */
      P.h.style.top = Math.round(Math.max(HT + th, H * 0.42 - mc - P.h.offsetHeight)) + 'px';
      if (P.tools) P.tools.style.top = (P.h.offsetTop - th) + 'px'; /* the marks at 42% of the height (owner, 2026-12-16: "a bit higher"; they sat at the middle) */
      var yy = P.h.offsetTop + P.h.offsetHeight + (P.row ? ev - ip[1] : 20); /* was 20 below the box */
      if (P.row) { P.row.style.width = (W - 2 * x) + 'px'; P.row.style.left = x + 'px'; P.row.style.top = yy + 'px'; P.row.style.transform = ''; yy += P.row.offsetHeight + 20; } /* the marquee under the headline, the column's width (owner, 2026-12-12) */
      if (P.sub) { P.sub.style.left = x + 'px'; P.sub.style.top = yy + 'px'; P.sub.style.fontSize = '15px'; P.sub.style.lineHeight = '23px'; P.sub.style.color = '#A3A099'; P.sub.style.maxWidth = (W - 2 * x) + 'px'; /* the column's width, as the marquee (was min(300k, the column) for the earlier sentence; the rotating line needs the room for its groups on one line) */ if (P.sub.__fit) P.sub.__fit(); P.sub.style.transform = ''; yy += P.sub.offsetHeight + 12; }
      /* View Projects back at the foot of the screen, full column width, 34 above the bottom edge (owner, 2026-12-16: "put the
         view projects cta at the bottom of the screen ... where it was. The CTA should go back to its old configuration";
         it stood under the logos from 2026-12-15). innerHeight, so it follows the device and its toolbars */
      var cw = W - 2 * x; P.cta.style.left = x + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = cw + 'px'; P.cta.style.top = Math.round(H - FB - 52) + 'px'; P.cta.style.transform = '';
      if (P.book) { var bw = Math.round((cw - 10) * 0.4); P.cta.style.width = (cw - 10 - bw) + 'px'; /* Book a call beside it, 10 apart: View Projects 60%, Book a call 40% */
        P.book.style.left = x + 'px'; P.cta.style.left = (x + bw + 10) + 'px'; P.book.style.top = P.cta.style.top; P.book.style.width = bw + 'px'; } /* Book a call on the left (owner: "Book a call should be to the left") */
      /* the light band in the open city: from 24 below the logos to 24 above View Projects (w05.css THE CITY BRIGHTER) */
      /* the Listening card in the middle of the room between the copy (marquee, supporting line) and View Projects, the
         column's width (owner, 2026-12-17); where that room is shorter than the card and 16 above and below, it is not shown */
      if (P.now) { var nt = (P.sub || P.row) ? (P.sub || P.row).offsetTop + (P.sub || P.row).offsetHeight : 0, nb = H - FB - 52, nh = 84;
        P.now.style.width = (tab ? Math.min(cw, 560) : cw) + 'px'; P.now.style.left = x + 'px'; P.now.style.transform = '';
        P.now.style.top = Math.round(nt + 32) + 'px'; P.now.classList.toggle('w05-nofit', nb - nt < nh + 48); } /* 32 under the logo row (owner, Figma playground 1197:2, 2026-12-17; it sat midway to View Projects) */
      /* THE BLOCK IN THE MIDDLE (owner, 2026-12-17: "center all of this content on mobile ... just to move it downwards a
         little bit more. Don't change the x-axis, just change the y-axis ... It should be the middle of the y-axis. This
         includes the Spotify card"): the tools row, the headline, the clients row and the Listening card move down
         together so the block's middle is the screen's middle (it stood with the logo marks at 42%), never under the
         header (top 104) and never within 16 of View Projects. The card's own placement (32 under the logos) is kept. */
      var bl = [P.tools, P.h, P.row, P.sub, P.now].filter(function (n) { return n && n.offsetHeight && !(n === P.now && n.classList.contains('w05-nofit')); });
      if (bl.length) { var bt = Math.min.apply(null, bl.map(function (n) { return n.offsetTop; })), bb = Math.max.apply(null, bl.map(function (n) { return n.offsetTop + n.offsetHeight; }));
        var sh = Math.min(Math.round((H - (bb - bt)) / 2) - bt, H - FB - 52 - 16 - bb); sh = Math.max(sh, HT - bt, 0);
        if (sh) [P.tools, P.h, P.row, P.sub, P.now].forEach(function (n) { if (n) n.style.top = Math.round(parseFloat(n.style.top || n.offsetTop) + sh) + 'px'; }); }
      var lift = document.querySelector('.w05-lift'); if (lift && P.row) { var lt = P.row.offsetTop + P.row.offsetHeight + 24; lift.style.top = lt + 'px'; lift.style.height = Math.max(0, H - 34 - 52 - 24 - lt) + 'px'; }
    } else {
      var kt = W / 820, x2 = Math.round(48 * kt), f2 = Math.min(74 * Math.min(kt, 1.2), 100 * (W - 2 * x2) / hlWidest(P.h)); /* never wider than the column (hlWidest) */
      /* iPad portrait 01 Landing (Figma 792:65881, 820x1180): the headline's text from 173 (frame 158), the supporting line 42 below
         it, the identity 28 below that, the CTA 34 below the Odia name (measured 2026-12-01; it stood 25-40px high) */
      P.h.style.setProperty('--w05-h', f2.toFixed(1) + 'px'); P.h.style.left = x2 + 'px'; P.h.style.top = Math.round(158 * H / 1180) + 'px'; /* the frame at 158: its first line holds the portrait */
      /* the tools marquee 24 above the headline; the headline steps down if it would meet the header (owner, 2026-12-16) */
      if (P.tools) { P.tools.style.width = Math.min(520, W - 2 * x2) + 'px'; P.tools.style.left = x2 + 'px'; P.tools.style.transform = '';
        var th2 = P.tools.offsetHeight + 24; P.h.style.top = Math.max(P.h.offsetTop, 128 + th2) + 'px'; P.tools.style.top = (P.h.offsetTop - th2) + 'px'; }
      var y2 = P.h.offsetTop + P.h.offsetHeight + 28;
      if (P.row) { P.row.style.width = Math.min(520, W - 2 * x2) + 'px'; P.row.style.left = x2 + 'px'; P.row.style.top = y2 + 'px'; P.row.style.transform = ''; y2 += P.row.offsetHeight + 28; } /* the marquee under the headline (owner, 2026-12-12) */
      if (P.sub) { if (P.sub.__fit) P.sub.__fit(); P.sub.style.left = x2 + 'px'; P.sub.style.top = y2 + 'px'; P.sub.style.transform = ''; y2 += P.sub.offsetHeight + 34; }
      P.cta.style.left = x2 + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = 'auto'; P.cta.style.top = y2 + 'px'; P.cta.style.transform = '';
      if (P.now) { P.now.style.width = Math.min(440, W - 2 * x2) + 'px'; P.now.style.left = x2 + 'px'; P.now.style.transform = ''; P.now.style.top = (y2 + P.cta.offsetHeight + 24) + 'px'; } /* the Listening card under View Projects */
    }
  }

  /* THE OPENING (owner, 2026-12-15: "keep the current loading animation ... and then after this this sequence starts";
     Figma "Landing · Invitation direction", prototype A). Once the Loading lifts, over the city: the supporting sentence
     alone, centred (fades in 0.4 s, holds 2 s, fades out), then "I'm [portrait] Rocky," (0.5 s), then the rest of the
     headline together with the logos, View Projects, the header and the navigation (0.6 s); about 3.8 s in all. Opacity
     and an 10px rise only, classes on <html> (w05.css THE OPENING), nothing laid out again. Only after the Loading, on
     the Landing: deep links, reduced motion, the site's pause and a skipped Loading show the Landing at once, and any
     key, click, wheel or touch during it finishes it at once (so Tab never lands on something not yet shown). */
  /* THE CENTRED LINE (the opening's first step, now the Map's arrival; owner, 2026-12-16: "move the loading subtitle
     sequence ... when someone clicks view projects ... show a dim city really quick and then play the subtitle sequence
     ... in the center of the city ... once that's finished ... show everything"). Builds the line over the page and
     schedules its steps on at(); returns it, with its length in .__d (the line shown by w05-op1 on <html>) */
  function opLine(at, H, K) {
    K = K || 1; var at1 = at; at = function (ms, f) { at1(ms * K, f); }; /* K: its pace (mapIntro) */
    var line = el('p', 'w05-opl', document.body); line.setAttribute('aria-hidden', 'true');
    var i = openTxt.indexOf(ROT[0]);
    var ph = null;
    if (i > -1) { line.appendChild(document.createTextNode(openTxt.slice(0, i))); ph = el('span', '', line); ph.textContent = ROT[0]; (function (rest) { /* "easier day" in blue-green (owner, 2026-12-17: "make \"easier day\" blue green") */
      var j = rest.indexOf('easier day'); if (j < 0) { line.appendChild(document.createTextNode(rest)); return; }
      line.appendChild(document.createTextNode(rest.slice(0, j))); var ez = el('em', 'w05-ez', line); ez.textContent = 'easier day';
      line.appendChild(document.createTextNode(rest.slice(j + 10))); })(openTxt.slice(i + ROT[0].length)); }
    else line.textContent = openTxt;
    at(50, function () { H.classList.add('w05-op1'); });
    /* THE PHRASE TURNS (owner, 2026-12-16: the rotating phrase, "enough time for true legibility, show all the
       phrases"; then "only one cycle, no need for repeats"): the first three groups only, which name every role
       once (the fourth and fifth repeat them). The first 3.5s while the whole sentence is read, the next two 2.8s
       each ("more time on that intro", 2026-12-16; it was 2.6s and 1.7s), a 200ms cross-fade between them; the line
       holds about 9.5s once in (was 1.6s with the first group only, 9.6s with all five, then 6.2s). Any key, click, scroll or touch still ends the opening at once (end()) */
    if (ph) ROT.slice(1, 3).forEach(function (txt, k) {
      /* about 10% quicker (owner, 2026-12-16: "speed up the intro subtitle slightly", then "not too much, should still
         have enough time to read"; 15% was tried first): first group 3.5s -> 3.15s, the next two 2.8s -> 2.5s, the
         closing sentence after a 1.6s beat, held 3.4s; every step about x0.9 */
      at(3650 + k * 2700, function () { ph.classList.add('out'); });
      at(3850 + k * 2700, function () { ph.textContent = txt; ph.classList.remove('out'); });
    });
    /* THE LINE COMES BACK TO ME (owner, 2026-12-16: "for the opening subtitle, add another sentence with appropriate
       pause, connecting it back to me"): after the last group has been read (a 1.75s beat), the sentence below
       fades in on its own line, in the line's own colour, and the two hold together 3.7s before the opening goes on.
       Laid out from the start, transparent, so the centred line never moves when it arrives. True of the work (the
       projects behind View Projects), claiming no more. The opening is 2.65s longer (line out 9.95s -> 12.6s). */
    var me = el('span', 'w05-opme', line); me.textContent = 'I helped make some of them easier.'; /* owner's pick, 2026-12-16 (was "I\u2019m the designer behind a few of those days.") */
    at(ph ? 8100 : 2900, function () { me.classList.add('in'); });
    /* A LOADING INDICATOR THAT GLOWS (owner, 2026-12-16: "introduce a loading indicator below the opening text and
       make it glow"): a short line under the sentence fills, left to right, over the time the opening line holds,
       so the wait reads as progress; the fill is the hero's orange with a soft glow. One transform transition
       (scaleX), started once; it leaves with the line. Laid out from the start, so nothing moves. */
    var bar = el('span', 'w05-opbar', line), fill = el('i', '', bar), hold = (ph ? 11500 : 6300) - 50;
    fill.style.transitionDuration = hold * K + 'ms';
    at(50, function () { fill.classList.add('go'); });
    at(ph ? 11500 : 6300, function () { H.classList.remove('w05-op1'); });
    line.__d = (ph ? 12000 : 6800) * K;
    return line;
  }

  function opening(short) { /* short: the headline steps alone, no centred line (a landing that is not a tab's first visit) */
    var H = H5(), vf = document.getElementById('vf'), t = [], line = null, over = false, EV = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
    H.classList.add('w05-op', 'w05-op0'); /* hidden at once (w05-op0: no transition), never faded out from the finished page */
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.remove('w05-op0'); }); });
    function end() {
      if (over) return; over = true; t.forEach(clearTimeout);
      EV.forEach(function (e) { removeEventListener(e, end, true); });
      H.classList.remove('w05-op', 'w05-op0', 'w05-op3', 'w05-op4');
      if (!H.hasAttribute('data-w05-mi')) H.classList.remove('w05-op1'); /* the Map's arrival may be showing the line now (mapIntro) */
      if (line) setTimeout(function () { if (line) line.remove(); }, 450);
    }
    var ld = !!document.getElementById('vf-loading'); window.VF_OPEN = 0;
    function start() {
      if (!vf || (ld && !vf.classList.contains('vf-stage')) || RM || H.classList.contains('vf-still') || mode !== 'landing') return end(); /* the Loading was skipped, or no motion */
      EV.forEach(function (e) { addEventListener(e, end, true); });
      var at = function (ms, f) { t.push(setTimeout(f, ms)); }, d = 0;
      if (openTxt && !short) { line = opLine(at, H); d = line.__d; }
      /* "I'm [portrait] Rocky," alone, then everything else (owner, 2026-12-16: "sequence it out. I'm Rocky first (with
         pfp), then the rest of the content"): the first line fades in (.5s) and stands alone 1.1s before the rest comes
         (it was 0.5s after, too soon to read as a step) */
      if (short) d = 150; /* after the parts are out of sight (w05-op0, two frames) */
      at(d, function () { H.classList.add('w05-op3'); });
      at(d + 2000, function () { H.classList.add('w05-op4'); }); /* once "I'm Rocky" has come into focus (2s, w05.css) */
      at(d + 3600, end); /* after the last parts have come into focus (1.5s blur, w05.css BLUR INTO FOCUS; was +2300 for a .6s fade) */
    }
    if (!ld) { requestAnimationFrame(start); return; } /* the Loading is off (app.js LOADER): from the first frame */
    var mo = new MutationObserver(function () { if (!document.getElementById('vf-loading')) { mo.disconnect(); start(); } });
    mo.observe(document.body, { childList: true });
  }

  /* ---------------------------------------------------------------- Projects mode additions */
  var ptitle = null;
  function buildProjects() {
    if (isD) {
      /* the page title and the Orbit | Grid switch (handoff M-15: a radiogroup, ← / → between the options, switching views
         in place); placed by w05.css (Figma 03: 72 / 82) */
      ptitle = el('div', 'w05-ptitle');
      ptitle.innerHTML = '<h2>Projects</h2>' + SEG;
      /* reading order: the title and its Orbit | Grid switch right after the header (it was the 21st Tab stop, though
         second on screen); the stage (artwork, pager) after the index and the project's panel, so Tab reads header ->
         title -> filter -> projects -> the project's link -> previous / next. All are absolutely placed: no visual change. */
      var hdr0 = root.querySelector('header.hd'); root.insertBefore(ptitle, hdr0 ? hdr0.nextSibling : root.firstChild); segWire(ptitle.querySelector('.w05-seg'));
      /* the index and panel move in front of the stage, not the stage behind them: taking the stage out and back in
         changed what app.js vf2Fit first measured, and its fit then held a smaller zoom at 1366x768, 1920x1080 and
         1440-tall screens (0.70 -> 0.68 at 1920; review 2026-12-01) */
      var mn = root.querySelector(':scope > main'), stg = mn && mn.querySelector(':scope > .stage'), pns0 = mn && mn.querySelector(':scope > .pns'), lc0 = mn && mn.querySelector(':scope > .lc');
      if (stg && pns0 && lc0) { mn.insertBefore(lc0, stg); mn.insertBefore(pns0, stg); }
      filterPrune(); ctaLabels(); buildRail(); buildGrid(); buildMap();
      /* ORBIT HEADER (handoff A · Desktop 03 Orbit): the five links centred, Projects current; at the right, Book a call
         (the site's own booking link, as on About) beside the pause and theme controls, which app.js puts in the nav
         after this runs, so they are moved into the right-hand group a tick later. Résumé ↗ is in the frame but has no
         target anywhere on the site (disabled on About too), so it is not added. */
      var hd = root.querySelector('header.hd'), hn = hd && hd.querySelector('nav');
      if (hd && hn && !hd.querySelector('.w05-hr')) {
        var hr = el('div', 'w05-hr', hd), bk = el('a', 'w05-book', hr);
        bk.href = 'https://calendly.com/rockysahooart/30min'; bk.target = '_blank'; bk.rel = 'noopener'; bk.textContent = 'Book a call';
        setTimeout(function () { [].forEach.call(hn.querySelectorAll('.vf-ctl'), function (b) { hr.appendChild(b); });
          var tg = hr.querySelector('.vf-tg'), mo = hr.querySelector('.vf-motion'); if (tg) { hr.insertBefore(tg, bk); if (mo) hr.insertBefore(mo, tg); } /* the theme toggle sits left of Book a call (CSS order -1): the same in Tab order */
          /* after the board's Projects links are rewritten to /projects (below): mark the current one */
          [].forEach.call(hn.querySelectorAll('a'), function (a) { if (/^\/projects\/?$/.test(a.getAttribute('href') || '')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }, 0); /* one current page (Start here also claimed it) */
      }
      /* "← Introduction" with the portrait, bottom right (handoff A · Desktop 03 Orbit): the visible way back to the
         Landing; the same reverse journey as Back */
      var face = root.querySelector('img.vf-me'), intro = el('a', 'w05-intro', document.body); intro.href = '/';
      intro.innerHTML = '<span aria-hidden="true">←</span> Introduction' + (face ? '<img src="' + face.getAttribute('src') + '" alt="" width="40" height="40" decoding="async">' : '');
      intro.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('landing'); });
    }
    [].forEach.call(root.querySelectorAll('a[href]'), function (a) { var h = a.getAttribute('href'); if (/^(\.\/)?#\/projects$|^\.\/#projects$|^#projects$/.test(h) && !a.closest('.w05-seg')) projectsLink(a); });
  }
  /* ---------------------------------------------------------------- Orbit | Grid (owner, 2026-12-01: frames 03 and 05) */
  var view = 'orbit', grid = null, rail = null;
  /* MAP | SCENES | GRID (owner, 2026-12-16: "map view opened first"): Map leads on desktop from 1440 x 760, up to 2.05 : 1 (mapOK), where
     the nine cards stand on the city at a readable size; narrower desktops keep Scenes | Grid and open on the Grid */
  var SEG = '<span class="w05-seg" role="radiogroup" aria-label="View"><button type="button" role="radio" data-v="map" aria-checked="false" tabindex="-1">Map view</button><button type="button" role="radio" data-v="orbit" aria-checked="true">Orbit</button><button type="button" role="radio" data-v="grid" aria-checked="false" tabindex="-1">List view</button></span>';
  function segWire(s) {
    if (!s) return;
    s.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) setView(b.dataset.v, true); });
    s.addEventListener('keydown', function (e) {
      if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      var vs = [].filter.call(s.querySelectorAll('button[data-v]'), function (b) { return b.offsetParent !== null; }).map(function (b) { return b.dataset.v; });
      var i = vs.indexOf(curView()), d = /Left|Up/.test(e.key) ? -1 : 1; setView(vs[(i + d + vs.length) % vs.length], true);
    });
  }
  function segSync() {
    [].forEach.call(document.querySelectorAll('.w05-ptitle .w05-seg button, .w05-grid .w05-seg button, .w05-map .w05-seg button'), function (b) {
      var on = b.dataset.v === curView(); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
  }
  /* the CTA is named for its destination, as the board's own list names it (View case study / View project / View
     experience; handoff M-07); the Orbit panel said "View project" for all */
  function cap(t) { t = t.replace(/\s*→\s*$/, '').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
  /* AN EMPTY FILTER IS NOT OFFERED (design review 2026-12-01: "AI-generated work" names only a project the index does
     not list, so choosing it showed 00 / 00 and an empty plinth). Each industry is tried once through the board's own
     select (its go(): instant, no motion), the ones that leave no listed project are removed from the select and the
     chips, and the board is put back on all projects and the project it had selected. */
  function filterPrune() {
    var se = root.querySelector('.lc .r4sel'); if (!se || se.__w05p) return; se.__w05p = 1;
    var shown = function () { return [].filter.call(root.querySelectorAll('.lc .idx > li'), function (l) { return !l.hidden; }).length; };
    var o0 = orbitIdx(), was = o0.i >= 0 && o0.li[o0.i] ? o0.li[o0.i].dataset.n : null, cur = se.value, empty = [];
    var pick = function (v) { se.value = v; se.dispatchEvent(new Event('change')); };
    [].forEach.call(se.options, function (o) { if (+o.value) { pick(o.value); if (!shown()) empty.push(o.value); } });
    pick(cur);
    empty.forEach(function (v) { var o = se.querySelector('option[value="' + v + '"]'); if (o) o.remove(); var c = root.querySelector('.lc .chips .chip[data-i="' + v + '"]'); if (c) c.remove(); });
    var o1 = orbitIdx(); if (was && o1.li[o1.i] && o1.li[o1.i].dataset.n !== was) { var b = root.querySelector('.lc .idx > li[data-n="' + was + '"] .ix'); if (b) b.click(); }
  }
  function ctaLabels() {
    [].forEach.call(root.querySelectorAll('.pns .pn[data-n]'), function (p) {
      var r = root.querySelector('#work a.row[data-n="' + p.dataset.n + '"] .cta'), pc = p.querySelector('a.pc'), t = r && cap(r.textContent);
      if (pc && /^(\.\/)?#\//.test(pc.getAttribute('href') || '')) t = 'View case study'; /* app.js's rule for on-site case studies (Craigslist said "View project") */
      if (t && /^(View|Download) /.test(t) && pc && pc.firstChild && pc.firstChild.nodeType === 3) pc.firstChild.nodeValue = t;
    });
  }
  /* the projects in the index's order (the eight that are listed) and which one the Orbit shows */
  function orbitIdx() {
    var li = [].filter.call(root.querySelectorAll('.lc .idx > li'), function (l) { return !l.hidden; }), i = -1;
    li.forEach(function (l, k) { if (l.querySelector('.ix[aria-current]')) i = k; });
    return { i: i, n: li.length, li: li };
  }
  /* one step through the projects, by the index's own button (the board's selection path) */
  function orbitStep(d) {
    var o = orbitIdx(), j = o.i + d; if (o.i < 0 || j < 0 || j >= o.n) return false;
    var b = o.li[j].querySelector('.ix'); if (b) b.click(); return true;
  }
  function buildRail() {
    var o = orbitIdx(); if (!o.n) return;
    rail = el('div', 'w05-rail', root); rail.setAttribute('aria-hidden', 'true');
    o.li.forEach(function (l, k) { var b = el('button', '', rail); b.type = 'button'; b.tabIndex = -1; b.style.top = 'calc(' + (40 * k) + ' * var(--F))';
      b.addEventListener('click', function () { var x = orbitIdx().li[k]; if (x && x.querySelector('.ix')) x.querySelector('.ix').click(); }); });
    el('i', '', rail); var s = el('span', '', rail); s.textContent = 'scroll';
    var sync = function () { var i = orbitIdx().i; rail.querySelector('i').style.top = 'calc(' + (40 * Math.max(0, i)) + ' * var(--F))'; };
    sync();
    try { new MutationObserver(sync).observe(root.querySelector('.lc .idx'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] }); } catch (e) {}
  }
  /* THE GRID (Figma 05): every listed project as one card, built from what the page already says - the title of its
     Orbit panel, the impact line, CTA label and link of its row in the board's list, the capture its Orbit neighbour
     shows - in the list's order. Filters (handoff: production's own categories, single choice, all options shown with
     counts; a filtered-out card is removed, never dimmed) read each row's own caption. */
  var CATS = [['Healthcare', /healthcare/i], ['Marketplaces', /marketplace/i], ['Finance', /finance/i], ['Explainers', /explainer/i]];
  function buildGrid() {
    var rows = [].filter.call(root.querySelectorAll('#work a.row[data-n]'), function (r) { return !r.hidden; });
    if (!rows.length) return;
    /* TexCivic first, as in the Scenes (owner, 2026-12-16: "Yes, Grid too"); the list and the phone keep the
       consumer-first order (ninth()) */
    rows = rows.filter(function (r) { return r.getAttribute('data-n') === '11'; }).concat(rows.filter(function (r) { return r.getAttribute('data-n') !== '11'; }));
    grid = el('section', 'w05-grid', document.body); grid.setAttribute('aria-labelledby', 'w05-gh'); grid.setAttribute('inert', '');
    var gin = el('div', 'w05-gin', grid), hd = el('div', 'w05-ghd', gin);
    var h = el('h2', '', hd); h.id = 'w05-gh'; h.textContent = 'All projects';
    hd.insertAdjacentHTML('beforeend', SEG); segWire(hd.querySelector('.w05-seg'));
    var chips = el('div', 'w05-chips', gin); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Filter by industry');
    var live = el('p', 'w05-gsr', gin); live.setAttribute('aria-live', 'polite');
    var ul = el('ul', 'w05-cards', gin); ul.setAttribute('role', 'list');
    var cards = rows.map(function (r) {
      var n = r.dataset.n, pt = root.querySelector('.pns .pn[data-n="' + n + '"] .pt'), f = r.querySelector('.f'), c = r.querySelector('.cta');
      var cap0 = r.querySelector(':scope > span > span.c.g'), tag = cap0 ? cap0.textContent : '';
      var im = root.querySelector('.stage .orbs .orb[data-n="' + n + '"] img') || root.querySelector('.stage .art[data-n="' + n + '"] img');
      var a3 = root.querySelector('.stage .art.pcv3-art[data-n="' + n + '"], .stage .art[data-card][data-n="' + n + '"]'); if (a3) im = { getAttribute: function () { return a3.getAttribute('data-card') || 'assets/vf/pcv3/card-' + n + '.jpg'; } }; /* PCV v3: the same scene as the Orbit (app.js scene3); since the wheel (2026-12-08) every card is its Set 3 frame (data-card) while the Orbit shows the live PCVs */
      var li = el('li', '', ul), a = el('a', 'w05-card', li);
      a.href = r.getAttribute('href'); ['target', 'rel', 'download'].forEach(function (k) { if (r.hasAttribute(k)) a.setAttribute(k, r.getAttribute(k)); });
      var v = el('span', 'w05-cv', a);
      if (im) { var i = el('img', '', v); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = im.getAttribute('src'); }
      var t = el('span', 'w05-ct', a); t.innerHTML = pt ? pt.innerHTML : r.querySelector('.t').innerHTML;
      if (f) { var s = el('span', 'w05-cs', a); s.textContent = f.textContent.trim(); }
      var cc = el('span', 'w05-cc', a); cc.innerHTML = (/^(\.\/)?#\//.test(a.getAttribute('href') || '') ? 'View case study' : (c ? cap(c.textContent) : 'View project')) + ' <span aria-hidden="true">→</span>';
      a.addEventListener('click', function () { try { sessionStorage.setItem('w05-view', 'grid'); sessionStorage.setItem('w05-gy', String(grid.scrollTop)); sessionStorage.setItem('w05-gret', '1'); } catch (x) {} });
      return { n: n, li: li, tag: tag };
    });
    var opts = [['All', null]].concat(CATS.filter(function (c) { return cards.some(function (k) { return c[1].test(k.tag); }); }));
    opts.forEach(function (o, k) {
      var b = el('button', '', chips), cnt = cards.filter(function (x) { return !o[1] || o[1].test(x.tag); }).length;
      b.type = 'button'; b.setAttribute('aria-pressed', k ? 'false' : 'true'); b.innerHTML = o[0] + ' <span>' + cnt + '</span>';
      b.addEventListener('click', function () {
        [].forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cards.forEach(function (x) { x.li.hidden = !!o[1] && !o[1].test(x.tag); });
        live.textContent = o[1] ? cnt + ' of ' + cards.length + ' projects · ' + o[0] : 'All ' + cards.length + ' projects';
      });
    });
    grid.__cards = cards;
    /* the persistent nav steps aside while the grid scrolls down and returns on the way up (handoff 806:195255) */
    var gy = 0; grid.addEventListener('scroll', function () { var y = grid.scrollTop; H5().classList.toggle('w05-navoff', y > 48 && y > gy); gy = y; }, { passive: true });
  }
  /* ---------------------------------------------------------------- THE MAP (owner, 2026-12-16; Figma 1188:2, 1194:2)
     "a map view where you create like the entire world zoomed out ... it shows a hospital, it shows the places where
     like the users that I impacted were": the Landing's city pulled back (world-map.svg: the same generator and seeds,
     tools/w05_build.py --map) with the nine places each project changed drawn into it (tools/w05/landmarks.py), and the
     Grid's own cards, unchanged (visual, title, description, CTA), standing beside their places on a connector. At
     rest the cards are the grid card at .55 and the places a step brighter than the city; hover or focus brings a card to
     full size and dims the city through its own opacity, its place cut out (places/<key>.svg) at full strength over it.
     Nothing is filtered, blurred or washed (city-brightness-no-wash); the cards' visuals are never dimmed. Previous /
     Next and Tab walk the projects in the Grid's order; a card goes straight to its case study. Desktop from 1440 x 760
     and up to 2.05 : 1 (mapOK); otherwise, and on phones, the Grid as before. */
  var map = null, mapOn = false, mapItems = [], mapI = -1;
  /* the camera: world px to the 1440 x 900 design stage (k .56, the world's left 360 px and a 60 px sky band outside) */
  var MAPCAM = { k: 0.56, x0: 360, y0: -60 };
  /* each card's place and its resting top-left on the stage (design px), by the board's project number */
  /* two cards inside the city, off its centre (owner, 2026-12-16: "the middle area ... looks like one swath of just dark
     city ... move one or two cards to the inner swath"; the lighting unchanged): SBL below its bank, Craigslist up into
     the left of centre (were 712 / 86 and 330 / 656, on the edges with the rest); the Cryptograph card closer to its
     garage, a short connector (owner: "no reason why the connector should be that long"; was 24 / 650); Carry nearer its clinic,
     clear of the music teacher's house below it and the office tower to its right (owner, 2026-12-16; was 24 / 150), then 10px lower, clear of the title at 1440 x 760, where the title does not scale
     with the stage (was 160 / 140) */
  /* the polish pass (owner, 2026-12-17, "a design cleanup"): the same places and sides, on shared lines and margins. The
     cards stand 22 px from both sides (the Capitol's east end, at 1243, sets the right column at 1250; the left mirrors
     it), on five tops: 84 (the title's own), 140, 396, 444, 641; each connector runs straight out from its place where it
     can (audit, carry, music, Capitol and specimen across, OptiFlow, SBL and Craigslist up or down). The cards grew with
     their type (map card sizes in w05.css), so the left side is now carry above music above Cryptograph, 16 px apart
     (were tex 1248 / 300, carry 160 / 150, sbl 800 / 432, opti 944 / 86, cl 440 / 470, crypto 84 / 650, spec 1248 / 590,
     music 16 / 436, audit 480 / 88) */
  var MAPCARD = { '11': ['tex', 1250, 396], '02': ['carry', 160, 140], '08': ['sbl', 760, 444], '04': ['opti', 960, 84], '01': ['cl', 440, 444],
    '03': ['crypto', 22, 641], '05': ['spec', 1250, 641], '10': ['music', 22, 396], '06': ['audit', 480, 84] };
  var MAP_REST = 0.55;
  function curView() { return view === 'grid' && mapOn ? 'map' : view; }
  /* and no wider than 2.05 : 1: the city spans design x -202 to 1734, so a 21:9 screen (2560 x 1080) could only be
     covered by scaling the stage past its height, which took the cards off screen; there, the Grid */
  function mapOK() { return !!(map && M && M.map && isD && innerWidth >= 1440 && innerHeight >= 760 && innerWidth <= innerHeight * 2.05); }
  function buildMap() {
    if (!grid || !M || !M.map || !grid.__cards) return;
    var q = ver ? '?v=' + ver : '', k = MAPCAM.k, P = M.map.places;
    map = el('section', 'w05-map', document.body); map.setAttribute('aria-labelledby', 'w05-mh'); map.setAttribute('inert', '');
    var stage = el('div', 'w05-mstage', map);
    var city = el('img', 'w05-mcity', stage); city.alt = ''; city.decoding = 'async';
    /* SPEED (owner, 2026-12-17: "speed it up"): the Map's city (0.8 MB sent, 4.2 MB to decode) no longer loads with the
       Landing. Opened on the Landing it waits until the page has loaded and gone quiet (2s after load), or until the
       visitor reaches for View Projects or leaves the Landing, whichever is first, so it is in hand before the camera
       pulls back to it. Opened on Projects (a deep link, a reload) it loads at once, as before. */
    var citySrc = BASE + 'world-map.svg' + q, cityOn = function () { if (!city.getAttribute('src')) city.src = citySrc; };
    var cityGo = function () { var m = H5().getAttribute('data-w05'); return m === 'travel' || m === 'projects'; };
    if (/\/projects\/?$/.test(location.pathname) || cityGo()) cityOn();
    else {
      var cityIdle = function () { setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(cityOn, { timeout: 2000 }); }, 2000); };
      if (document.readyState === 'complete') cityIdle(); else window.addEventListener('load', cityIdle);
      ['pointerover', 'focusin', 'touchstart'].forEach(function (t) { document.addEventListener(t, function (e) {
        if (e.target && e.target.closest && e.target.closest('.w05-cta, a[href$="projects"], a[href*="projects?"]')) cityOn(); }, { passive: true, capture: true }); });
      if (window.MutationObserver) { var cmo = new MutationObserver(function () { if (cityGo()) { cityOn(); cmo.disconnect(); } });
        cmo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-w05'] }); }
    }
    city.style.cssText = 'left:' + (-MAPCAM.x0 * k) + 'px;top:' + (-MAPCAM.y0 * k) + 'px;width:' + (M.W * k) + 'px;height:' + (M.H * k) + 'px';
    var links = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); links.setAttribute('class', 'w05-mlinks'); links.setAttribute('aria-hidden', 'true');
    links.setAttribute('viewBox', '0 0 1440 900'); links.setAttribute('width', '1440'); links.setAttribute('height', '900');
    var hd = el('div', 'w05-mhd'), h = el('h2', '', hd); map.insertBefore(hd, stage); /* the title and switch first in Tab order */ h.id = 'w05-mh'; h.textContent = 'All projects';
    hd.insertAdjacentHTML('beforeend', SEG); segWire(hd.querySelector('.w05-seg'));
    var ul = el('ul', 'w05-mcards', stage); ul.setAttribute('role', 'list');
    grid.__cards.forEach(function (c) {
      var cfg = MAPCARD[c.n], pl = cfg && P[cfg[0]]; if (!pl) return;
      var pi = el('img', 'w05-mplace', stage); pi.alt = ''; pi.decoding = 'async'; pi.src = BASE + 'places/' + cfg[0] + '.svg' + q;
      pi.style.cssText = 'left:' + ((pl.box[0] - MAPCAM.x0) * k) + 'px;top:' + ((pl.box[1] - MAPCAM.y0) * k) + 'px;width:' + (pl.box[2] * k) + 'px;height:' + (pl.box[3] * k) + 'px';
      var li = el('li', '', ul), a = c.li.querySelector('a.w05-card').cloneNode(true); li.appendChild(a); a.classList.add('w05-mcard');
      var im = a.querySelector('img'); if (im) im.loading = 'eager';
      a.addEventListener('click', function () { try { sessionStorage.setItem('w05-view', 'map'); sessionStorage.setItem('w05-gret', '1'); } catch (x) {} });
      var line = document.createElementNS('http://www.w3.org/2000/svg', 'g'); links.appendChild(line);
      line.innerHTML = '<line/><circle r="4"/><circle r="2.5"/>';
      var it = { n: c.n, key: cfg[0], name: pl.name, a: a, li: li, place: pi, line: line, rest: [cfg[1], cfg[2]],
        anchor: [(pl.anchor[0] - MAPCAM.x0) * k, (pl.anchor[1] - MAPCAM.y0) * k],
        box: [(pl.box[0] - MAPCAM.x0) * k, (pl.box[1] - MAPCAM.y0) * k, (pl.box[0] + pl.box[2] - MAPCAM.x0) * k, (pl.box[1] + pl.box[3] - MAPCAM.y0) * k] };
      mapItems.push(it);
      a.addEventListener('pointerenter', function () { mapHot(it); });
      pi.addEventListener('pointerenter', function () { mapHot(it); }); /* the place too: hovering the hospital is hovering OptiFlow */
      pi.addEventListener('click', function () { a.click(); });
      a.addEventListener('focus', function () { mapHot(it); });
    });
    stage.insertBefore(links, ul);
    ul.addEventListener('pointerleave', function () { if (!ul.contains(document.activeElement)) mapHot(null); });
    map.addEventListener('focusout', function () { setTimeout(function () { if (!map.contains(document.activeElement)) mapHot(null); }, 0); });
    /* Previous / Next: the projects in the Grid's order, each card focused in turn (the bar names its place) */
    var bar = el('div', 'w05-mbar', map); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Projects on the map');
    var pv = el('button', '', bar), lab = el('span', 'w05-mlab', bar), nx = el('button', '', bar);
    pv.type = nx.type = 'button'; pv.innerHTML = '<span aria-hidden="true">←</span>'; nx.innerHTML = '<span aria-hidden="true">→</span>';
    pv.setAttribute('aria-label', 'Previous project'); nx.setAttribute('aria-label', 'Next project'); lab.setAttribute('aria-live', 'polite');
    map.__lab = lab;
    var step = function (d) { var n = mapItems.length, i = mapI < 0 ? (d > 0 ? 0 : n - 1) : (mapI + d + n) % n; mapHot(mapItems[i], true); };
    pv.addEventListener('click', function () { step(-1); }); nx.addEventListener('click', function () { step(1); });
    map.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mapI >= 0) { e.preventDefault(); var b = mapItems[mapI].a; mapHot(null); try { b.blur(); } catch (x) {} return; }
      if (!e.target.closest || !e.target.closest('.w05-mcard')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1); mapItems[mapI].a.focus({ preventScroll: true }); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); mapItems[mapI].a.focus({ preventScroll: true }); }
    });
    mapHot(null);
  }
  /* the stage fitted to the viewport (contain on 1440 x 900; the city runs on past its edges), cards and connectors */
  var mapObs = [];
  function mapLayout() {
    if (!map) return;
    /* contain on 1440 x 900, but never so small that the city stops short of the sides (it spans design x -202 to 1734:
       an ultrawide 2560 x 1080 showed the page's ground at its left edge) */
    var s = Math.max(Math.min(innerWidth / 1440, innerHeight / 900), innerWidth / 1843), st = map.querySelector('.w05-mstage');
    st.style.transform = 'translate(' + Math.round((innerWidth - 1440 * s) / 2) + 'px,' + Math.round((innerHeight - 900 * s) / 2) + 'px) scale(' + s + ')';
    map.style.setProperty('--ms', s); map.style.setProperty('--mu', Math.max(1, s));
    map.style.setProperty('--mtx', Math.round((innerWidth - 1440 * s) / 2) + 'px'); map.style.setProperty('--mty', Math.round((innerHeight - 900 * s) / 2) + 'px');
    /* the title and Previous / Next, in the stage's design px: a grown card keeps clear of them (mapCard) */
    var tx = (innerWidth - 1440 * s) / 2, ty = (innerHeight - 900 * s) / 2;
    mapObs = [].slice.call(map.querySelectorAll('.w05-mhd, .w05-mbar')).map(function (e) { var r = e.getBoundingClientRect();
      return [(r.left - tx) / s - 6, (r.top - ty) / s - 6, (r.right - tx) / s + 6, (r.bottom - ty) / s + 6]; });
    /* a hot card shows its whole description (w05.css, the polish pass), so it is measured both ways: it.h at rest, it.H hot */
    mapItems.forEach(function (it) { var on = it.li.classList.contains('on'); it.li.classList.remove('on'); it.h = it.a.offsetHeight; it.w = it.a.offsetWidth;
      it.li.classList.add('on'); it.H = it.a.offsetHeight; if (!on) it.li.classList.remove('on'); mapCard(it); });
  }
  /* one card at rest or hot: its box on the stage and its connector (the anchor on the place's roof to the nearest
     point of the card's edge) */
  function mapCard(it) {
    var hot = mapI >= 0 && mapItems[mapI] === it, sc = hot ? 1 : MAP_REST, w = (it.w || 306) * sc, h = ((hot && it.H) || it.h || 380) * sc, x = it.rest[0], y = it.rest[1];
    if (hot) { /* full size, grown from its resting box, away from its own place: the corner of the resting box nearest
      the place stays put, so the card grows away from it, and the resting box (where the pointer is) stays inside the
      grown card. It used to jump beside the place when growing in place would cover it (review, 2026-12-16: the card
      left the pointer, could not be clicked, and the card under the pointer then took over, a flicker) */
      var rw = (it.w || 306) * MAP_REST, rh = (it.h || 380) * MAP_REST;
      x = it.anchor[0] > it.rest[0] + rw / 2 ? it.rest[0] + rw - w : it.rest[0];
      y = it.anchor[1] > it.rest[1] + rh / 2 ? it.rest[1] + rh - h : it.rest[1];
      x = Math.max(16, Math.min(1424 - w, x)); y = Math.max(76, Math.min(884 - h, y));
      /* never under the title or Previous / Next (they stand above the stage): the shortest move off each, within the
         stage (owner, 2026-12-16: "cards should always be at the front") */
      mapObs.forEach(function (o) {
        if (x >= o[2] || x + w <= o[0] || y >= o[3] || y + h <= o[1]) return;
        var c = [[x, o[3]], [x, o[1] - h], [o[2], y], [o[0] - w, y]].filter(function (p) { return p[0] >= 16 && p[0] + w <= 1424 && p[1] >= 0 && p[1] + h <= 900; });
        c.sort(function (p, q) { return Math.abs(p[0] - x) + Math.abs(p[1] - y) - Math.abs(q[0] - x) - Math.abs(q[1] - y); });
        if (c.length) { x = c[0][0]; y = c[0][1]; }
      });
    }
    it.a.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')';
    var ax = it.anchor[0], ay = it.anchor[1], cx = Math.max(x, Math.min(ax, x + w)), cy = Math.max(y, Math.min(ay, y + h));
    /* never into or beside a corner (the polish pass: Cryptograph's and the music teacher's lines met their cards at a
       corner): off the edge facing the place, at least 16 card px in from its ends */
    var ins = 16 * sc, side = (cx === x || cx === x + w) && (!(cy === y || cy === y + h) || Math.abs(ax - cx) >= Math.abs(ay - cy));
    if (side) cy = Math.max(y + ins, Math.min(cy, y + h - ins)); else cx = Math.max(x + ins, Math.min(cx, x + w - ins));
    var l = it.line.children; l[0].setAttribute('x1', ax); l[0].setAttribute('y1', ay); l[0].setAttribute('x2', cx); l[0].setAttribute('y2', cy);
    l[1].setAttribute('cx', ax); l[1].setAttribute('cy', ay); l[2].setAttribute('cx', cx); l[2].setAttribute('cy', cy);
  }
  function mapHot(it, focus) {
    if (!map) return;
    mapI = it ? mapItems.indexOf(it) : -1;
    if (it) map.setAttribute('data-hot', it.key); else map.removeAttribute('data-hot');
    mapItems.forEach(function (x) { var on = x === it; x.li.classList.toggle('on', on); x.place.classList.toggle('on', on); x.line.classList.toggle('on', on); mapCard(x); });
    var lab = map.__lab; if (lab) lab.textContent = it ? (('0' + (mapI + 1)).slice(-2) + ' / ' + ('0' + mapItems.length).slice(-2) + ' · ' + it.name) : mapItems.length + ' projects · hover a place, or use ← →';
    if (it && focus && document.activeElement !== it.a) try { it.a.focus({ preventScroll: true }); } catch (e) { it.a.focus(); }
  }
  /* THE MAP'S ARRIVAL (owner, 2026-12-16: "when someone clicks view projects ... the city should just show a dim city
     really quick and then play the subtitle sequence ... in the center of the city ... once that's finished ... then
     show everything ... all the cards and the connectors and just about everything on the all projects map view").
     From the Landing's View Projects (or Projects in its navigation), a tab's first time: the dim city alone 0.4s, the
     centred line with its glowing bar (opLine, the Landing's former opening), then the cards, connectors, places,
     title, header and Previous / Next fade in (data-w05-mi, w05.css). Any key, click, scroll or touch shows everything
     at once; reduced motion, the site's pause and a deep link to /projects open on the finished Map. */
  function mapIntro(lead) {
    var H = H5(); if (!map || !mapOn || RM || H.classList.contains('vf-still') || !openTxt) return;
    try { if (sessionStorage.getItem('w05-mi')) return; sessionStorage.setItem('w05-mi', '1'); } catch (e) {}
    var t = [], over = false, line = null, EV = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
    var at = function (ms, f) { t.push(setTimeout(f, ms + 280 + (lead || 0))); }; /* the dim city alone first (after the camera, lead) */
    H.setAttribute('data-w05-mi', '');
    function end() {
      if (over) return; over = true; t.forEach(clearTimeout);
      EV.forEach(function (e) { removeEventListener(e, end, true); });
      H.classList.remove('w05-op1'); H.removeAttribute('data-w05-mi');
      if (line) setTimeout(function () { if (line) line.remove(); }, 450);
      focusHeading();
    }
    t.push(setTimeout(function () { EV.forEach(function (e) { addEventListener(e, end, true); }); }, 50));
    /* 30% quicker (owner, 2026-12-16: "speed up the new opening sequence by 30%" on All projects): every step x0.7, the
       dim city alone 0.28s (was 0.4s), the line about 8.4s (was 12s) */
    line = opLine(at, H, 0.7); at(line.__d, end);
  }
  /* THE LINE ON A PHONE (owner, 2026-12-17: "implement the loading sequence subtitle text to mobile as well, but not the
     projects page. Because the city is hidden on mobile landing page, just fade out into the zoomed out city, play the
     subtitle (speed it up a little bit) and then the way projects are currently displayed on mobile"). From a phone's or
     upright iPad's View Projects, a tab's first time: the Landing fades into the city pulled back (world-phone-map.webp,
     115 KB, rendered from world-map.svg), the centred line plays over it at x0.6 (desktop's Map arrival is x0.7), and the
     city fades away on Projects as it is, its journey already run underneath. Any tap, scroll or key ends it at once;
     reduced motion, the site's pause and a deep link go straight to Projects. */
  function phoneIntro() {
    var H = H5(); if (RM || H.classList.contains('vf-still') || !openTxt) return;
    try { if (sessionStorage.getItem('w05-mi')) return; sessionStorage.setItem('w05-mi', '1'); } catch (e) {}
    var t = [], over = false, line = null, EV = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
    var veil = el('div', 'w05-plead', document.body); veil.setAttribute('aria-hidden', 'true');
    var ci = el('img', '', veil); ci.alt = ''; ci.decoding = 'async'; ci.src = BASE + 'world-phone-map.webp';
    requestAnimationFrame(function () { requestAnimationFrame(function () { veil.classList.add('in'); }); });
    var at = function (ms, f) { t.push(setTimeout(f, ms + 500)); }; /* the city alone first, as the Landing fades */
    function end() {
      if (over) return; over = true; t.forEach(clearTimeout);
      EV.forEach(function (e) { removeEventListener(e, end, true); });
      H.classList.remove('w05-op1'); veil.classList.remove('in');
      setTimeout(function () { veil.remove(); if (line) line.remove(); }, 600);
      focusHeading();
    }
    t.push(setTimeout(function () { EV.forEach(function (e) { addEventListener(e, end, true); }); }, 50));
    line = opLine(at, H, 0.6); at(line.__d, end);
  }

  document.addEventListener('click', function (e) { var c = e.target && e.target.closest && e.target.closest('#pscn .pscn-cta');
    if (c && view === 'orbit') try { sessionStorage.setItem('w05-gret', '1'); } catch (x) {} }, true);
  function setView(v, user) {
    if (!grid || !isD) return;
    if (v === 'map' && !mapOK()) v = 'grid';
    /* the Map is the Grid's place in the page (its arrival, crossfade and return from a case study) with the city
       instead of the list: view stays 'grid', data-w05-map says which of the two is shown */
    var wasMap = mapOn; mapOn = v === 'map'; if (mapOn) v = 'grid';
    var was = view; view = v === 'grid' ? 'grid' : 'orbit';
    H5().setAttribute('data-w05-view', view); if (mapOn) H5().setAttribute('data-w05-map', ''); else H5().removeAttribute('data-w05-map'); segSync();
    if (view === 'grid' && !mapOn) grid.removeAttribute('inert'); else grid.setAttribute('inert', '');
    if (map) { if (view === 'grid' && mapOn) { map.removeAttribute('inert'); mapLayout(); } else { map.setAttribute('inert', ''); mapHot(null); } }
    if (view !== 'grid') H5().classList.remove('w05-navoff');
    try { sessionStorage.setItem('w05-view', curView()); } catch (e) {}
    if (was === view && wasMap === mapOn) return;
    if (mode === 'projects' && W05.isProjects()) { try { history.replaceState(history.state, '', location.pathname + (view === 'grid' && !mapOn ? '?view=grid' : '')); } catch (e) {} }
    if (was === view) { if (user) { var bm = document.querySelector((mapOn ? '.w05-map' : '.w05-grid') + ' .w05-seg button[aria-checked="true"]'); if (bm) try { bm.focus({ preventScroll: true }); } catch (e) { bm.focus(); } } return; }
    if (view === 'grid') {
      /* keeping the selected project in view */
      var o = orbitIdx(), n = o.i >= 0 && o.li[o.i] && o.li[o.i].dataset.n, k = n && grid.__cards.filter(function (x) { return x.n === n; })[0];
      grid.scrollTop = 0; if (k && o.i > 3) { var r = k.li.getBoundingClientRect(); grid.scrollTop = Math.max(0, r.top - innerHeight / 2 + r.height / 2); }
    }
    if (user) { var b = document.querySelector((view === 'grid' ? (mapOn ? '.w05-map' : '.w05-grid') : '.w05-ptitle') + ' .w05-seg button[aria-checked="true"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  }
  function projectsLink(a) {
    a.setAttribute('href', '/projects');
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('projects', mode === 'landing'); });
  }
  /* the phone / narrow gallery: the flat presentation panel is hidden (CSS); each project's own display stands on the
     compact Glass Plinth, seated under its art (handoff A · gallery figures) */
  function galleryPlinths() {
    var gal = root.querySelector('.vf-gal');
    if (gal && !root.querySelector('.w05-gtitle')) { /* the narrow Projects page title and its Grid link (handoff A · gallery) */
      var t = document.createElement('div'); t.className = 'w05-gtitle';
      /* title only (design review 2026-12-01: the Gallery | Grid pair's Grid link went to the retired #/projects route and
         reloaded this same gallery; the narrow board has no Grid, and Figma's Mobile 03 shows the title alone) */
      t.innerHTML = '<h2>Projects</h2>';
      gal.parentNode.insertBefore(t, gal);
    }
    var figs = root.querySelectorAll('.vf-gal .vf-fig');
    /* GLASS PLINTHS STAY (owner, 2026-12-01: they were missing on an iPhone). Each plinth is sized from its artwork's
       measured box; an artwork that has not loaded yet measures 0 and was skipped, and nothing measured it again once
       its image arrived (only class / style changes re-ran this). Every artwork is now watched for its size, so the
       plinth is placed the moment the artwork has one - on a slow connection, a lazy image or a late font alike. */
    if (window.ResizeObserver && !galleryPlinths.ro) galleryPlinths.ro = new ResizeObserver(function () { clearTimeout(galleryPlinths.t); galleryPlinths.t = setTimeout(galleryPlinths, 40); });
    [].forEach.call(figs, function (f) {
      var a = f.querySelector('.art'); if (!a) return;
      if (f.classList.contains('pcv3')) { var p0 = f.querySelector('.w05-cplinth'); if (p0) p0.remove(); f.style.marginBottom = ''; return; } /* a PCV v3 scene has its own floor (app.js gallery) */
      if (galleryPlinths.ro && !a.__w05ro) { a.__w05ro = 1; galleryPlinths.ro.observe(a); }
      var p = f.querySelector('.w05-cplinth') || el('img', 'w05-cplinth', f);
      if (!p.src) { p.alt = ''; p.src = BASE + 'plinth-compact.svg' + (ver ? '?v=' + ver : ''); }
      var fr = f.getBoundingClientRect(), ar = a.getBoundingClientRect(); if (!ar.width) return;
      var w = Math.min(fr.width * 0.9, Math.max(ar.width * 0.86, 170)), /* 86% of the art's width (was 105%, min 200): restrained bases, owner 2026-12-01 */ h = w * (M.compact ? M.compact.box[3] / M.compact.box[2] : 0.62);
      var topFace = M.compact ? (M.compact.top[1] - M.compact.box[1]) / M.compact.box[3] : 0.36;
      p.style.width = w + 'px'; p.style.height = h + 'px';
      var top = ar.bottom - fr.top - topFace * h - 4; p.style.top = top + 'px';
      /* the figure keeps the live gallery's own height (its fit()); the plinth's body below the art gets its own room,
         plus the gallery's 36px of air before the title */
      var need = Math.max(0, top + h + 36 - fr.height); if (Math.abs((parseFloat(f.style.marginBottom) || 0) - need) > 1) f.style.marginBottom = need.toFixed(0) + 'px';
    });
  }

  /* ---------------------------------------------------------------- modes and the camera travel */
  function setMode(m) {
    mode = m; H5().setAttribute('data-w05', m); trafficRun();
    if (!isD) { var mp = document.getElementById('mnp'), hm = mp && mp.querySelector('a.vf-home'), pj = mp && [].filter.call(mp.querySelectorAll('a.mni'), function (a) { return /^\s*projects\s*$/i.test(a.textContent); })[0];
      if (hm) { if (m === 'landing') hm.setAttribute('aria-current', 'page'); else hm.removeAttribute('aria-current'); }
      if (pj) { if (m === 'projects') pj.setAttribute('aria-current', 'page'); else pj.removeAttribute('aria-current'); } } /* the phone menu's current page */
    if (!/^\/slop/.test(location.pathname)) document.title = m === 'projects' ? 'Projects · Sarthak Sahoo, Product Designer' : 'Sarthak Sahoo, Product Designer';
  }
  function rest() {
    if (isD && mode === 'projects') { at(camLanding()); jRest(); return; } /* Projects at rest: the journey held at its end */
    if (!isD && mode === 'projects') { mMeasure(false); at(camPm()); return; } /* phones and tablets: the Landing camera moved on y (MOBILE) */
    at(camLanding());
  }
  /* the project navigation under the page title: "Filter" at 206 of the frame (Figma 03; board px = 2560 / 1440 per px,
     measured from the board's top; it was 88 below the column top) */
  function lcLift() {
    if (!isD) return; var lc = root.querySelector('.lc'), lab = lc && lc.querySelector('.lab'); if (!lab) return;
    root.style.setProperty('--w05-lcdy', '0px');
    var z = root.__vfz || 1, off = (rect(lab).top - rect(root).top) / z;
    root.style.setProperty('--w05-lcdy', (206 * 2560 / 1440 - off).toFixed(1) + 'px');
  }
  function lock(on) {
    if (on && !veil) { veil = el('div', 'w05-veil', document.body);
      /* a click mid-move finishes it; on a card of the Map, it opens that card's case study (owner, 2026-12-16) */
      veil.addEventListener('click', function (e) { var c = null;
        if (mapOn && map) { veil.style.pointerEvents = 'none'; var u = document.elementFromPoint(e.clientX, e.clientY); veil.style.pointerEvents = ''; c = u && u.closest && u.closest('.w05-mcards a.w05-card, .w05-mhit'); }
        skip(); if (c) setTimeout(function () { c.click(); }, 60); }); veil.addEventListener('touchstart', skip, { passive: true }); }
    if (!on && veil) { veil.remove(); veil = null; }
    if (host) { if (on) host.setAttribute('inert', ''); else host.removeAttribute('inert'); }
  }
  function onKey(e) { if (travelling && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skip(); } }
  function focusHeading() {
    /* phones: the gallery's own title (it was the first project's heading, off screen at 320) */
    /* while the scenes are up the board's title is hidden and cannot take focus: their own Projects heading does
       (review, 2026-12-09; focus used to fall to the body) */
    var sh = mode === 'projects' && (W05.range() === 'd' ? H5().getAttribute('data-w05-view') !== 'grid' && document.querySelector('#pscn > h1') : document.querySelector('#mscn > h1'));
    var t = sh || (mode === 'projects' && mapOn && map ? map.querySelector('h2') : null) || (mode === 'projects' ? (root.querySelector('.w05-ptitle h2') || root.querySelector('.w05-gtitle h2') || root.querySelector('.vf-gal h3') || root.querySelector('h2, h3')) : heroParts.h);
    var fo = function () { if (t) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } } };
    if (sh) requestAnimationFrame(fo); else fo(); /* the scenes view is shown by an observer of this same mode change: a frame later */
    var lr = document.getElementById('w05-live') || el('p', 'sr', document.body); lr.id = 'w05-live'; lr.setAttribute('aria-live', 'polite');
    lr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; lr.textContent = mode === 'projects' ? 'Projects' : 'Introduction';
  }
  /* reduced motion / skip: a 200ms crossfade to the destination at rest, no camera, no morph */
  function crossfade(to, done) {
    grade.style.transition = 'opacity .1s linear'; grade.style.opacity = '1';
    /* reaching the Landing lets the held journey go (Projects at rest is that journey held at its end, which keeps the
       Landing's headline and copy faded out): the reduced-motion Back from the Map left the headline at 0, as the List's
       crossfade did before cb2f4b7 (review, 2026-12-17) */
    setTimeout(function () { setMode(to); window.scrollTo(0, 0); if (to === 'landing' && J && !J.running) { J.anims.forEach(function (a) { a.cancel(); }); J = null; } rest(); grade.style.opacity = '0'; setTimeout(function () { grade.style.transition = ''; if (done) done(); }, 110); }, 100);
  }
  /* ================================================================ THE JOURNEY: one sculpture, one base, one horizontal move
     (owner, 2026-12-01 final direction; the approved design is Figma 873:207617, sections 02-05; replaces the diagonal
     camera, the district camera and Plinth B, the 05W journey sheets, the dusk -> night crossfade, the scroll-scrubbed
     progress and the 1 s hold).
     THE CAMERA moves on x only: the Projects camera is the Landing camera (same scale, same y) shifted so the base's top
     face lands on the horizontal centre (1440 -> 376 px; 1920 -> 501; 2560 -> 669). THE BASE is Plinth A, the only base:
     0.8 -> 1.0 about its top face. THE WHEEL is VFINAL itself: its own twelve slabs (its CSS cycle paused where it is,
     never removed) animate from their live transforms into the radial wheel round the same base, through one lifted,
     fanned key; the sculpture's own view tilts to the city's isometric angle (rotateX -14 -> -35.26deg), turns to the
     nearest 45deg and flattens its perspective (1400 -> 12000px), and its own ring scales out to the wheel's ring.
     ONE TIMELINE (1150 ms): every part is a Web Animation with the same end time, built once; forward plays them, Back
     plays them in reverse from wherever they are, a click / Esc / Enter finishes them. Projects at rest IS that set of
     animations held at its end (a direct /projects visit builds it and finishes it), so a journey back is always the
     exact reverse; when the Landing is reached they are cancelled and VFINAL's own cycle resumes from where it paused.
       0-250     the Landing copy out          100-1000  camera x, light (city 0.42 -> 0.30), copy shade -> side shades
       150-1000  VFINAL's slabs -> the wheel   300-1000  the base 0.8 -> 1.0
       850-1100  the artifact in               900-1150  the header (one element, up into its Projects place) and the UI in
     Phones and tablets (and reduced motion, the site's pause): the 200 ms crossfade, no camera, no wheel.
     Since THE AIRPORT (2026-12-11) there is no base, slab or wheel to animate: the camera, light, copy, artifact, header
     and UI keep these times; the airport is part of the city and travels with it. */
  var DUR = 1150, J = null, arrived = 0, DUSK_P = 0.30;
  /* ONE CITY, ONE CAMERA (owner, 2026-12-16, "yes start this": Home, Projects and About are camera positions over one
     city). The Map's view of the city (mapLayout's stage, MAPCAM) as a transform of the city's own camera, .w05-cam:
     world px to the screen exactly as the Map draws world-map.svg, so the Landing's city can travel to it */
  function camMap() {
    var s = Math.max(Math.min(innerWidth / 1440, innerHeight / 900), innerWidth / 1843), sk = s * MAPCAM.k;
    var tx = Math.round((innerWidth - 1440 * s) / 2) - sk * MAPCAM.x0, ty = Math.round((innerHeight - 900 * s) / 2) - sk * MAPCAM.y0;
    return 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + sk.toFixed(5) + ')';
  }
  var DUR_M = 1000;
  function camP() { var c = camLanding(); if (narrow) return c; var X = camX(c); return { C: c.C, s: c.s, f: [c.f[0] - (X.bx - innerWidth / 2), c.f[1]] }; }
  /* the featured artifact stands at the wheel's front (THE WHEEL; it stood on the base until 2026-12-08): the board's own
     .art (its live frames are never moved out of the board), placed by four CSS variables - box 360 x 420 px at 1440
     (x k / 0.8983), contain, bottom-centre on the wheel's front foot (wheelFit),
     its top never above the header + 24 px; the board's per-project sizing is overruled in w05.css */
  /* the artwork's box on screen (px), shared by placeArt and the wheel's sheets so a sheet lands in exactly its
     artwork's box: contain in mw x mh. A PCV v3 scene (app.js scene3) is 3:2 or 16:9, not the 360 x 420 portrait box:
     it takes the column between the index and the information panel (32 px clear of each, at most 1.6x the box width),
     then the same height cap */
  function artFit(a, X, mw, mh) {
    var w0 = a && (parseFloat(a.style.width) || a.offsetWidth), h0 = a && (parseFloat(a.style.height) || a.offsetHeight); if (!w0 || !h0) return [mw, mw];
    var w = mw;
    if (a.classList.contains('pcv3-art')) { var lc = root.querySelector('.lc .idx'), pn = root.querySelector('.pns');
      var room = lc && pn && rect(pn).width ? Math.min(rect(pn).left - X.bx, X.bx - rect(lc).right) - 32 : mw / 2; w = Math.max(mw, Math.min(2 * room, mw * 1.6)); }
    var h = w * h0 / w0; if (h > mh) { h = mh; w = h * w0 / h0; }
    return [w, h];
  }
  function placeArt() {
    if (!isD) return; var st = root.querySelector('.stage'); if (!st) return;
    var X = camX(camP()), k = X.k, sr = rect(st), z = st.offsetWidth ? sr.width / st.offsetWidth : 1, hd = root.querySelector('header.hd');
    var ceil = (hd ? rect(hd).top + 48 * (root.__vfz || 0.5625) / 0.5625 : 48) + 24, mw = 360 / 0.8983 * k, G = wheelFit(st, X, mw), FY = G.fy, mh = Math.min(420 / 0.8983 * k, FY - ceil);
    var put = function (a, dx, dy) {
      var w0 = parseFloat(a.style.width) || a.offsetWidth, h0 = parseFloat(a.style.height) || a.offsetHeight; if (!w0 || !h0) return;
      var b = artFit(a, X, mw, mh), w = b[0], h = b[1];
      a.style.setProperty('--w05-as', (w / (w0 * z)).toFixed(4));
      a.style.setProperty('--w05-al', ((X.bx - sr.left) / z - w0 / 2 + dx).toFixed(1) + 'px');
      a.style.setProperty('--w05-at', ((FY - h / 2 - sr.top) / z - h0 / 2 + dy).toFixed(1) + 'px');
    };
    /* each artwork's box sits in the board with its own offset (its own margins and classes): the shown one is measured
       after placing and corrected, so its foot is exactly on the base (re-run when the selection changes) */
    [].forEach.call(st.querySelectorAll(':scope > .art'), function (a) { put(a, 0, 0);
      if (!a.hidden) { var r = rect(a); if (r.width) put(a, (X.bx - (r.left + r.width / 2)) / z, (FY - r.bottom) / z); } });
    if (!st.__w05mo) { st.__w05mo = new MutationObserver(function () { if (mode === 'projects' && !(J && J.running)) placeArt(); });
      st.__w05mo.observe(st, { subtree: false, childList: false, attributes: true, attributeFilter: ['hidden'], attributeOldValue: false }); [].forEach.call(st.querySelectorAll(':scope > .art'), function (a) { st.__w05mo.observe(a, { attributes: true, attributeFilter: ['hidden'] }); }); }
    wheelLay(st, X, sr, z, mw, mh, ceil, G);
  }
  /* ================================================================ THE WHEEL (owner, 2026-12-08 "Isometric Wheel of
     Standing Project Sheets", its depth update and the active-PCV fidelity addendum; replaces ONE BASE's single
     artwork on the base). Every listed project is an upright sheet on an invisible wheel lying in the city's ground,
     drawn through the city's own camera: no perspective, yaw 45deg, elevation asin(KY / KX) = 35.264deg, uprights
     scaled by KZ (0.8165), so the wheel is an ellipse of 1 : 0.577 and the slots at 45deg run along the streets (30deg
     on screen). The selected project stands at the wheel's front, stepped forward off the rim (P), facing the viewer;
     the others stand behind it, radial - each sheet's plane holds the wheel's radius, so its inner edge points at the
     centre - seen from their readable side (never mirrored), smaller (q), and ordered by depth. Selecting turns the
     wheel the shortest way round (420 ms + 180 per step, at most 1 s; rAF on one variable, every sheet re-posed from
     it); the sheet arriving at the front turns to face the viewer and grows to the artwork's own box as it lands.
     The live PCV is never in the wheel: the board's own .art (its frames, prototypes, controls) stays where placeArt
     puts it, untransformed, at full resolution and brightness. Its sheet is the capture the Grid and the old
     neighbours show (no live frame is duplicated or remounted); while the wheel turns, the sheets carry the motion and
     the .art is held out of view; on landing it fades in over its own sheet in exactly the box its sheet arrived in,
     and the sheet is then put away. Reduced motion and the pause control: the wheel jumps. */
  var SE = KY / KX, CE = 0.8165, WH = { el: null, sh: [], th: null, from: 0, to: 0, t0: 0, dur: 0, raf: 0, g: null, n: 0, hold: 0 };
  function wheelEase(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function wheelList() { return WH.sh.filter(function (s) { return !s.__li.hidden; }); }
  function wheelBuild(st) {
    if (WH.el && WH.el.parentNode === st) return;
    WH.el = el('div', 'w05-wheel'); WH.el.setAttribute('aria-hidden', 'true'); st.insertBefore(WH.el, st.firstChild);
    WH.sh = [].map.call(root.querySelectorAll('.lc .idx > li'), function (l) {
      var n = l.getAttribute('data-n'), a = st.querySelector(':scope > .art[data-n="' + n + '"]'),
        im = st.querySelector('.orbs .orb[data-n="' + n + '"] img') || (a && a.querySelector('img'));
      /* a PCV v3 scene (05, 08) is its own visual: its sheet is that scene (the Set 3 frame, or the scene's card) */
      if (a && a.classList.contains('pcv3-art')) { var f3 = a.querySelector('img.pcv3-full'), u3 = f3 ? f3.getAttribute('src') : 'assets/vf/pcv3/card-' + n + '.jpg'; im = { getAttribute: function () { return u3; } }; }
      var s = el('div', 'w05-sheet', WH.el); s.setAttribute('data-n', n); s.__li = l; s.__a = a;
      if (im) { var i = el('img', '', s); i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = im.getAttribute('src'); }
      s.addEventListener('click', function () { var b = l.querySelector('.ix'); if (b && !b.hasAttribute('aria-current')) b.click(); });
      return s; });
    try { new MutationObserver(wheelSel).observe(root.querySelector('.lc .idx'), { subtree: true, attributes: true, attributeFilter: ['aria-current', 'hidden'] }); } catch (e) {}
  }
  function wheelCur() { var L = wheelList(), i = -1; L.forEach(function (s, k) { if (s.__li.querySelector('.ix[aria-current]')) i = k; }); return { L: L, i: i }; }
  /* the geometry (screen px). The wheel lies on the city's own plaza: its centre is square A's centre on the ground
     (meta A, the point the base stood on), so its ellipse is concentric with the plaza's ring road. The radius fills
     the room between the index and the information column (24 px clear, a side sheet's half-width included); the
     front sheet steps forward 0.14 R off the rim, and the front foot - the live artwork's foot - stays 28 px above the
     pager (the step, then the radius, give way). Sheets shrink below q = 0.44 only if the highest one (one slot from
     the back; the back one is edge-on) would reach the header's ceiling. */
  function wheelFit(st, X, mw) {
    var lc = root.querySelector('.lc .idx'), pn = root.querySelector('.pns'), pg = st.querySelector('.pg'), cx = X.bx, gy = X.by + (M.A[1] - M.stage.top[1]) * X.k, q = 0.44;
    var room = Math.min(pn && rect(pn).width ? rect(pn).left - cx : 1e4, lc && rect(lc).width ? cx - rect(lc).right : 1e4) - 24;
    var R = Math.max(0.55 * mw, Math.min(1.15 * mw, room - q * mw / 2)), P = 0.14 * R, fy = gy + (R + P) * SE, lim = pg && rect(pg).height ? rect(pg).top - 28 : 1e4;
    if (fy > lim) { fy = lim; P = Math.max(0, (fy - gy) / SE - R); if (!P) R = Math.max(0, (fy - gy) / SE); }
    return { cx: cx, cy: gy, fy: fy, R: R, P: P, q: q };
  }
  function wheelLay(st, X, sr, z, mw, mh, ceil, G) {
    wheelBuild(st);
    var hmax = 0;
    WH.sh.forEach(function (s) { var b = artFit(s.__a, X, mw, mh); s.__w = b[0]; s.__h = b[1]; if (!s.__li.hidden) hmax = Math.max(hmax, b[1]); });
    var L = wheelList(), n = Math.max(1, L.length), step = 360 / n;
    var q = Math.max(0.25, Math.min(G.q, (G.cy - G.R * Math.cos(step * Math.PI / 180) * SE - ceil) / ((hmax || 1) * CE)));
    WH.g = { cx: G.cx, cy: G.cy, R: G.R, P: G.P, q: q, z: z, sl: sr.left, st: sr.top, step: step };
    if (WH.th === null || L.length !== WH.n) { var c = wheelCur(); WH.th = WH.to = Math.max(0, c.i); WH.n = L.length; }
    wheelDraw();
  }
  function wheelDraw() {
    var g = WH.g; if (!g || !WH.el) return; var L = wheelList(), n = L.length; if (!n) return;
    WH.sh.forEach(function (s) { s.style.display = s.__li.hidden ? 'none' : ''; });
    L.forEach(function (s, k) {
      var f = ((k - WH.th) * g.step) % 360; if (f > 180) f -= 360; if (f <= -180) f += 360;
      var p = f * Math.PI / 180, sn = Math.sin(p), cs = Math.cos(p), c = Math.max(0, 1 - Math.abs(f) / g.step), e = c * c * (3 - 2 * c);
      var sg = sn >= 0 ? 1 : -1, al = Math.atan2(sg * cs, sg * sn) * (1 - e), q = g.q + (1 - g.q) * e, dv = CE + (1 - CE) * e;
      var bx = g.cx + g.R * sn, by = g.cy + (g.R * cs + g.P * e) * SE, w = s.__w / g.z, h = s.__h / g.z;
      s.style.width = w.toFixed(1) + 'px'; s.style.height = h.toFixed(1) + 'px'; s.style.left = (-w / 2).toFixed(1) + 'px'; s.style.top = (-h).toFixed(1) + 'px';
      s.style.transform = 'translate(' + ((bx - g.sl) / g.z).toFixed(2) + 'px,' + ((by - g.st) / g.z).toFixed(2) + 'px) matrix(' +
        [q * Math.cos(al), q * Math.sin(al) * SE, 0, q * dv, 0, 0].map(function (v) { return v.toFixed(5); }).join(',') + ')';
      s.style.zIndex = String(Math.round(2000 + g.R * cs + g.P * e));
      s.classList.toggle('w05-front', Math.abs(f) < 0.5);
    });
  }
  function wheelSel() {
    var c = wheelCur(), st = WH.el && WH.el.parentNode; if (c.i < 0 || !WH.g || !st) return;
    if (c.L.length !== WH.n || WH.th === null || RM || mode !== 'projects' || H5().classList.contains('vf-still')) {
      if (WH.raf) cancelAnimationFrame(WH.raf); WH.raf = 0; WH.n = c.L.length; WH.th = WH.to = c.i; st.classList.remove('w05-turning'); wheelDraw(); return; }
    var n = WH.n, d = c.i - WH.th; d -= n * Math.round(d / n); /* the shortest way round */
    if (Math.abs(d) < 1e-3) return;
    WH.from = WH.th; WH.to = WH.th + d; WH.t0 = performance.now(); WH.dur = Math.min(1000, 420 + 180 * Math.abs(d));
    clearTimeout(WH.hold); WH.el.classList.remove('w05-landing'); st.classList.add('w05-turning');
    if (!WH.raf) WH.raf = requestAnimationFrame(wheelTick);
  }
  function wheelTick(now) {
    var t = Math.min(1, (now - WH.t0) / WH.dur); WH.th = WH.from + (WH.to - WH.from) * wheelEase(t); wheelDraw();
    if (t < 1) { WH.raf = requestAnimationFrame(wheelTick); return; }
    WH.raf = 0; WH.th = WH.to = ((Math.round(WH.to) % WH.n) + WH.n) % WH.n; wheelDraw();
    /* landing: the live artwork fades in (w05-art, 200 ms) over its sheet, which is put away after it */
    WH.el.classList.add('w05-landing'); WH.el.parentNode.classList.remove('w05-turning');
    WH.hold = setTimeout(function () { WH.el.classList.remove('w05-landing'); }, 240);
  }
  function heroList() { return [heroParts.h, heroParts.sub, heroParts.tools, heroParts.row, heroParts.cta, heroParts.pill, heroParts.now].filter(Boolean); }
  function uiList() { return [].slice.call(root.querySelectorAll('.pns, .lc, .w05-ptitle, header.hd nav > a, header.hd .w05-book')).concat([].slice.call(document.querySelectorAll('.w05-intro'))); }
  function jBuild() {
    /* measured in the Landing layout, then the destination's (the header is one element in two places) */
    var mode0 = H5().getAttribute('data-w05'); H5().setAttribute('data-w05', 'landing');
    var hd = root.querySelector('header.hd'), wm = hd && hd.querySelector('a.idn'), gy = function () { if (!wm) return 0; var r = document.createRange(); r.selectNodeContents(wm); return r.getBoundingClientRect().top; };
    var h0 = gy();
    H5().setAttribute('data-w05', 'travel'); placeArt();
    var hdy = hd ? (h0 - gy()) / (rect(root).width / root.offsetWidth || 1) : 0; H5().setAttribute('data-w05', mode0); /* the wordmark's own glyphs, Landing -> Projects, in board px: the header is one element, moved by translate */
    var L = camX(camLanding()), P = camX(camP()), E = 'cubic-bezier(.65,0,.35,1)', EO = 'cubic-bezier(.2,.7,.2,1)';
    var D = mapOn && map ? DUR_M : DUR;
    var list = [], o = function (el, kf, delay, dur, ease) { if (!el) return; var a = el.animate(kf, { delay: delay, duration: dur, endDelay: D - delay - dur, easing: ease || E, fill: 'both' }); a.__w05 = 1; a.pause(); list.push(a); return a; };
    list.D = D;
    if (D === DUR_M) {
      /* HOME -> PROJECTS, THE CAMERA PULLS BACK (owner, 2026-12-16; about 1s, the content last). The Landing copy steps aside
         (0-250); the city's camera pulls back from the airport framing to the Map's view (100-850, easing out), the city
         dimming from the Landing's .43 to the Map's .2 on the way, so brightness reads as distance (its own opacity, no
         overlay or glow); its lights and cars go. As the camera settles the Map takes over the same view (780-950: its
         city, world-map.svg, lies exactly where the moving one stops), then the places, connectors, cards, title and
         Previous / Next arrive (850-1000), with the header. Back is this same timeline reversed. The Map's parts (__map)
         are only those its hover rules never set, so they stay held at rest like the rest of the timeline. */
      var EM = 'cubic-bezier(.3,0,.15,1)', mo = function (el, kf, d0, d1, ease) { var a = o(el, kf, d0, d1, ease); if (a) a.__map = 1; };
      o(cam, [{ transform: L.cam }, { transform: camMap() }], 100, 750, EM); /* first: the timeline's clock */
      o(dusk, [{ opacity: DUSK }, { opacity: 0.2 }], 100, 750, EM); o(shade, [{ opacity: 1 }, { opacity: 0 }], 100, 750);
      /* the Scenes' grade, stage and controls belong to the Scenes: held out of sight under the Map's move */
      o(dGrade, [{ opacity: 0 }, { opacity: 0 }], 0, D); o(root.querySelector('.stage'), [{ opacity: 0 }, { opacity: 0 }], 0, D);
      if (traffic) o(traffic, [{ opacity: 1 }, { opacity: 0 }], 0, 400);
      if (lights) o(lights, [{ opacity: +getComputedStyle(lights).opacity || 0.9 }, { opacity: 0 }], 100, 600);
      heroList().forEach(function (h) { o(h, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -8px' }], 0, 250, 'ease-in'); });
      if (hd && Math.abs(hdy) > 0.5) o(hd, [{ translate: '0 ' + hdy.toFixed(1) + 'px' }, { translate: '0 0' }], 750, 250, EO);
      mo(map, [{ opacity: 0 }, { opacity: 1 }], 780, 170, 'linear');
      /* only parts the Map's hover rules never set (the layer, the connectors' and cards' lists, the bar): held at rest
         they leave its dimming alone, so Projects at rest is this timeline held at its end, as for the Scenes; the places
         and title come with the layer */
      [].forEach.call(map.querySelectorAll('.w05-mlinks, .w05-mcards, .w05-mbar'), function (x) { mo(x, [{ opacity: 0 }, { opacity: 1 }], 850, 150, EO); });
      uiList().forEach(function (u) { var nav = u.matches('header.hd nav > a, header.hd .w05-book'); o(u, [{ opacity: 0 }, { opacity: nav ? 1 : 0 }], nav ? 750 : 0, nav ? 250 : D, EO); });
      return list;
    }
    o(cam, [{ transform: L.cam }, { transform: P.cam }], 100, 900); /* first: the timeline's clock */
    o(dusk, [{ opacity: narrow ? 0.52 : DUSK }, { opacity: DUSK_P }], 100, 900); /* mobile: from its 30% brighter city (w05.css MOBILE CITY) */ o(shade, [{ opacity: 1 }, { opacity: 0 }], 100, 900); o(dGrade, [{ opacity: 0 }, { opacity: 1 }], 100, 900);
    if (traffic) o(traffic, [{ opacity: 1 }, { opacity: 0 }], 0, 400);
    if (lights) o(lights, [{ opacity: +getComputedStyle(lights).opacity || 0.9 }, { opacity: 0 }], 100, 900);
    heroList().forEach(function (h) { o(h, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -8px' }], 0, 250, 'ease-in'); });
    if (hd && Math.abs(hdy) > 0.5) o(hd, [{ translate: '0 ' + hdy.toFixed(1) + 'px' }, { translate: '0 0' }], 900, 250, EO);
    o(root.querySelector('.stage'), [{ opacity: 0 }, { opacity: 1 }], 850, 250, EO);
    uiList().forEach(function (u) { o(u, [{ opacity: 0 }, { opacity: 1 }], 900, 250, EO); });
    return list;
  }
  /* ================================================================ MOBILE: ONE VERTICAL MOVE (owner, 2026-12-01 addendum
     "Mobile Camera Shift & Y-Axis Midpoint Alignment"; Figma 873:207617 §06, card M; replaces the 200 ms crossfade as the
     phone and tablet journey). Desktop keeps its horizontal move; here the camera moves on y only: the Landing camera, its
     x and scale unchanged, shifted by mDy so the one base, with VFINAL on it, rises to the middle of the usable screen
     (mMeasure; it rose to the first project's artwork until Projects became a list of closed rows, owner 2026-12-01
     mobile pass, Figma section 07). One clock, 700 ms: the copy out (0-200), the camera (100-600), VFINAL out (200-400),
     the Projects title and the rows on screen in (400-650; anything below the fold is not faded: no page-sized layer,
     Felix), the base out (450-700). Then native scrolling, at once. Back at the top of the gallery plays the same clock reversed; deeper
     in, and under reduced motion, the 200 ms crossfade. A toolbar show / hide (height only) never re-measures. */
  var MDUR = 700, mDy = 0, mW = 0;
  function sab() { var q = el('div', '', document.body); q.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none'; var h = q.offsetHeight; q.remove(); return h; }
  /* the move's target (owner, 2026-12-01 mobile pass: Projects is a list of closed rows, so there is no first artwork for
     the base to rise to; replaces the first-figure centring and --w05-g1): the base rises to the middle of the usable
     screen - from the header's bottom to the visual viewport's bottom less the bottom safe area - and fades as the list
     comes in. Measured once per width (a toolbar show / hide never re-measures). */
  function mMeasure(force) { /* in the Projects layout (projects or travel) */
    var tr = root.querySelector('header.top .tr') || root.querySelector('header.top');
    if (force || innerWidth !== mW || !mMeasure.mid) {
      mW = innerWidth;
      var hb = tr ? rect(tr).bottom + window.scrollY : 0, vb = (window.visualViewport ? visualViewport.height : innerHeight) - sab();
      mMeasure.mid = hb + (vb - hb) / 2;
    }
    mDy = mMeasure.mid - camX(camLanding()).by;
  }
  function camPm() { var c = camLanding(); return { C: c.C, s: c.s, f: [c.f[0], c.f[1] + mDy] }; }
  function mBuild(force) {
    var mode0 = H5().getAttribute('data-w05'), parts = [dusk, lights, wash, haze, shade, floorG, dGrade].filter(Boolean), lv, pv;
    var ops = function () { return parts.map(function (x) { return +getComputedStyle(x).opacity; }); };
    H5().setAttribute('data-w05', 'landing'); lv = ops(); var L = camX(camLanding());
    H5().setAttribute('data-w05', 'projects'); pv = ops();
    H5().setAttribute('data-w05', 'travel'); window.scrollTo(0, 0); mMeasure(force);
    var P = camX(camPm()), vh = innerHeight, gt = root.querySelector('.w05-gtitle');
    var inView = [].slice.call(root.querySelectorAll('.vf-gal > .vf-ch')).filter(function (c) { return rect(c).top < vh; });
    H5().setAttribute('data-w05', mode0);
    var E = 'cubic-bezier(.2,.7,.2,1)', list = [], o = function (el, kf, delay, dur, ease) { if (!el) return; var a = el.animate(kf, { delay: delay, duration: dur, endDelay: MDUR - delay - dur, easing: ease || E, fill: 'both' }); a.__w05 = 1; a.pause(); list.push(a); return a; };
    o(cam, [{ transform: L.cam }, { transform: P.cam }], 100, 500); /* first: the clock */
    parts.forEach(function (x, i) { if (Math.abs(lv[i] - pv[i]) > 0.01) o(x, [{ opacity: lv[i] }, { opacity: pv[i] }], 100, 500); });
    if (traffic) o(traffic, [{ opacity: 1 }, { opacity: 0 }], 0, 200, 'ease-in');
    heroList().forEach(function (h) { o(h, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -8px' }], 0, 200, 'ease-in'); });
    o(root.querySelector('.mnav'), [{ opacity: 1 }, { opacity: 0 }], 0, 200, 'ease-in'); /* the Landing's Illustration / Music links go with the copy (2026-12-10): the scene above no longer pushes them off screen */
    /* the old rows and their title came in here; where the phone scene is mounted (app.js mscenes) they are its data only,
       never shown, and the scene crosses in over this same clock instead (owner, 2026-12-10) */
    if (!document.getElementById('mscn')) [gt].concat(inView).forEach(function (x) { o(x, [{ opacity: 0 }, { opacity: 1 }], 400, 250); });
    return list;
  }
  function travel(on) { if (on) { H5().setAttribute('data-w05', 'travel'); window.scrollTo(0, 0); } lock(on); }
  function jDone() {
    if (!J) return; var end = J.end, pop = J.pop, user = J.user; J.running = false; travelling = null;
    document.removeEventListener('keydown', onKey, true); lock(false); setMode(end ? 'projects' : 'landing'); arrived = performance.now();
    if (!end || J.m) { J.anims.forEach(function (a) { a.cancel(); }); J = null; rest(); trafficRun(); } else placeArt();
    if (user) focusHeading();
  }
  /* settle Projects at rest (direct visit, resize): the journey's animations, built and held at their end */
  function jRest() { if (J && J.running) return; if (J) J.anims.forEach(function (a) { a.cancel(); }); J = { anims: jBuild(), end: 1, running: false }; J.anims.forEach(function (a) { a.currentTime = J.anims.D || DUR; }); J.anims[0].onfinish = jDone; placeArt(); }
  function jGo(end, pop) {
    var to = end ? 'projects' : 'landing';
    var mob = !isD && !still() && ((J && J.m) || (end ? mode === 'landing' : mode === 'projects' && window.scrollY < 40));
    if (mob) { /* phones and tablets: MOBILE, the y move */
      if (J && J.running && J.end === end) return;
      if (!J) { if (to === mode) return; J = { anims: mBuild(!!end), end: end, running: false, m: 1 }; J.anims[0].onfinish = jDone; if (!end) J.anims.forEach(function (a) { a.currentTime = MDUR; }); }
      if (end && !pop && mode === 'landing') phoneIntro(); /* THE LINE ON A PHONE: over the journey, which runs underneath */
      if (!pop) { if (end) { history[goVia ? 'replaceState' : 'pushState']({ w05: 'projects' }, '', '/projects'); goVia = false; } else if (location.pathname !== '/') history.pushState({ w05: 'landing' }, '', '/'); }
      J.end = end; J.pop = !!pop; J.user = true; J.running = true; travelling = J;
      travel(true);
      J.anims.forEach(function (a) { a.playbackRate = end ? 1 : -1.1; a.play(); });
      requestAnimationFrame(function () { document.addEventListener('keydown', onKey, true); });
      return;
    }
    if (end && mode === 'landing' && isD && still()) setView('map'); /* reduced motion and the pause open on the Map too (no arrival sequence) */
    if (!isD || still()) { /* reduced motion, the site's pause, and phones deep in the gallery: the 200 ms crossfade */
      if (to === mode && !J) return;
      if (!pop) history.pushState({ w05: to }, '', end ? '/projects' : '/');
      lock(true); crossfade(to, function () { lock(false); arrived = performance.now(); focusHeading(); }); return;
    }
    if (J && J.running && J.end === end) return;
    if (end && mode === 'landing') { setView('map'); mapIntro(mapOn ? DUR_M : 0); } /* the centred line once the camera has settled */ /* View Projects lands on the Map first (owner, 2026-12-16: "I want map view opened first"; was the Grid), the Grid where the Map does not fit; Scenes from its toggle */
    /* TO OR FROM THE GRID, NO JOURNEY (owner, 2026-12-16: "for a split second, i see the projects in orbit. Kill that"):
       the journey ends on the Scenes' orbit, which showed for its 1.15s before the Grid faded in over it. Between the
       Landing and the Grid it is now the 200ms crossfade, the Grid at full strength under the grade (w05-gnow, no fade) */
    if (grid && view === 'grid' && !mapOn && !(J && J.running) && to !== mode) { /* the List only: the Map is reached by the camera (owner, 2026-12-16) */
      if (!pop) { if (end) { history[goVia ? 'replaceState' : 'pushState']({ w05: 'projects' }, '', '/projects'); goVia = false; } else if (location.pathname !== '/') history.pushState({ w05: 'landing' }, '', '/'); }
      var Hx = H5(); Hx.classList.add('w05-gnow'); lock(true);
      /* home from the Grid (owner, 2026-12-16: "when i click back to home it shows a blank screen"): Projects at rest is
         the journey held at its end (jRest), which keeps the Landing copy faded out; the crossfade left it held, so the
         Landing came back as the city alone. Reaching the Landing now releases it, as jDone does */
      crossfade(to, function () { Hx.classList.remove('w05-gnow');
        if (!end && J && !J.running) { J.anims.forEach(function (a) { a.cancel(); }); J = null; rest(); trafficRun(); }
        lock(false); arrived = performance.now(); focusHeading(); }); return;
    }
    if (!J) { if (to === mode) return; J = { anims: jBuild(), end: end, running: false }; J.anims[0].onfinish = jDone; }
    else if (!J.running && to === mode) return;
    /* the route moves at the start (Back mid-move then reverses this same journey) */
    if (!pop) { if (end) { history[goVia ? 'replaceState' : 'pushState']({ w05: 'projects' }, '', '/projects'); goVia = false; } else if (location.pathname !== '/') history.pushState({ w05: 'landing' }, '', '/'); }
    J.end = end; J.pop = !!pop; J.user = true; J.running = true; travelling = J;
    travel(true); if (end) placeArt();
    J.anims.forEach(function (a) { a.playbackRate = end ? 1 : -1.1; a.play(); });
    requestAnimationFrame(function () { document.addEventListener('keydown', onKey, true); }); /* armed a frame later: the key that started it cannot skip it */
  }
  function skip() { if (J && J.running) J.anims.forEach(function (a) { a.finish(); }); }
  function go(to) { jGo(to === 'projects' ? 1 : 0); }
  window.addEventListener('popstate', function () {
    if (!W05.on) return;
    if (location.hash && location.hash.charAt(1) === '/') return; /* hash routes belong to the router */
    var end = W05.isProjects() ? 1 : 0;
    if ((J && J.running) || (end ? 'projects' : 'landing') !== mode) jGo(end, true);
  });

  /* ---------------------------------------------------------------- the inputs
     Desktop Landing: a deliberate wheel gesture (60 px), ArrowDown / PageDown, or a swipe up on a touch desktop (60 px)
     starts the journey; nothing is scrubbed. During a journey wheel and touch are swallowed. Desktop Projects: one wheel
     gesture steps one project; the rest of the gesture that ended a journey is swallowed; there is no wheel-up exit (the
     name, "Introduction" and Back go home). Phones and tablets: native scrolling, pages change only by explicit controls. */
  var wacc = 0, wstep = false, wlast = 0, wquiet = 0, ty0 = null, tx0 = 0, tdone = false;
  /* LIGHT WORK (2026-12-19): where assets/vf/lw.js draws the page (the Landing, About) this composition sits hidden under
     it, so its inputs stand down: no wheel, swipe or key starts the journey, and the cars stop. */
  function lw() { return !!(window.LW && window.LW.on); }
  function free() { return W05.on && !lw() && !document.getElementById('vf-loading'); }
  function onWheel(e) {
    if (!W05.on || !isD || lw()) return;
    var now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (now - wlast > 200) { wquiet = now; wacc = 0; wstep = false; } /* a new gesture after 200 ms of wheel silence */
    wlast = now;
    if (!free()) { if (mode === 'landing') e.preventDefault(); return; }
    if (J && J.running) { e.preventDefault(); return; }
    if (mode === 'landing') { e.preventDefault(); if (wstep || e.ctrlKey) return; wacc += dy; if (wacc > 60) { wstep = true; jGo(1); } return; }
    if (mode === 'projects') {
      if (view === 'grid' || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); if (wquiet < arrived || wstep) return;
      wacc += dy; if (Math.abs(wacc) >= 24) { wstep = true; orbitStep(wacc > 0 ? 1 : -1); }
    }
  }
  function onTouchStart(e) { tdone = false; ty0 = e.touches.length === 1 ? e.touches[0].clientY : null; tx0 = ty0 === null ? 0 : e.touches[0].clientX; }
  function onTouchMove(e) {
    if (!W05.on || !isD || ty0 === null || lw()) return;
    if (J && J.running) { e.preventDefault(); return; }
    if (mode !== 'landing' || !free()) return;
    var t = e.touches[0], dy = ty0 - t.clientY; e.preventDefault();
    if (!tdone && dy > 60 && dy > Math.abs(t.clientX - tx0)) { tdone = true; jGo(1); }
  }
  function onTouchEnd() { ty0 = null; }
  function onScrollKey(e) {
    if (!free() || !isD || e.altKey || e.ctrlKey || e.metaKey || (J && J.running)) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var bodyT = !t || t === document.body || t === document.documentElement;
    if (mode === 'projects' && view === 'orbit' && bodyT) {
      if (e.key === 'PageDown' || e.key === 'ArrowDown') { e.preventDefault(); orbitStep(1); }
      else if (e.key === 'PageUp' || e.key === 'ArrowUp') { e.preventDefault(); orbitStep(-1); }
      return;
    }
    if (mode === 'landing' && (e.key === 'PageDown' || e.key === 'ArrowDown')) { e.preventDefault(); jGo(1); }
  }

  /* TOUCH WITHOUT DESKTOP ARTEFACTS (owner, 2026-12-01 addendum: hover treatments stuck on after a tap, rectangular
     outlines on tapped controls). On a device whose primary input cannot hover, every :hover rule in the page's own
     stylesheets (the mounted board's included) is moved inside @media (hover: hover), so a tap never leaves one
     applied; every plain :focus rule becomes :focus-visible, so a tap or a programmatic focus (the menu returning focus,
     a heading after a journey) draws nothing while a real keyboard - an external one, switch access - still gets its
     ring. The boards are not edited; this runs once per page, over rules already parsed. */
  function touchClean() {
    var mq = false; try { mq = matchMedia('(hover: none)').matches; } catch (e) {} if (!mq || touchClean.done) return; touchClean.done = true;
    var walk = function (ss) {
      var rules; try { rules = ss.cssRules; } catch (e) { return; } if (!rules) return;
      for (var i = rules.length - 1; i >= 0; i--) {
        var r = rules[i], sel = r.selectorText;
        if (r.type === 4 && !/hover/.test(r.conditionText || (r.media && r.media.mediaText) || '')) { walk(r); continue; } /* inside @media too */
        if (!sel || r.type !== 1) continue;
        var css = r.style.cssText; if (!css) continue;
        if (/:hover/.test(sel)) { try { ss.deleteRule(i); ss.insertRule('@media (hover: hover) { ' + sel + ' { ' + css + ' } }', i); } catch (e) {} }
        else if (/:focus(?![-\w])/.test(sel)) { try { ss.deleteRule(i); ss.insertRule(sel.replace(/:focus(?![-\w])/g, ':focus-visible') + ' { ' + css + ' }', i); } catch (e) {} }
      }
    };
    [].forEach.call(document.styleSheets, walk);
    H5().classList.add('w05-touch');
  }

  /* ---------------------------------------------------------------- mount */
  W05.active = function (theme, k) { return theme === 'dark' && k === 'landing'; };
  W05.range = function () { return (window.innerWidth < 1170 || window.innerHeight < 731) ? 'm' : 'd'; };
  W05.progress = function () { return J ? +(J.anims[0].currentTime / (J.anims.D || DUR)).toFixed(3) : (mode === 'projects' ? 1 : 0); }; /* read-only, for tests and tooling */
  /* tooling: hold the journey at progress p (0-1) for frame-by-frame inspection; any input or intent resumes it */
  W05.poseAt = function (p) { if (!W05.on || still() || !isD) return false; if (!J) { J = { anims: jBuild(), end: 1, running: false }; J.anims[0].onfinish = jDone; }
    H5().setAttribute('data-w05', 'travel'); placeArt(); J.anims.forEach(function (a) { a.pause(); a.currentTime = p * (J.anims.D || DUR); }); return true; };
  W05.isProjects = function () { return /\/projects\/?$/.test(location.pathname); };
  W05.mount = function (c, opt) {
    host = c.el; root = host.querySelector('.root'); if (!root) return;
    isD = opt.RG !== 'm'; ver = opt.ver || '';
    if (isD) H5().setAttribute('data-w05-d', ''); else H5().removeAttribute('data-w05-d');
    var W = window.innerWidth; narrow = !(W >= 1024 && W > window.innerHeight); phone = W < 600;
    M = window.W05_META; if (!M) return;
    W05.on = true;
    mode = opt.projects ? 'projects' : 'landing';
    buildWorld(mode === 'projects');
    buildHero(); buildProjects();
    setMode(mode);
    var relayout = function () { if (travelling) return; layoutHero(); lcLift(); if (isD || mode !== 'projects' || innerWidth !== mW || !cur) rest(); /* phones: a toolbar show / hide never moves the camera */ galleryPlinths(); if (mode === 'landing') trafficView(); };
    relayout();
    /* the Landing at once, on a tab's first visit too (owner, 2026-12-16: "I want immediately the landing page to appear
       when someone opens my portfolio"): its centred line now plays on the way to the Map (mapIntro); was opening() */
    if (mode === 'landing') opening(true); /* every other Landing: the headline's two steps only (owner, 2026-12-16); none under reduced motion or the pause (start() ends at once) */
    window.addEventListener('resize', function () { clearTimeout(relayout.t); relayout.t = setTimeout(relayout, 120); clearTimeout(mapLayout.t); mapLayout.t = setTimeout(function () { if (mapOn && !mapOK()) setView('grid'); else if (mapOn) mapLayout(); segSync(); }, 120); });
    /* Projects chosen on About or a case study (W05.projectsNav): the Landing paints, then the same journey plays */
    var goP = null; try { goP = sessionStorage.getItem('w05-go'); sessionStorage.removeItem('w05-go'); } catch (e) {}
    if (goP === 'projects' && mode === 'landing') {
      goVia = true;
      var goNow = function () { setTimeout(function () { if (mode === 'landing' && !J) go('projects'); }, 350); };
      try { document.fonts.ready.then(goNow); } catch (e) { goNow(); }
    }
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true }); window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onScrollKey);
    try { document.fonts.ready.then(relayout); } catch (e) {}
    touchClean(); setTimeout(touchClean.again = function () { touchClean.done = false; touchClean(); }, 1500); /* again once the board's late styles are in */
    setTimeout(relayout, 450); setTimeout(relayout, 1600); /* after vf2Fit and the board's own placement */
    /* the phone / narrow gallery only (app.js builds .vf-gal for that board alone): on desktop this observer saw every
       style write of the journey (each frame) and of the Orbit's FLIP, to place plinths that do not exist there */
    if (!isD) try { new MutationObserver(function () { clearTimeout(relayout.m); relayout.m = setTimeout(galleryPlinths, 80); }).observe(root, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
    /* the view: the Grid first (owner, 2026-12-16: "show grid view first before showing the scene version"; replaced
       the Scenes default), the Scenes only for ?view=scenes or a visitor coming back to the Scenes they left for a case
       study; and the Grid the visitor left, at its scroll (handoff M-16: back to the origin view) */
    if (mode === 'projects' && grid) { var gv = true, gr = null; /* the Scenes are dropped from the desktop (owner, 2026-12-16): their code stays, unused; ?view=scenes and a return to them open the Map (was !/[?&]view=scenes\b/) */
      var gm = !/[?&]view=grid\b/.test(location.search);   /* the Map first, unless the address asks for the Grid */
      try { if (sessionStorage.getItem('w05-gret') === '1') { var sv = sessionStorage.getItem('w05-view'); if (sv === 'grid') { gr = +sessionStorage.getItem('w05-gy') || 0; gm = false; } else if (sv !== 'map') gv = true; } sessionStorage.removeItem('w05-gret'); } catch (e) {}
      /* the first Grid at full strength at once (w05-gnow, no fade): its .24s fade let the Scenes' orbit show through for
         a split second on every arrival (owner, 2026-12-16: "for a split second, i see the projects in orbit. Kill that") */
      if (gv) { var Hg = H5(); Hg.classList.add('w05-gnow'); setView(gm ? 'map' : 'grid'); requestAnimationFrame(function () { requestAnimationFrame(function () { Hg.classList.remove('w05-gnow'); }); }); if (gr) setTimeout(function () { grid.scrollTop = gr; }, 60); } else setView('orbit'); }
    if (mode === 'projects') { try { var y = sessionStorage.getItem('w05-y'); if (y != null) { sessionStorage.removeItem('w05-y'); setTimeout(function () { window.scrollTo(0, +y); }, 60); } } catch (e) {} }
    /* leaving Projects for a case study: remember where the visitor was, so "← Projects" restores it */
    root.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"], a[href^="./#/"], a[href^="/texcivic/"]'); if (a && mode === 'projects') { try { sessionStorage.setItem('w05-y', String(window.scrollY)); sessionStorage.setItem('w05-ret', '1');
      var oi = orbitIdx(); if (isD && oi.i >= 0) sessionStorage.setItem('w05-sel', oi.li[oi.i].getAttribute('data-n') || ''); } catch (x) {} } }, true);
    /* BACK to Projects on desktop (owner, 2026-12-02: "preserving their previous project selection"): the Orbit opens on
       the project the visitor left from, only when they came back with Back (app.js sets window.__vfBack) */
    if (isD && mode === 'projects') { try { var sn = sessionStorage.getItem('w05-sel'); sessionStorage.removeItem('w05-sel');
      if (sn && window.__vfBack) setTimeout(function () { var o = orbitIdx(); o.li.forEach(function (l) { if (l.getAttribute('data-n') === sn) { var b = l.querySelector('.ix'); if (b && !b.hasAttribute('aria-current')) b.click(); } }); }, 120); } catch (x) {} }
  };
  /* THE NAME GOES HOME (owner, 2026-12-01). The header name, "Sarthak Sahoo / ସାର୍ଥକ ସାହୁ", leads to the Landing from every
     page. Where the boards made it a #top or ./ link it becomes a link to /; where they set it as plain text (the phone
     Landing / Projects signature, the phone About) its contents are wrapped in one. On the 05W Landing and Projects it
     goes home in place, through the same journey as Back (no reload, nothing restarts); from About and the case
     studies - hash routes the router loads - it is a full load flagged as the site's own, so the theme holds and the
     Loading does not replay. Keyboard and touch work as for any link. */
  W05.home = function (c) {
    var host = c && c.el; if (!host) return;
    [].forEach.call(host.querySelectorAll('header a.idn, header a.id, header .sigw, header span.idn').length ? [].slice.call(host.querySelectorAll('header a.idn, header a.id, header .sigw, header span.idn')).concat([].slice.call(document.querySelectorAll('a.vf-home'))) : document.querySelectorAll('a.vf-home'), function (e) {
      var a = e.tagName === 'A' ? e : e.closest('a');
      if (!a) {
        var box = e.tagName === 'SPAN' && e.parentNode && e.parentNode.tagName === 'DIV' ? e.parentNode : e;
        a = document.createElement('a'); a.className = 'w05-home';
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
      }
      if (a.__w05home) return; a.__w05home = true;
      a.setAttribute('href', '/'); if (!a.classList.contains('vf-home')) a.setAttribute('aria-label', 'Sarthak Sahoo, home');
      /* BACK TO HOME, LEFT OF THE NAME (owner, 2026-12-16: "there should be a back to home which takes the user back to
         the landing page, it should be located to the left of my name. Also clicking on sarthak sahoo should take me back
         to the landing"): every header name (not the phone menu's) gets a "Back to home" link just before it, going home
         exactly as the name does (wire() below). Hidden on the Landing itself (w05.css), and an arrow alone on a narrow
         phone, still named "Back to home" for screen readers. */
      var lnk = [a];
      if (a.closest('header') && !a.closest('#mnp') && /sarthak/i.test(a.textContent) && !(a.previousElementSibling && a.previousElementSibling.classList.contains('w05-back'))) {
        var bk = document.createElement('a'); bk.className = 'w05-back'; bk.href = '/'; bk.setAttribute('aria-label', 'Back to home');
        bk.innerHTML = '<span aria-hidden="true">\u2190</span><span class="w05-backt"> Back to home</span>';
        a.parentNode.insertBefore(bk, a); lnk.push(bk);
      }
      lnk.forEach(function (a) { a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
        var mp = document.getElementById('mnp'), mx = document.getElementById('mnx'); if (mp && !mp.hidden && mx && a.closest('#mnp')) mx.click(); /* the menu's Home: the sheet closes first */
        if (W05.on && mode) { ev.preventDefault(); ev.stopImmediatePropagation(); if (mode !== 'landing') go('landing', true); else window.scrollTo(0, 0); return; }
        try { sessionStorage.setItem('vf-internal', '1'); } catch (x) {}
      }, true); });
    });
  };
  /* PROJECTS FROM EVERY PAGE PLAYS THE JOURNEY (owner, 2026-12-01 follow-up: "clicking on projects still doesn't start
     the transition animation"). The journey ran only from the Landing: About's header and phone menu still pointed at
     the pre-05W #/projects page (the old card grid), and a case study's header Projects loaded /projects directly. Every
     header and menu "Projects" on About and the case studies now goes home flagged (w05-go, consumed once by
     W05.mount), and the Landing, once painted, plays the same journey as View Projects. The case studies' back links
     ("All projects") still return straight to /projects, where the visitor left it. */
  W05.projectsNav = function (c) {
    var host = c && c.el; if (!host) return;
    [].forEach.call(host.querySelectorAll('header a, nav a, .mnav a, a.mni, a[href="./#projects"], a[href="#projects"], a[href="./#/projects"]'), function (a) {
      var hr = a.getAttribute('href') || '';
      if (a.__w05pj || !(/^\s*projects\s*$/i.test(a.textContent) || /^(\.\/)?#\/?projects$/.test(hr)) || a.closest('.w05-seg') || a.classList.contains('back') || a.classList.contains('al')) return;
      a.__w05pj = true; a.setAttribute('href', '/projects');
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
        ev.preventDefault(); ev.stopImmediatePropagation();
        try { sessionStorage.setItem('vf-internal', '1'); sessionStorage.setItem('w05-go', 'projects'); } catch (x) {}
        location.href = '/';
      }, true);
    });
  };
  /* case studies (handoff M-16) are unchanged apart from global navigation: their own "All projects" links (the back link, the index
     link between prev/next, and the header's Projects) lead to the one Projects address, /projects, instead of the
     Landing's #/projects anchor. No extra control is added (an earlier floating back pill duplicated "All projects"
     and sat on the phone's phase pill). */
  W05.caseNav = function (c) {
    var ls = document.querySelectorAll('#vf a.back, #vf .pn a.al, #vf header.nav nav a'), i;
    for (i = 0; i < ls.length; i++) if (/(^|\/)(\.\/)?(#\/projects)?$/.test(ls[i].getAttribute('href') || '')) {
      ls[i].setAttribute('href', '/projects');
      /* a path change is a full load: flag it as the site's own, like app.js's internalReload, so the chosen theme
         holds and the Loading does not replay */
      ls[i].addEventListener('click', function () { try { sessionStorage.setItem('vf-internal', '1'); } catch (e) {} });
    }
  };
})();
