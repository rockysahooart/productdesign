/* LIGHT WORK + WELCOME HOME (owner-approved for development 2026-12-19; Figma bPL6MGssvoxu8FVo2wGaRU, page
   "HANDOFF · Light work + Welcome home" 1335:2: every final frame at 1440 and 402 with a spec card per section).

   WHERE IT RUNS. The Landing (/) and About (#/about). Loaded in the head, before first paint, so html.lw hides the
   board the router still mounts underneath (assets/vf/app.js): the case studies, /projects and the scene engine read
   that board, so it stays, hidden and inert. Every other page is untouched. Route changes are full loads (the router's
   internalReload), so the choice is made once, here.

   ES5, no build step, nothing fetched from outside (the Listening card's Worker is app.js's own). */
(function () {
  'use strict';
  var H = document.documentElement;
  var path = location.pathname, hash = location.hash;
  var landing = (path === '/' || path === '/index.html') && !/^#\//.test(hash);
  var about = /^#\/about(\/|$)/.test(hash);
  /* ABOUT ONLY (owner, 2026-12-21: "go back to how the portfolio used to be before the whole concept shift… keep the new
     illustration page… and the new about me experience"): the Landing is the board's own again (the city and "I'm Rocky"),
     so Light work draws About alone, the room and its boarding pass. The Landing code below stays, unused (landing is
     never set); the flight home starts from the Light work Landing only, so About now opens on the room directly. The
     boarding pass reads From Wherever you were (was From Home, and before that From The map; owner, 2026-12-21:
     "instead of saying home on the boarding pass on the about me page, say \"wherever you were\""). */
  landing = false;
  if (!about) return;
  var LW = window.LW = { on: true, page: 'about' };
  H.classList.add('lw', 'lw-' + LW.page);

  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function still() { return RM || H.classList.contains('vf-still'); }
  function el(t, c, p, html) { var e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function narrow() { return innerWidth < 900; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var CAL = 'https://calendly.com/rockysahooart/30min', CV = '/Sarthak-Sahoo-Product-Designer.pdf?v=f4b26207';
  /* Illustration is the site's own page (2026-12-20, illustration/index.html; was the Framer site in a new tab) */
  var ILLO = '/illustration/', MUSIC = 'https://soundcloud.com/rocky-sahoo';

  /* THE PROJECTS THE MAP KNOWS, in the protected order (owner, 2026-12-15: Carry, TexCivic, SBL, OptiFlow, then the
     rest; the handoff frames list SBL first, the ground rules keep the order). Carry, TexCivic and SBL carry the
     handoff's own panel copy (Figma 1335:260, 1335:373, 1335:486). OptiFlow, Craigslist cars and Scale have no panel in
     the handoff: their lines are the site's own words (the FAQ's "I designed for ..." answers in assets/vf/faq.js and
     each project's summary in app.js MSHORT), for the owner to rewrite. f / d name the map layers (assets/vf/lw/map.js):
     designed for / reaches downstream. n is the project's number in the scene engine (app.js SC). */
  var P = [
    { k: 'carry', n: '02', sw: 'Carry', name: 'Carry', f: 'carry_f', d: 'carry_d', href: '/#/carry',
      made: 'patients getting ready for their appointments.', felt: 'their care teams.',
      sum: 'A tool that helps patients prepare for and remember their medical appointments. In beta.' },
    { k: 'tex', n: '11', sw: 'TexCivic', name: 'TexCivic', f: 'tex_f', d: 'tex_d', href: '/texcivic/',
      made: 'Texans looking for the bills that affect them.', felt: 'everyone in Texas the state’s laws reach.',
      sum: 'A public guide that shows Texans which state bills affect them, in plain language, with the official record one click away.' },
    { k: 'sbl', n: '08', sw: 'SBL · PNC', name: 'Securities-Based Lending', f: 'sbl_f', d: 'sbl_d', href: '/#/sbl',
      made: 'bankers at PNC.', felt: 'the clients behind large, investment-backed loans.',
      sum: 'Centralizing a securities-based lending platform, so bankers and clients see one picture of the loan.', note: 'Designed in Dallas.' },
    { k: 'opt', n: '04', sw: 'OptiFlow', name: 'OptiFlow', f: 'opt_f', d: null, href: '/#/optiflow',
      made: 'billing reviewers.', felt: 'billing operations, and the engineers who read the corrections.',
      sum: 'With a design lead, I designed how reviewers correct AI-tagged billing documents.' },
    { k: 'cl', n: '01', sw: 'Craigslist cars', name: 'Craigslist cars', f: 'cl_f', pot: 1, d: null, href: '/#/craigslist',
      made: 'people looking for a used car on their phone.', felt: null,
      sum: 'In a paid challenge, I redesigned how Craigslist’s iPhone app finds used cars nearby.' },
    { k: 'scale', n: '10', sw: 'Scale', name: 'Scale', f: 'scale_f', pot: 1, d: null, href: 'https://github.com/rockysahooart/underground-mvp', ext: 1,
      cta: 'See the project', made: 'music teachers and the students who book them.', felt: null,
      sum: 'I’m designing and building a marketplace where students book music teachers.' }
  ];
  LW.projects = P;

  /* ================================================================ THE MAP
     One dot grid across the US, Canada and southern-to-central Mexico (assets/vf/lw/map.js, sampled from the Figma
     layers). Three colours: grey (everyone), amber (reaches downstream, the most numerous), yellow (designed for, at real
     sites, with a soft glow). Turning a project on updates the map in place: each dot eases from its old colour to its
     new one, and the view eases to the new frame. It does not move under the pointer (owner, 2026-12-20: "remove the tap and
     drag or hold and drag on the map"; it could be dragged, mouse on desktop, press and drag on a phone). */
  /* Phones use the coarse grid of the Figma phone map ("phone map · all layers, coarse grid"): every 2 x 2 block of
     the fine grid becomes one dot, lit if any of its four is. */
  var MAPS = {};
  function mapData(coarse) {
    var key = coarse ? 'c' : 'f'; if (MAPS[key]) return MAPS[key];
    var D = window.LW_MAP; if (!D) return null;
    var xs = [], ys = [], cell = [], r = D.runs, i, c, k;
    for (i = 0; i < r.length; i += 3) for (c = 0; c < r[i + 2]; c++) cell.push([r[i + 1] + c, r[i]]);
    var N0 = cell.length, L0 = {};
    Object.keys(D.L).forEach(function (n) { var s = atob(D.L[n]), b = new Uint8Array(N0);
      for (var j = 0; j < N0; j++) b[j] = (s.charCodeAt(j >> 3) >> (j & 7)) & 1; L0[n] = b; });
    /* MORE OF THE PEOPLE IT WAS MADE FOR (owner, 2026-12-20: "there needs to be more direct users when downstream isn't
       turned on, even when a certain project is selected… quadruple and disperse the current amount more"). The sampled
       sites were 209 dots of 17,954, too few to read. Each designed-for dot (real and every <k>_f) gains three more on
       land 4 to 22 cells away ("disperse even more"), at angles and distances seeded by the site itself, so a site scatters the same way at rest
       and with its project on. Downstream layers are untouched; map.js keeps the sampled sites as they are. */
    var idx = new Int32Array(D.R * D.C).fill(-1);
    for (k = 0; k < N0; k++) idx[cell[k][1] * D.C + cell[k][0]] = k;
    /* TEXCIVIC STAYS IN TEXAS (owner, 2026-12-20: "would texascivic affect people outside of texas… ok be factual"): its
       added dots may only land on Texas, the cells of its own drawn layers (tex_d covers the state, tex_f the sites), so
       the scatter near the state line no longer crosses into Oklahoma, New Mexico or Louisiana. */
    var TX = null;
    if (L0.tex_d && L0.tex_f) { TX = new Uint8Array(N0); for (k = 0; k < N0; k++) TX[k] = L0.tex_d[k] || L0.tex_f[k] ? 1 : 0; }
    Object.keys(L0).forEach(function (n) {
      if (!/_f$|^real$/.test(n)) return;
      var a = L0[n], o = a.slice(), only = n === 'tex_f' ? TX : null;
      for (var j = 0; j < N0; j++) {
        if (!a[j]) continue;
        var sd = (j * 2654435761) >>> 0 || 1, put = 0;
        for (var t = 0; t < 24 && put < 3; t++) {
          sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0;
          var ang = (sd % 3600) / 3600 * 6.2832, rad = 4 + ((sd >>> 12) % 19);
          var cc = cell[j][0] + Math.round(Math.cos(ang) * rad), rr = cell[j][1] + Math.round(Math.sin(ang) * rad);
          if (cc < 0 || rr < 0 || cc >= D.C || rr >= D.R) continue;
          var q = idx[rr * D.C + cc]; if (q < 0 || o[q] || (only && !only[q])) continue;
          o[q] = 1; put++;
        }
      }
      L0[n] = o;
    });
    /* OPTIFLOW IN CALIFORNIA AND AUSTIN (owner, 2026-12-20: "optiflow should have more dispersed around california and
       austin"). Added to the brief's north-east and north Texas sites, which stay: dots scattered 1 to 10 cells around
       the Bay Area, Sacramento, Fresno, Los Angeles, San Diego and Austin, placed by grid cell (read off the map's own
       coast and the TexCivic sites), on land only, and in real too so the Landing at rest shows them. */
    (function () {
      var of = L0.opt_f, re = L0.real, sd = 2463534242;
      [[45, 78, 22], [48, 74, 12], [50, 85, 14], [52, 94, 24], [55, 99, 12], [117, 116, 30]].forEach(function (c) {
        for (var t = 0, put = 0; t < c[2] * 8 && put < c[2]; t++) {
          sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0;
          var ang = (sd % 3600) / 3600 * 6.2832, rad = 1 + ((sd >>> 12) % 10);
          var cc = c[0] + Math.round(Math.cos(ang) * rad), rr = c[1] + Math.round(Math.sin(ang) * rad);
          if (cc < 0 || rr < 0 || cc >= D.C || rr >= D.R) continue;
          var q = idx[rr * D.C + cc]; if (q < 0 || of[q]) continue;
          of[q] = 1; if (re) re[q] = 1; put++;
        }
      });
    })();
    /* MAJOR CITIES (owner, 2026-12-20: "major cities should have more dispersed and clustered dots… miami, ny, chicago,
       milwaukee, phoenix, vegas, la, san francisco (the most), irving, dfw, dallas, houston"). Each city is a dense core
       with a halo that thins out to 14 cells (distance drawn as 14 x u^1.7), its size the owner's order: San Francisco
       most. Cells come from a fit of the grid to seven landmarks read off its own coast and lakes (San Diego, Seattle,
       the Florida tip, the foot of Lake Michigan, Brownsville, Boston, Duluth; within about 3 cells of each). real (at
       rest) gets every city; a project gets a city only where it already has people within 22 cells, so TexCivic gets
       Dallas, Fort Worth, Irving and Houston, OptiFlow California and Austin. A city scatters the same way in both. */
    var CITY = [[43, 74, 90], [53, 91, 55], [186, 65, 50], [120, 105, 30], [121, 105, 26], [119, 105, 24], [125, 116, 40],
      [144, 69, 38], [144, 64, 20], [176, 128, 34], [72, 98, 28], [64, 86, 24], [117, 114, 24]];
    var base = {}; Object.keys(L0).forEach(function (n) { base[n] = L0[n].slice(); });
    CITY.forEach(function (ct, ci) {
      Object.keys(L0).forEach(function (n) {
        if (!/_f$|^real$/.test(n)) return;
        if (n !== 'real') { var near = false, b0 = base[n];
          for (var j = 0; j < N0 && !near; j++) if (b0[j] && Math.abs(cell[j][0] - ct[0]) <= 22 && Math.abs(cell[j][1] - ct[1]) <= 22) near = true;
          if (!near) return; }
        var lay = L0[n], sd = (ci + 1) * 2654435761 >>> 0;
        for (var t = 0, put = 0; t < ct[2] * 6 && put < ct[2]; t++) {
          sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0;
          var ang = (sd % 3600) / 3600 * 6.2832, rad = 14 * Math.pow(((sd >>> 12) % 1000) / 1000, 1.7);
          var cc = ct[0] + Math.round(Math.cos(ang) * rad), rr = ct[1] + Math.round(Math.sin(ang) * rad);
          if (cc < 0 || rr < 0 || cc >= D.C || rr >= D.R) continue;
          var q = idx[rr * D.C + cc]; if (q < 0 || (n === 'tex_f' && TX && !TX[q])) continue; /* TexCivic stays in Texas */
          if (!lay[q]) lay[q] = 1; put++;
        }
      });
    });
    /* POTENTIAL USERS (owner, 2026-12-20: "when scale and craigslist are switched on add thousands of dots dispersed, and
       make it say (potential users)"). Neither has users to map yet (Craigslist cars was a paid challenge, Scale is being
       built), so each gets its own layer of the people it is for, marked as potential wherever it shows: about one land
       cell in eight across the country, denser within 14 cells of the major cities, seeded per project. They stay out of
       real, so the Landing at rest still shows only people who used the work. */
    [['cl_f', 99991], ['scale_f', 7919]].forEach(function (pp) {
      var o = new Uint8Array(N0), sd = pp[1] >>> 0;
      for (var j = 0; j < N0; j++) {
        var pr = 0.11, cx0 = cell[j][0], cy0 = cell[j][1];
        for (var c = 0; c < CITY.length; c++) { var dx = cx0 - CITY[c][0], dy = cy0 - CITY[c][1], dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < 14) pr = Math.max(pr, 0.11 + 0.34 * (1 - dd / 14)); }
        sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0;
        if ((sd % 10000) / 10000 < pr) o[j] = 1;
      }
      L0[pp[0]] = o;
    });
    var L = {}, N;
    if (!coarse) { for (k = 0; k < N0; k++) { xs.push(D.O + cell[k][0] * D.P); ys.push(D.O + cell[k][1] * D.P); } N = N0; L = L0; }
    else {
      var at = {}, map = new Int32Array(N0);
      for (k = 0; k < N0; k++) { var q = (cell[k][0] >> 1) + ',' + (cell[k][1] >> 1);
        if (at[q] == null) { at[q] = xs.length; xs.push(D.O + ((cell[k][0] >> 1) * 2 + 0.5) * D.P); ys.push(D.O + ((cell[k][1] >> 1) * 2 + 0.5) * D.P); }
        map[k] = at[q]; }
      N = xs.length;
      /* yellow if any of the four is (the sites are few); amber if two are, so the coarse grid keeps the fine one's density */
      Object.keys(L0).forEach(function (n) { var b = new Uint8Array(N), a = L0[n], need = /_f$|^real$/.test(n) ? 1 : 2;
        for (var j = 0; j < N0; j++) if (a[j]) b[map[j]]++;
        for (j = 0; j < N; j++) b[j] = b[j] >= need ? 1 : 0; L[n] = b; });
    }
    return (MAPS[key] = { N: N, x: new Float32Array(xs), y: new Float32Array(ys), L: L, P: coarse ? D.P * 2 : D.P, W: D.W, H: D.H });
  }
  /* colours: grey (the Figma layer's own grey and alpha), amber, yellow */
  /* QUIET AT REST (owner, 2026-12-20, agreeing to "start the map grey with a faint yellow, and light it up only when a
     project is turned on"): with no project on, the people are drawn faint (3, 4: the same yellow and amber at .4), so
     turning a project on is what lights the map; were full yellow and amber everywhere from the start */
  var COL = [[104, 116, 137, 0.62], [232, 168, 84, 1], [255, 224, 32, 1], [255, 224, 32, 0.4], [232, 168, 84, 0.42]];

  function Map(box, coarse) {
    var m = this, D = mapData(coarse); m.D = D; m.box = box;
    m.cv = el('canvas', '', box); m.cx = m.cv.getContext('2d');
    m.from = new Uint8Array(D.N); m.to = new Uint8Array(D.N); m.t = 1;
    m.v = { s: 1, x: 0, y: 0 }; m.v0 = null; m.v1 = null; m.vt = 1; m.dx = 0; m.dy = 0;
    m.raf = 0; m.size();
    /* no dragging (2026-12-20): a press that moves under 4px is still a tap (the phone lowers its sheet on one) */
    var st = null;
    box.addEventListener('pointerdown', function (e) { if (e.button) return; st = { x: e.clientX, y: e.clientY, dx: m.dx, dy: m.dy, moved: false, id: e.pointerId }; });
    box.addEventListener('pointermove', function (e) { if (!st || e.pointerId !== st.id) return; var ddx = e.clientX - st.x, ddy = e.clientY - st.y;
      if (!st.moved && Math.abs(ddx) + Math.abs(ddy) < 4) return;
      st.moved = true; });
    var up = function (e) { if (!st || e.pointerId !== st.id) return; var tap = !st.moved; st = null; box.classList.remove('is-drag'); if (tap && m.onTap) m.onTap(e); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  }
  Map.prototype.lim = function () { return [Math.max(120, this.W * 0.45), Math.max(120, this.H * 0.4)]; };
  Map.prototype.size = function () {
    var r = this.box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.dpr = d;
    this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    this.cv.style.width = r.width + 'px'; this.cv.style.height = r.height + 'px';
  };
  /* which colour each dot takes for a state: proj (or null: every project together), down (amber shown or not) */
  Map.prototype.cats = function (proj, down) {
    var D = this.D, a = new Uint8Array(D.N), f = proj ? (proj.f && D.L[proj.f]) : D.L.real, g = proj ? (proj.d && D.L[proj.d]) : D.L.down;
    for (var k = 0; k < D.N; k++) a[k] = f && f[k] ? (proj ? 2 : 3) : (down && g && g[k] ? (proj ? 1 : 4) : 0);
    return a;
  };
  Map.prototype.set = function (cats, view, instant) {
    var m = this, now = performance.now();
    /* the colours ease from wherever they are now */
    if (m.t < 1) { var e = ease(m.t); for (var k = 0; k < m.D.N; k++) if (m.from[k] !== m.to[k] && e > 0.5) m.from[k] = m.to[k]; }
    else m.from.set(m.to);
    m.to = cats; m.t = instant || still() ? 1 : 0; m.t0 = now;
    if (view) { m.v0 = { s: m.v.s, x: m.v.x, y: m.v.y }; m.v1 = view; m.vt = instant || still() ? 1 : 0; m.dx = m.dy = 0; if (m.vt === 1) m.v = view; }
    m.loop();
  };
  Map.prototype.loop = function () {
    var m = this; if (m.raf) return;
    var tick = function (now) {
      m.raf = 0; var go = false;
      if (m.t < 1) { m.t = Math.min(1, (now - m.t0) / 520); go = go || m.t < 1; }
      if (m.vt < 1) { m.vt = Math.min(1, (now - m.t0) / 640); var e = ease(m.vt);
        m.v = { s: m.v0.s + (m.v1.s - m.v0.s) * e, x: m.v0.x + (m.v1.x - m.v0.x) * e, y: m.v0.y + (m.v1.y - m.v0.y) * e }; go = go || m.vt < 1; }
      m.draw(); if (go) m.raf = requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
  };
  Map.prototype.draw = function () {
    var m = this, D = m.D, c = m.cx, d = m.dpr, v = m.v, s = v.s * d, ox = (v.x + m.dx) * d, oy = (v.y + m.dy) * d;
    var W = m.cv.width, Hh = m.cv.height, r = Math.max(0.8 * d, D.P * 0.38 * s), e = ease(m.t);
    c.clearRect(0, 0, W, Hh);
    /* dots are grouped by (from, to): nine paths at most, each one colour for this frame */
    /* WHERE THE GRID ENDS (owner, 2026-12-20: "no cut off on the map… where the cutoff happens, thats a good indicator
       of when the gradual fade to black and progressive blur should happen"). The grid stops in Canada along a straight
       line (its first row) and in Mexico along its last, so the land there ended in a hard ruled edge. Dots near those
       two lines now fade towards black and soften, a little more each step towards the line: five steps over the top
       fifth of the land and the bottom eighth. */
    /* each fade only over the stretch of coast the grid actually cuts: the x span of the land on its first row (Canada)
       and on its last (Mexico); was the whole width, which softened south Florida and the Texas Gulf coast too */
    var bx = m.lb || (m.lb = (function () { var b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], q;
      for (q = 0; q < D.N; q++) { b[0] = Math.min(b[0], D.y[q]); b[1] = Math.max(b[1], D.y[q]); }
      for (q = 0; q < D.N; q++) { if (D.y[q] <= b[0] + 0.5) { b[2] = Math.min(b[2], D.x[q]); b[3] = Math.max(b[3], D.x[q]); }
        if (D.y[q] >= b[1] - 0.5) { b[4] = Math.min(b[4], D.x[q]); b[5] = Math.max(b[5], D.x[q]); } }
      return b; })());
    /* SMOOTH, AND NO BLOCKS (owner, 2026-12-21: "fix rendering issues and make sure that the fade to black and the
       progressive blur are smooth"): the blur was the canvas filter (c.filter = 'blur()'), which Chrome paints through a
       layer the size of each path's box, so grey rectangles showed over Canada and Mexico; and five steps read as bands.
       Now sixteen steps on an eased curve: the dots fade to .06 at full size, a plain fade to black (owner, same day:
       "no need for the blur… just a gradual fade to black"), and nothing is blurred
       (blurred dots overlap into a fog that every browser drew as patches: the shadow-blur version in Safari, owner's
       screenshot 2026-12-21, and a gradient-disc version in Chrome). Was: EA [1, .72, .48, .28, .12], EB [0, .5, 1,
       1.8, 2.8] px of c.filter blur. */
    var bT = (bx[1] - bx[0]) * 0.2, bB = (bx[1] - bx[0]) * 0.125, NL = 16, EA = [1], EB = [1], j, z;
    for (j = 1; j <= NL; j++) { z = j / NL; z = z * z * (3 - 2 * z); EA.push(1 - 0.94 * z); EB.push(1); }
    var FX = (bx[1] - bx[0]) * 0.12, feather = function (px, a, b) { var t = Math.min(1, Math.max(0, (Math.min(px - a, b - px) + FX) / (2 * FX))); return t * t * (3 - 2 * t); };
    var paths = {}, k, x, y, key, lv, u;
    for (k = 0; k < D.N; k++) {
      x = D.x[k] * s + ox; y = D.y[k] * s + oy;
      if (x < -r || y < -r || x > W + r || y > Hh + r) continue;
      /* no seams at the ends of a cut (owner, same day: "no abrupt edges or corners"): each fade also eases in sideways
         over FX map units either side of where the cut starts and stops (was: full strength right up to the end of the
         span, then nothing, a vertical seam by Labrador and square corners) */
      u = Math.min(1 - (1 - Math.min(1, Math.max(0, (D.y[k] - bx[0]) / bT))) * feather(D.x[k], bx[2], bx[3]),
        1 - (1 - Math.min(1, Math.max(0, (bx[1] - D.y[k]) / bB))) * feather(D.x[k], bx[4], bx[5]));
      lv = u >= 1 ? 0 : Math.max(1, Math.min(NL, Math.ceil((1 - u) * NL)));
      key = (m.t >= 1 ? m.to[k] * 5 + m.to[k] : m.from[k] * 5 + m.to[k]) + lv * 25;
      (paths[key] || (paths[key] = [])).push(x, y);
    }
    var keys = Object.keys(paths).sort(function (a, b) { return (a % 5 === 2) - (b % 5 === 2); }); /* yellow last, on top */
    keys.forEach(function (key) {
      var L = (key / 25) | 0, k5 = key % 25, a = COL[(k5 / 5) | 0], b = COL[k5 % 5], q = m.t >= 1 ? 1 : e, pts = paths[key];
      var col = 'rgba(' + Math.round(a[0] + (b[0] - a[0]) * q) + ',' + Math.round(a[1] + (b[1] - a[1]) * q) + ',' + Math.round(a[2] + (b[2] - a[2]) * q) + ',' + ((a[3] + (b[3] - a[3]) * q) * EA[L]).toFixed(3) + ')';
      var glow = k5 % 5 === 2 && !L, i, rr = r * EB[L];
      c.fillStyle = col; c.shadowBlur = glow ? 5 * d * q : 0; c.shadowColor = glow ? 'rgba(255,214,77,.75)' : 'transparent';
      c.beginPath();
      for (i = 0; i < pts.length; i += 2) { c.moveTo(pts[i] + rr, pts[i + 1]); c.arc(pts[i], pts[i + 1], rr, 0, 6.2832); }
      c.fill();
    });
    c.shadowBlur = 0;
  };
  /* the frame that shows a box of map units [x0, y0, x1, y1] inside a rectangle of the window [l, t, w, h] */
  function fitBox(b, R, smin, smax) {
    var s = Math.min(R[2] / (b[2] - b[0]), R[3] / (b[3] - b[1]));
    if (smin) s = Math.max(s, smin); if (smax) s = Math.min(s, smax);
    return { s: s, x: R[0] + R[2] / 2 - (b[0] + b[2]) / 2 * s, y: R[1] + R[3] / 2 - (b[1] + b[3]) / 2 * s };
  }
  function litBox(proj) {
    var D = mapData(narrow()), f = proj.f && D.L[proj.f], g = proj.d && D.L[proj.d], b = [1e9, 1e9, -1e9, -1e9], n = 0;
    for (var k = 0; k < D.N; k++) if ((f && f[k]) || (g && g[k])) { n++; b[0] = Math.min(b[0], D.x[k]); b[1] = Math.min(b[1], D.y[k]); b[2] = Math.max(b[2], D.x[k]); b[3] = Math.max(b[3], D.y[k]); }
    return n ? b : null;
  }
  LW.Map = Map; LW.fitBox = fitBox; LW.litBox = litBox;

  /* ================================================================ THE LANDING */
  /* "I've made work lighter for bankers." The role names the direct users, the people each project was made for
     (owner's Concept 6 list, Figma 1297:239; 1.8 s each), each in its own colour, round and round (owner, 2026-12-20:
     "not supposed to be parenthesis… rotate between all the roles… in different colors"). Replaced: the word in
     brackets, in orange, once through, resting on bankers and stopping on the first interaction. Reduced motion and
     the site's pause get the first role at rest, a hidden tab waits (WCAG 2.2.2), and screen readers get the whole
     list in one sentence. The colours stay off the map's yellow (designed for) and amber (downstream), and each is 9.9:1 or more on #0A0A0C (owner, 2026-12-20: "legible and… stark contrast"). */
  var ROT = [['bankers', '#F7A56A'], ['billing teams', '#7CC4F2'], ['clinicians', '#8FD9AA'], ['patients', '#F4A3BF'],
    ['music teachers', '#C9B9FA'], ['car buyers', '#F0B77A'], ['Texans', '#6FD3CF']];

  function header(root, cur) {
    var hd = el('header', 'lw-hd', root);
    /* ONE HEADER ON THE PHONE (owner, 2026-12-20: "make nav consistent throughout on mobile, use the universal nav
       thats present in the case studies as the style for the universal nav on all pages"): below 900 the Landing and
       About wear the case studies' header (w05.css body::before, the boards' #mnb / #mnp): a grey card to the screen's
       top with 20px lower corners, ← Back to home before the name on every page but the Landing, SARTHAK SAHOO spaced
       caps with the Odia name in amber, a round two-line menu button that opens a full-screen sheet (lw.css). Was:
       "Sarthak Sahoo" in sentence case and ••• opening a popover. */
    if (cur === 'About') { var hb = el('a', 'lw-hback', hd, '<span aria-hidden="true">\u2190</span>'); hb.href = '/'; hb.setAttribute('aria-label', 'Back to home'); }
    var nm = el('a', 'lw-name', hd, 'Sarthak Sahoo<span class="lw-or" lang="or">\u0b38\u0b3e\u0b30\u0b4d\u0b25\u0b15 \u0b38\u0b3e\u0b39\u0b41</span>'); nm.href = '/';
    nm.setAttribute('aria-label', 'Sarthak Sahoo, home');
    var nav = el('nav', 'lw-nav', hd); nav.setAttribute('aria-label', 'Site');
    /* Illustration and Music back in the desktop header (owner, 2026-12-20: "what happened to illustration and music
       page on nav? add them"), in the site's order; they were only in the phone's ••• menu. Music opens SoundCloud. */
    [['Home', '/'], ['Projects', '/projects' /* the board's Projects page again, now the Landing is the board (was / , the map) */], ['Illustration', ILLO], ['Music', MUSIC, 1], ['About', '/#/about']].forEach(function (l) { var a = el('a', '', nav, l[0]); a.href = l[1]; if (l[2]) { a.target = '_blank'; a.rel = 'noopener'; } if (l[0] === cur) a.setAttribute('aria-current', 'page'); });
    var bk = el('a', 'lw-book', nav, 'Book a call <span aria-hidden="true">↗</span>'); bk.href = CAL; bk.target = '_blank'; bk.rel = 'noopener';
    var more = el('button', 'lw-more', hd, '<svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true"><path d="M1 1h18M1 9h18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>');
    more.type = 'button'; more.setAttribute('aria-label', 'Menu'); more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', 'lw-menu');
    /* the phone menu: a popover (handoff 5A, chosen), Projects, About / Illustration, Music / Resume, Book a call */
    var scrim = el('div', 'lw-scrim', root); scrim.hidden = true;
    var menu = el('nav', 'lw-menu', root); menu.id = 'lw-menu'; menu.hidden = true; menu.setAttribute('aria-label', 'Menu');
    menu.innerHTML = '<button type="button" class="lw-mx" aria-label="Close menu"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button><a href="/projects">Projects</a><a href="/#/about">About</a><hr><a href="' + ILLO + '">Illustration</a>' +
      '<a href="' + MUSIC + '" target="_blank" rel="noopener">Music</a><hr><a href="' + CV + '" target="_blank" rel="noopener">Resume <small>PDF</small></a>' +
      '<a href="' + CAL + '" target="_blank" rel="noopener">Book a call <small aria-hidden="true">↗</small></a>';
    function open(on) {
      more.setAttribute('aria-expanded', String(on));
      if (on) { scrim.hidden = menu.hidden = false; requestAnimationFrame(function () { root.classList.add('lw-menu-on'); }); menu.querySelector('a').focus(); }
      else { root.classList.remove('lw-menu-on'); setTimeout(function () { if (!root.classList.contains('lw-menu-on')) scrim.hidden = menu.hidden = true; }, RM ? 0 : 220); }
    }
    more.addEventListener('click', function () { open(more.getAttribute('aria-expanded') !== 'true'); });
    scrim.addEventListener('click', function () { open(false); });
    menu.querySelector('.lw-mx').addEventListener('click', function () { open(false); more.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') { open(false); more.focus(); } });
    return hd;
  }

  function rotate(box) {
    var sp = box.firstChild, i = 0, timer = 0;
    function width(w) { var t = el('span', '', box.parentNode); t.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; t.textContent = w; var x = t.getBoundingClientRect().width; t.remove(); return x; }
    function next() {
      if (document.hidden || still()) { timer = setTimeout(next, 600); return; }
      i = (i + 1) % ROT.length;
      box.style.width = box.getBoundingClientRect().width + 'px';
      box.classList.add('is-out');
      timer = setTimeout(function () {
        sp.textContent = ROT[i][0]; box.style.color = ROT[i][1]; box.style.width = width(ROT[i][0]) + 'px'; box.classList.remove('is-out');
        timer = setTimeout(next, 1800);
      }, 300);
    }
    timer = setTimeout(next, 1800);
  }

  function buildLanding() {
    var root = el('div', '', document.body); root.id = 'lw';
    var mapBox = el('div', 'lw-map', root); mapBox.setAttribute('aria-hidden', 'true');
    el('div', 'lw-veil', root);
    header(root, 'Projects');
    var main = el('main', 'lw-copy', root);
    var h1 = el('h1', 'lw-title lw-serif', main);
    h1.innerHTML = '<span class="lw-vh">I’ve made work lighter for bankers, billing teams, clinicians, patients, music teachers, car buyers and Texans.</span><span aria-hidden="true">I’ve made work <span class="lw-light">lighter</span> for <span class="lw-nw"><span class="lw-rot" style="color:#F7A56A"><span>bankers</span></span>.</span></span>';
    /* THE LOGO MARQUEE BACK, 15% LARGER (owner, 2026-12-20: "bring back the logo marquee below the title and enlarge it by
       15%"). The 05W row (w05.js THE LOGO MARQUEE, its classes and motion in w05.css): "Trusted clients:" and a window
       two marks wide, the five employers in the owner's order moving left to right, held by hover, focus, the site's
       pause and reduced motion. Each mark is the board's own mask with its measured height and aspect (Landing board
       .vf-logos), heights x 1.15. */
    var LOGOS = [['natera', 18.1, '785/160', 'Natera'], ['pnc', 21.5, '578/160', 'PNC'], ['cognizant', 17.9, '1600/288', 'Cognizant'],
      ['fub', 18.9, '1014/234', 'First United Bank'], ['cvs', 26.0, '316/160', 'CVS Health']];
    var lg = el('div', 'w05-lgrow lw-lg', main); lg.setAttribute('role', 'region'); lg.setAttribute('aria-labelledby', 'lw-lglab'); lg.tabIndex = 0;
    var lgl = el('span', 'w05-lglab', lg, 'Trusted clients:'); lgl.id = 'lw-lglab';
    var lgv = el('div', 'w05-lgv', lg), lgt = el('div', 'w05-lgt', lgv), pitch = 0;
    [false, true].forEach(function (copy) {
      var u = el('ul', '', lgt); if (copy) u.setAttribute('aria-hidden', 'true'); else u.setAttribute('role', 'list');
      LOGOS.forEach(function (g) {
        var li = el('li', '', u), h = Math.round(g[1] * 1.15 * 10) / 10, ar = g[2].split('/');
        li.setAttribute('style', '--h:' + h + ';--ar:' + g[2] + ';--m:url("' + new URL('/assets/vf/logos/' + g[0] + '.png', location.href).href + '")');
        var m = el('span', '', li); if (!copy) { m.setAttribute('role', 'img'); m.setAttribute('aria-label', g[3]); pitch += h * ar[0] / ar[1] + 32; }
      });
    });
    lgv.style.setProperty('--win', Math.round(pitch / LOGOS.length * 4) + 'px'); /* four marks wide (was two: a cut fragment beside one logo read as broken) */
    /* the name bar (owner, 2026-12-20: "on mobile, add a bar from left to right that says 'Sarthak Sahoo, Product
       Designer' below the logo marquee"): edge to edge on the phone only (lw.css .lw-namebar) */
    main.insertBefore(el('p', 'lw-namebar', main, 'Sarthak Sahoo, Product Designer'), h1); /* above the title (owner, 2026-12-20; was under the marquee) */
    /* the serif line under the title ("Most of my work happens quietly, inside other people’s days.") is gone (owner,
       2026-12-20: "too much text… remove the middle line"); .lw-calm stays in lw.css, unused */
    /* the subtitle (owner, 2026-12-20: "I'm sarthak sahoo, redesigning fragmented experiences to give more time back to
       your day… mention industries, and then the downstream impact"): the industries are the projects' own (SBL banking,
       Carry and OptiFlow healthcare, TexCivic public, Scale music) and the downstream groups are the panels' Felt by.
       Was: "I'm Sarthak, a product designer. It's the kind of software you only notice when it's bad…" */
    el('p', 'lw-sub', main, 'I’m Sarthak Sahoo. I redesign fragmented tools in banking, healthcare, public services and music, so they give people a little time back in their day, and the care teams, loan clients and Texans downstream feel it too.');
    var eye = el('p', 'lw-eye', main, 'Turn a project on'); eye.id = 'lw-eye';
    var ul = el('ul', 'lw-sws', main); ul.setAttribute('aria-labelledby', 'lw-eye');
    var hint = el('p', 'lw-hint', main, 'Turn a project on to see who it reached.');
    /* the projects between the title and the marquee on the phone (owner, 2026-12-20: "put project nav above the title…
       put it above the trusted clients logo marquee"; was: the chips last, under the name bar) */
    if (narrow()) main.insertBefore(ul, lg);
    var down = el('button', 'lw-down', root, '<span class="lw-tg" aria-hidden="true"></span>Show people impacted downstream'); down.type = 'button'; down.setAttribute('role', 'switch'); down.setAttribute('aria-checked', 'true');
    /* THE SWITCHES IN THE CORNER (owner, 2026-12-20: "on landing, add this in the same corner spot as when a project is
       selected"): on desktop the label, the switches, the hint and the downstream pill stand in the top-left column
       at rest too, where they sit with a panel open, so choosing a project no longer moves them; the copy keeps the
       title, the marquee and the subtitle. The phone keeps its chips in the sheet. */
    if (!narrow()) { var pick = el('div', 'lw-pick', root); [eye, ul, hint].forEach(function (n) { pick.appendChild(n); }); }
    /* THE KEY WITH THE LIST (owner, 2026-12-20, agreeing to "put the downstream link and the key together under the
       project list"): on desktop the downstream line and the two-colour key follow the hint in the corner column, so
       what turns the map's colours on and what they mean sit with the projects; were the line in the Atlantic (THE PILL
       IN THE OCEAN, now unused) and the key in the bottom-right corner */
    if (pick) pick.appendChild(down);
    /* the downstream pill stays out of the corner (owner, 2026-12-20: "move this elsewhere where there is pure black, not
       touching anything or in close proximity with"): at rest it stands alone at the bottom right, above the legend */
    var lgd = el('div', 'lw-legend', pick || root, '<span>Designed for: the people who used it</span><span>Reaches downstream: the people it touches</span>'); lgd.setAttribute('aria-hidden', 'true');
    /* THE WORDS IN A COLUMN (owner, 2026-12-20: "i just feel like the layout and typography isnt working… visually",
       then "do A": the map and the words side by side). On desktop the title, the subtitle, the marquee and, under them,
       the project list, the downstream line and the key stand in one solid column at the left (lw.css THE WORDS IN A
       COLUMN, COLW wide), so no word sits on a dot; the map fills the rest, whole and undimmed (view()). Was: the words
       laid over the map, the list at the top left and the title at the bottom left, the map dimmed and blurred under them. */
    if (pick) { var col = el('div', 'lw-col', root); col.appendChild(main); col.appendChild(pick); }

    var S = { proj: null, down: true };
    var sws = P.map(function (p) {
      var li = el('li', '', ul), b = el('button', 'lw-sw', li, '<span class="lw-tg" aria-hidden="true"></span>' + p.sw);
      b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', 'false'); b.__p = p;
      b.addEventListener('click', function () { choose(S.proj === p ? null : p, true); });
      return b;
    });
    var map = new Map(mapBox, narrow());
    LW.landing = { root: root, map: map, S: S, choose: function (p, user) { choose(p, user); }, view: view, sws: sws };

    /* the frame for the state: desktop at rest, the whole map across the window (Figma: the 1439 px layer at 0, 14);
       a phone at rest, North America above the words (Figma 1335:94); a project on a phone, its own dots fitted to the
       space above the sheet (Texas zooms in for TexCivic). The panel (desktop) frames the left of the window. */
    /* the column's width (lw.css reads it as --cw): at rest 55% of the window, 520 to 1000, so the title, not the map,
       takes most of the screen (owner, 2026-12-20: "map should not take majority of the screen… title should"; was 440);
       260 beside a panel, none beside one below 1200 */
    function colW(open) { return narrow() ? 0 : !open ? Math.round(clamp(innerWidth * 0.55, 520, 1000)) : innerWidth < 1200 ? 0 : 260; }
    root.style.setProperty('--cw', colW(false) + 'px'); addEventListener('resize', function () { root.style.setProperty('--cw', colW(false) + 'px'); });
    /* the land's own extent in map units, measured once per grid */
    function landBox(D0) { if (!D0.box) { var bx = [1e9, 1e9, -1e9, -1e9]; for (var q = 0; q < D0.N; q++) { bx[0] = Math.min(bx[0], D0.x[q]); bx[1] = Math.min(bx[1], D0.y[q]); bx[2] = Math.max(bx[2], D0.x[q]); bx[3] = Math.max(bx[3], D0.y[q]); } D0.box = bx; } return D0.box; }
    function view() {
      var W = innerWidth, Hh = innerHeight, sh = LW.sheetTop ? LW.sheetTop() : null;
      if (narrow()) {
        /* NO CUT-OFF ON THE PHONE (owner, 2026-12-20: "no cut off on the map"): the whole land, as large as it goes,
           between the header card (100) and the words (at rest) or the sheet (a project on), 16 in from each side.
           Was: a crop 0.47 x the width wide at rest, and a project's people zoomed up to 3.2 times, both running the
           coasts off the screen's edges. */
        var Dn = mapData(true), bn = landBox(Dn), mn = 6, cp = root.querySelector('.lw-copy'), top = 112;
        var foot = S.proj && sh != null ? sh - 16 : (cp ? cp.getBoundingClientRect().top - 16 : Hh * 0.6);
        return fitBox([bn[0] - mn, bn[1] - mn, bn[2] + mn, bn[3] + mn], [16, top, W - 32, Math.max(120, foot - top)]);
      }
      /* a project on beside the panel: the whole map fitted to the space left of it, as large as it goes without
         cropping (owner, 2026-12-20: "zoom in on the map enough so it never gets cut off on any device… when a project
         is switched on"). Was: 0.9 x min(height / 900, width / 800) centred on x 650, which ran the east coast off the
         edge on wide windows. The box is the land's own extent; the margins clear the header band and the legend. */
      var b1 = landBox(mapData(false)), m = 8, cw = colW(!!S.proj);
      if (LW.panelW && S.proj) { var aw = W - LW.panelW() - cw;
        return fitBox([b1[0] - m, b1[1] - m, b1[2] + m, b1[3] + m], [cw + 24, 72, aw - 48, Hh - 72 - 40]); }
      /* at rest the whole land, as large as it goes, in the space right of the column (THE WORDS IN A COLUMN); was a
         crop of it covering the window under the words */
      return fitBox([b1[0] - m, b1[1] - m, b1[2] + m, b1[3] + m], [cw + 32, 96, W - cw - 64, Hh - 96 - 40]);
    }
    function choose(p, user) {
      S.proj = p;
      sws.forEach(function (b) { b.setAttribute('aria-checked', String(b.__p === p)); });
      hint.style.opacity = p ? '0' : '';
      /* the legend's yellow names potential users for the projects that have none yet (Craigslist cars, Scale) */
      var lg = root.querySelector('.lw-legend span'); if (lg) lg.textContent = p && p.pot ? 'Potential users: the people it is for' : 'Designed for: the people who used it';
      if (LW.onChoose) LW.onChoose(p, user);
      map.set(map.cats(p, S.down), view());
    }
    down.addEventListener('click', function () { S.down = !S.down; down.setAttribute('aria-checked', String(S.down)); map.set(map.cats(S.proj, S.down)); });
    map.set(map.cats(null, true), view(), true);
    /* the phone fits the map above the words, measured: again once the fonts have set them */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (narrow() && !S.proj) map.set(map.to, view(), true); });
    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (narrow() !== (map.D === mapData(true))) { location.reload(); return; } map.size(); map.set(map.to, view(), true); }, 60); });
    buildPanel(LW.landing);
    rotate(h1.querySelector('.lw-rot'));
    try { document.fonts.ready.then(function () { map.draw(); }); } catch (e) {}
    /* THE PILL IN THE OCEAN (owner, 2026-12-20: "put the show people impacted downstream in the 'ocean'… left of north
       carolina"): at rest on desktop it floats in the Atlantic, its left edge 6 cells off the North Carolina coast (grid
       cell 187; its lower edge on row 93, the state's middle; the coast is at 181), placed from the map's rest view so it
       moves with the map. Where that spot would run off the window or come within 24px of the words (the title's widest role allowed for), it keeps the
       bottom right, above the legend. */
    function seaDown() {
      if (narrow() || root.classList.contains('lw-open') || !window.LW_MAP || down.parentNode === pick) { root.classList.remove('lw-sea'); return; }
      var D = window.LW_MAP, W = innerWidth, Hh = innerHeight, s = Math.max(W / 1439, (Hh - 14) / 851 * 0.95),
        vx = (W - 1439 * s) / 2 + (1439 * s > W ? 60 * s : 0), vy = 14 * s, w = down.offsetWidth, h = down.offsetHeight,
        x = (D.O + 187 * D.P) * s + vx, y = (D.O + 93 * D.P) * s + vy - h, ok = x + w <= W - 24 && y >= 84,
        r, ti = root.querySelector('.lw-title'), tt = 1e9;
      if (ti) { var rg0 = document.createRange(); rg0.selectNodeContents(ti); var q0 = rg0.getClientRects(); for (var j = 0; j < q0.length; j++) if (q0[j].width) tt = Math.min(tt, q0[j].top); }
      /* where the state sits too low on a large map, the pill moves up the coast, at most to row 82 (Delaware Bay) */
      y = Math.max(Math.min(y, tt - 32 - h), (D.O + 82 * D.P) * s + vy - h); ok = ok && y >= 84;
      r = [x - 24, y - 24, x + w + 24, y + h + 24]; var rot = root.querySelector('.lw-rot'), extra = 0;
      if (rot) { var t = document.createElement('span'); t.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; rot.parentNode.appendChild(t);
        ROT.forEach(function (q) { t.textContent = q[0]; extra = Math.max(extra, t.offsetWidth - rot.offsetWidth); }); t.remove(); }
      [].forEach.call(root.querySelectorAll('.lw-title, .lw-lg .w05-lglab, .lw-lg .w05-lgv, .lw-sub, .lw-pick'), function (n) {
        var rs; if (n.classList.contains('lw-title') || n.classList.contains('lw-sub')) { var rg = document.createRange(); rg.selectNodeContents(n); rs = rg.getClientRects(); } else rs = [n.getBoundingClientRect()];
        for (var i = 0; i < rs.length; i++) { var b = rs[i], rr = b.right + (n.classList.contains('lw-title') ? extra : 0);
          if (b.width && b.left < r[2] && rr > r[0] && b.top < r[3] && b.bottom > r[1]) ok = false; } });
      root.classList.toggle('lw-sea', ok);
      if (ok) { root.style.setProperty('--dx', Math.round(x) + 'px'); root.style.setProperty('--dy', Math.round(y) + 'px'); }
    }
    seaDown(); addEventListener('resize', function () { setTimeout(seaDown, 120); });
    try { document.fonts.ready.then(seaDown); } catch (e) {}
    return root;
  }

  /* ================================================================ PROJECT PANELS (handoff 02)
     Turning a project on opens its panel; the map keeps showing who it reached. The panel holds the project's scene
     view (app.js scenes(), hosted through window.PSCN: everything of today's scene view except its title and subtitle,
     which the panel sets), the chain "Made for ... / Felt by ..." (Winners 1305:12, the ripple: a few yellow dots, many
     amber), one summary line, "Read the case study" and "Next". Desktop: the right side, its width the handoff's 640 of
     1440. Phone: a bottom sheet with a grabber, half way (chips, chain, button), full (the scene) and lowered (chips);
     the map refits to the space above it and a tap on the map lowers it. */
  var MADE = '<svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true">' + [[3, 3], [12, 3], [3, 12], [12, 12], [21, 13]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3" fill="#FFE020"/>'; }).join('') + '</svg>';
  var FELT = (function () { var o = ''; for (var j = 0; j < 2; j++) for (var i = 0; i < 8; i++) o += '<circle cx="' + (2.6 + i * 9) + '" cy="' + (3 + j * 9) + '" r="2.6" fill="#E8A854"/>'; return '<svg width="70" height="18" viewBox="0 0 70 18" aria-hidden="true">' + o + '</svg>'; })();
  var ARR = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M1 6.5h10.5M7 2l4.5 4.5L7 11" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARRX = '<svg viewBox="0 0 13 13" aria-hidden="true"><path d="M3 10L10.5 2.5M4 2.5h6.5V9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function buildPanel(L) {
    var root = L.root, ul = root.querySelector('.lw-sws'), main = root.querySelector('.lw-sws').parentNode /* its home: the copy, or the corner on desktop */, hint = root.querySelector('.lw-hint');
    el('div', 'lw-blur', root).setAttribute('aria-hidden', 'true');
    var pn = el('section', 'lw-panel', root); pn.id = 'lw-panel'; pn.setAttribute('aria-labelledby', 'lw-pt');
    var grab = el('div', 'lw-grab', pn); grab.setAttribute('aria-hidden', 'true');
    var pin = el('div', 'lw-pin', pn), scroll = el('div', 'lw-pscroll', pn), scn = el('div', 'lw-scn', scroll);
    var x = el('button', 'lw-x', scn, '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="#F2EBE0" stroke-width="1.4" stroke-linecap="round"/></svg>');
    x.type = 'button'; x.setAttribute('aria-label', 'Close the project');
    var pb = el('div', 'lw-pb', scroll), h2 = el('h2', 'lw-pt lw-serif', pb); h2.id = 'lw-pt'; h2.tabIndex = -1;
    var dn = root.querySelector('.lw-down'), dnHome = dn.parentNode;
    var chain = el('ul', 'lw-chain', pb), sum = el('p', 'lw-sum', pb), note = el('p', 'lw-note', pb);
    var acts = el('div', 'lw-acts', pb), cta = el('a', 'lw-cta', acts);
    var more = el('button', 'lw-more2', acts, 'More <span aria-hidden="true">↑</span>'), next = el('button', 'lw-next', acts);
    more.type = next.type = 'button';
    var cur = null, det = 'half', tries = 0;

    function pw() { return Math.round(clamp(innerWidth * 0.4445, 560, 760)); }
    L.panelW = LW.panelW = function () { return narrow() ? 0 : pw(); };
    root.style.setProperty('--pw', pw() + 'px');

    /* the phone sheet's detents, as the sheet's top edge in the window: full leaves a strip of map under the header,
       half sits at the middle (Figma 1307:331), lowered keeps the grabber and the chips */
    /* CLEAR OF SAFARI'S BAR (owner, 2026-12-20: "the panel for the projects are getting cutoff by safaris bottom search
       bar"): iOS Safari's address bar floats over the page's foot, and the viewport does not opt into safe areas, so
       env(safe-area-inset-bottom) is 0. On a touch screen the sheet keeps BAR (84px) clear: its last line scrolls above
       the bar (lw.css .lw-pb, --lw-bar), the half stop stands high enough for "Read the case study" (measured, need()),
       and the low stop sits above the bar. */
    var BAR = window.matchMedia && matchMedia('(pointer: coarse)').matches ? 84 : 0; root.style.setProperty('--lw-bar', BAR + 'px');
    function top(d) { var Hh = innerHeight; return d === 'full' ? Math.max(170, Hh * 0.23) : d === 'low' ? Hh - 118 - BAR : Math.min(Hh * 0.5, Math.max(96, Hh - BAR - need())); } /* on a short phone it may rise to the header's foot */
    /* how much of the sheet the half stop must show: down to the foot of "Read the case study", measured on the panel */
    function need() { var c = pn.getBoundingClientRect(), b = cta && cta.getBoundingClientRect(); return b && b.height ? b.bottom - c.top + 16 : 420; }
    function setDet(d, quiet) { det = d; var ty = top(d) - 96; pn.style.setProperty('--sy', ty + 'px'); root.classList.toggle('lw-full', d === 'full');
      if (!quiet) refit(); if (d === 'full') setTimeout(function () { if (window.PSCN) PSCN.fit(); }, 430); }
    LW.sheetTop = function () { return narrow() && cur ? top(det) : null; };
    function refit() { L.map.set(L.map.to, L.view()); }

    function host(p) {
      if (!window.PSCN) { if (tries++ < 60) setTimeout(function () { if (cur === p) host(p); }, 250); return; }
      tries = 0; scn.hidden = !PSCN.host(scn, p.n);
    }
    /* NO SINGLE-WORD LINES (owner, 2026-12-20: "no orphan rows… meaning no single word rows"). The panel's paragraphs
       hold their last two words together, and its title, two long words at most (Securities-Based Lending), steps down
       from its size until it sits on one line (to 26 at the least), measured once the panel is laid out. */
    function unorphan() {
      [].forEach.call(pn.querySelectorAll('p'), function (e) {
        var w = document.createTreeWalker(e, 4), n, last = null; while ((n = w.nextNode())) if (/\S\s+\S/.test(n.data)) last = n;
        if (last) last.data = last.data.replace(/\s+(\S+\s*)$/, '\u00A0$1');
      });
      h2.style.fontSize = ''; h2.style.whiteSpace = 'nowrap';
      var fs = parseFloat(getComputedStyle(h2).fontSize), room = h2.clientWidth + 1;
      while (h2.scrollWidth > room && fs > 26) { fs -= 2; h2.style.fontSize = fs + 'px'; }
      h2.style.whiteSpace = '';
    }
    function fill(p) {
      h2.textContent = p.name;
      /* no dot icons beside Made for / Felt by (owner, 2026-12-20, "something about the components feels very ai slop"):
         the label words carry the legend's colours instead (lw.css PLAINER COMPONENTS); MADE and FELT stay, unused */
      chain.innerHTML = '<li><p><b>Made for</b> ' + p.made + (p.pot ? ' <span class="lw-pot">(potential users)</span>' : '') + '</p></li>' + (p.felt ? '<li><p><b>Felt by</b> ' + p.felt + '</p></li>' : '');
      sum.textContent = p.sum; note.textContent = p.note || ''; note.hidden = !p.note;
      cta.href = p.href; cta.innerHTML = (p.cta || 'Read the case study') + ' ' + (p.ext ? ARRX : ARR);
      if (p.ext) { cta.target = '_blank'; cta.rel = 'noopener'; } else { cta.removeAttribute('target'); cta.removeAttribute('rel'); }
      var nx = P[(P.indexOf(p) + 1) % P.length]; next.innerHTML = 'Next: ' + nx.sw + ' ' + ARR; next.__p = nx;
    }
    LW.onChoose = function (p) {
      var was = cur; cur = p;
      if (p) {
        fill(p); root.classList.add('lw-open'); unorphan();
        /* the downstream pill under the project's title (owner, 2026-12-20: "put this inside the panel below the title of
           each case study"), only for a project with a downstream layer; it goes back to its corner when the panel closes */
        if (p.d) { pb.insertBefore(dn, h2.nextSibling); dn.hidden = false; } else dn.hidden = true;
        if (narrow()) { if (ul.parentNode !== pin) pin.appendChild(ul); setDet(was ? det : 'half', true); /* re-measured for each project (need()) */ scroll.scrollTop = 0; }
        else pn.scrollTop = 0;
        host(p);
      } else {
        root.classList.remove('lw-open', 'lw-full'); if (ul.parentNode !== main) main.insertBefore(ul, narrow() ? main.querySelector('.lw-lg') : hint);
        if (dn.parentNode !== dnHome) dnHome.appendChild(dn); dn.hidden = false;
        if (window.PSCN) PSCN.leave();
      }
    };
    x.addEventListener('click', function () { var b = root.querySelector('.lw-sw[aria-checked="true"]'); L.choose(null, true); if (b) b.focus(); });
    next.addEventListener('click', function () { L.choose(next.__p, true); });
    more.addEventListener('click', function () { setDet('full'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur && !root.classList.contains('lw-menu-on')) { var b = root.querySelector('.lw-sw[aria-checked="true"]'); L.choose(null, true); if (b) b.focus(); } });
    L.map.onTap = function () { if (narrow() && cur && det !== 'low') setDet('low'); };

    /* the grabber: drag the sheet; it settles on the nearest detent, or the way it was flicked; dragged well below the
       lowered detent, it closes */
    var dg = null;
    grab.addEventListener('pointerdown', function (e) { if (!narrow() || !cur) return; dg = { y: e.clientY, t0: top(det), t: performance.now(), v: 0, ly: e.clientY, id: e.pointerId };
      try { grab.setPointerCapture(e.pointerId); } catch (z) {} root.classList.add('lw-sheet-drag'); });
    grab.addEventListener('pointermove', function (e) { if (!dg || e.pointerId !== dg.id) return; var now = performance.now();
      dg.v = (e.clientY - dg.ly) / Math.max(1, now - dg.t); dg.ly = e.clientY; dg.t = now;
      var y = clamp(dg.t0 + e.clientY - dg.y, top('full') - 20, innerHeight - 40); pn.style.setProperty('--sy', (y - 96) + 'px'); });
    var drop = function (e) { if (!dg || e.pointerId !== dg.id) return; root.classList.remove('lw-sheet-drag');
      var y = dg.t0 + e.clientY - dg.y, v = dg.v; dg = null;
      if (y > top('low') + 40 || (v > 1.2 && det === 'low')) { L.choose(null, true); return; }
      var ds = ['full', 'half', 'low'], best = det, bd = 1e9;
      if (Math.abs(v) > 0.6) { var i = ds.indexOf(det) + (v > 0 ? 1 : -1); best = ds[clamp(i, 0, 2)]; }
      else ds.forEach(function (d) { var k = Math.abs(top(d) - y); if (k < bd) { bd = k; best = d; } });
      setDet(best); };
    grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
    grab.addEventListener('click', function () { if (narrow() && cur) setDet(det === 'full' ? 'half' : 'full'); });

    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { root.style.setProperty('--pw', pw() + 'px'); if (cur) unorphan(); if (cur && narrow()) setDet(det, true); if (window.PSCN) PSCN.fit(); }, 80); });
  }

  /* ================================================================ ABOUT · WELCOME HOME
     The flight from the map lands in Austin: an isometric room at night (Figma 1314:2; behaviour card 1335:5448-5483).
     - The room is drawn from per-object SVGs, Lit and Dim (assets/vf/lw/room.js, generated from "Room components"
       1321:2), loaded only here. Each object keeps both states stacked; a state swaps which one shows.
     - Story objects: the keyboard (a note with "Open my music →"; the gate reads Living Room) and the 747 sketch (the
       lamp, its light and the sketch stay lit; "← Fly back to the map"). Hover or focus shows the note, click pins it,
       a click elsewhere or Escape closes it. On a phone, a tap opens the same note as a bottom sheet; a tap above it
       closes it. Hit areas are the objects' own painted shapes (SVG pointer-events), not boxes.
     - The music and art stories are not written yet, so they have no panels (owner, 2026-12-19); the drawing board is
       not in the room (owner, 2026-12-19).
     - The boarding pass is always full brightness and on top; nothing dims it. The Listening card is app.js's own
       (the existing Worker), placed bottom left. */
  var NOTES = {
    kb: { t: 'The keyboard', b: 'I work at the white desk and make music at the dark one. I just turn my chair.',
      a: 'Open my music <span aria-hidden="true">→</span>', href: MUSIC, ext: 1, keep: ['kb'], gate: 'Living Room',
      at: [664.6, 589.2], side: 'top' },
    sk: { e: 'On my desk', t: 'The 747', b: 'The plane that flew you here from the map. Planes inspired me to get into making visuals.',
      a: '<span aria-hidden="true">←</span> Fly back to the map', href: '/', keep: ['lamp', 'light', 'sketch', 'cone'],
      at: [499.2, 785.4], side: 'top' }
  };
  function roomScript(done) {
    if (window.LW_ROOM) return done();
    var me = document.querySelector('script[src*="assets/vf/lw.js"]'), v = me ? (/\?v=(\w+)/.exec(me.getAttribute('src')) || [])[1] : '';
    var s = el('script', '', document.head); s.onload = done; s.src = '/assets/vf/lw/room.js' + (v ? '?v=' + v : '');
  }
  LW.buildAbout = function () {
    var root = el('div', 'lw-ab', document.body); root.id = 'lw';
    var stage = el('div', 'lw-stage', root);
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'lw-room'); stage.appendChild(svg);
    svg.setAttribute('viewBox', '0 0 1500 1450'); svg.setAttribute('aria-hidden', 'true');
    el('div', 'lw-topfade', root);
    var hd = header(root, 'About');
    var back = el('a', 'lw-back home', null, '<span aria-hidden="true">←</span>&ensp;Back to home'); back.href = '/'; /* "Back to home", the board's own words, now the Landing is the board again (was Back to the map) */
    hd.insertBefore(back, hd.querySelector('.lw-name').nextSibling); /* after the name, as frame 1319:1923 sets it (was children[1], which became before the name once the phone's back arrow joined the header and left the two touching) */

    /* the boarding pass */
    var pass = el('section', 'lw-pass', root); pass.setAttribute('aria-labelledby', 'lw-pass-h');
    pass.innerHTML = '<div class="lw-pass-l"><p class="lw-pm lw-pass-top"><span>Boarding pass</span><span>SS 0001</span></p>' +
      '<h1 class="lw-serif" id="lw-pass-h">Welcome to my home.</h1>' +
      '<div class="lw-route"><p><span class="lw-pm">From</span><span class="lw-serif">Wherever you were</span></p><span class="lw-arr" aria-hidden="true">→</span>' +
      '<p><span class="lw-pm">To</span><span class="lw-serif lw-aus">AUS · Austin</span></p></div>' +
      '<p class="lw-hov"><span class="lw-d">Hover over anything.</span><span class="lw-p">Tap anything.</span></p></div>' +
      '<div class="lw-pass-r"><p><span class="lw-pm">Gate</span><span class="lw-serif lw-gate" aria-live="polite">Front door</span></p>' +
      '<p><span class="lw-pm">Seat</span><span class="lw-serif">Yours</span></p><span class="lw-bar" aria-hidden="true"></span></div>';
    var bars = [[0,1],[4,1],[8,2],[11,1],[15,2],[19,1],[22,1],[25,3],[29,1],[32,3],[37,1],[41,1],[45,2],[48,1],[52,2],[56,1],[59,1],[62,3],[66,1],[69,3],[74,1],[78,1],[82,2],[85,1],[89,2],[93,1]];
    pass.querySelector('.lw-bar').innerHTML = bars.map(function (b) { return '<i style="left:' + b[0] + 'px;width:' + b[1] + 'px"></i>'; }).join('');
    var gate = pass.querySelector('.lw-gate');

    /* the Listening card: app.js's nowCard, fed by the existing Worker */
    var now = el('div', 'lw-now', root);
    (function feed(n) { if (window.PFNOW) window.PFNOW(now); else if (n < 80) setTimeout(function () { feed(n + 1); }, 100); })(0);

    /* the note (desktop) and the sheet (phone) */
    var note = el('div', 'lw-note2', root); note.hidden = true; note.setAttribute('role', 'dialog'); note.setAttribute('aria-modal', 'false');
    var scrim = el('div', 'lw-sscrim', root); scrim.hidden = true;
    var sheet = el('div', 'lw-sheet2', root); sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');

    var O = {}, hot = {}, cur = null, pinned = false, leaveT = 0, lastFocus = null;
    function fill(box, k, phone) {
      var n = NOTES[k], ext = n.ext ? ' target="_blank" rel="noopener"' : '';
      box.setAttribute('aria-label', n.t);
      box.innerHTML = (phone ? '<span class="lw-grab2" aria-hidden="true"></span>' : '') + (n.e && phone ? '<p class="lw-ne">' + n.e + '</p>' : '') +
        '<h2 class="lw-serif">' + n.t + '</h2><p class="lw-nb">' + n.b + '</p>' +
        '<a class="lw-na' + (phone ? ' lw-cta2' : '') + (n.href === '/' ? ' home' : '') + '" href="' + n.href + '"' + ext + '>' + n.a + '</a>' +
        (phone ? '<a class="lw-nbook" href="' + CAL + '" target="_blank" rel="noopener">Book a call <span aria-hidden="true">↗</span></a>' : '');
      [].forEach.call(box.querySelectorAll('a.home'), function (a) { a.addEventListener('click', internal); });
    }
    function internal(e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; try { sessionStorage.setItem('vf-internal', '1'); } catch (x) {} }
    back.addEventListener('click', internal);

    function stateOn(k) {
      for (var id in O) O[id].classList.toggle('is-dim', !!k && NOTES[k].keep.indexOf(id) < 0);
      root.classList.toggle('lw-exploring', !!k);
      gate.textContent = k && NOTES[k].gate ? NOTES[k].gate : 'Front door';
    }
    var g = { s: 1, x: 0, y: 0 };
    function placeNote(k) {
      var n = NOTES[k], r = note.getBoundingClientRect();
      var x = g.x + n.at[0] * g.s, y = g.y + n.at[1] * g.s;
      note.style.left = clamp(x, 16, innerWidth - r.width - 16) + 'px';
      note.style.top = clamp(y, 88, innerHeight - r.height - 16) + 'px';
    }
    function open(k, pin, from) {
      clearTimeout(leaveT);
      if (narrow()) { if (!pin) return; return openSheet(k, from); }
      if (cur !== k) { fill(note, k, false); }
      cur = k; pinned = pinned || !!pin; note.hidden = false; stateOn(k); placeNote(k);
      requestAnimationFrame(function () { note.classList.add('is-on'); });
    }
    function close() {
      clearTimeout(leaveT); cur = null; pinned = false; stateOn(null); note.classList.remove('is-on');
      setTimeout(function () { if (!cur) note.hidden = true; }, RM ? 0 : 200);
    }
    function soon() { if (pinned) return; clearTimeout(leaveT); leaveT = setTimeout(close, 160); }
    note.addEventListener('pointerenter', function () { clearTimeout(leaveT); });
    note.addEventListener('pointerleave', soon);

    function openSheet(k, from) {
      lastFocus = from || document.activeElement; cur = k; fill(sheet, k, true); stateOn(k);
      scrim.hidden = sheet.hidden = false; requestAnimationFrame(function () { root.classList.add('lw-sheet-on'); });
      var a = sheet.querySelector('a'); if (a) a.focus({ preventScroll: true });
    }
    function closeSheet() {
      cur = null; stateOn(null); root.classList.remove('lw-sheet-on');
      setTimeout(function () { if (!cur) scrim.hidden = sheet.hidden = true; }, RM ? 0 : 260);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    scrim.addEventListener('click', closeSheet);
    /* the sheet drags down to close */
    var sy0 = null;
    sheet.addEventListener('pointerdown', function (e) { if (e.target.closest('a')) return; sy0 = e.clientY; sheet.setPointerCapture(e.pointerId); });
    sheet.addEventListener('pointermove', function (e) { if (sy0 == null) return; sheet.style.transform = 'translateY(' + Math.max(0, e.clientY - sy0) + 'px)'; });
    function drop(e) { if (sy0 == null) return; var d = e.clientY - sy0; sy0 = null; sheet.style.transform = ''; if (d > 70) closeSheet(); }
    sheet.addEventListener('pointerup', drop); sheet.addEventListener('pointercancel', drop);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !cur) return;
      if (narrow()) closeSheet(); else { var h = hot[cur]; close(); if (h) h.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!cur || narrow()) return;
      if (note.contains(e.target) || (e.target.closest && e.target.closest('.lw-hot'))) return;
      close();
    });

    var HEX = [[910, 30], [1380, 303], [1380, 888], [505, 1394], [35, 1108], [35, 540]];
    function inHex(px, py) { for (var i = 0; i < 6; i++) { var A = HEX[i], B = HEX[(i + 1) % 6];
      if ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0]) < 0) return false; } return true; }
    function fits(cx, cy, hw, hh) { return inHex(cx - hw, cy - hh) && inHex(cx + hw, cy - hh) && inHex(cx + hw, cy + hh) && inHex(cx - hw, cy + hh); }
    var coverMemo = {}; /* the same window asks the same question: answered once (it costs ~80 ms on a slowed phone) */
    function cover(s, cx, cy, W, H) {
      var key = [s, cx, cy, W, H].map(function (n) { return Math.round(n * 100); }).join(',');
      return coverMemo[key] || (coverMemo[key] = cover0(s, cx, cy, W, H));
    }
    function cover0(s, cx, cy, W, H) {
      for (var t = s, n = 0; n < 80; n++, t *= 1.02) {
        var hw = W / t / 2, hh = H / t / 2;
        if (fits(cx, cy, hw, hh)) return { s: t, cx: cx, cy: cy };
        var best = null, bd = Infinity;
        for (var X = 35; X <= 1380; X += 10) for (var Y = 30; Y <= 1394; Y += 10) {
          var d = (X - cx) * (X - cx) + (Y - cy) * (Y - cy); if (d < bd && fits(X, Y, hw, hh)) { bd = d; best = { s: t, cx: X, cy: Y }; } }
        if (best) return best;
      }
      return { s: s, cx: cx, cy: cy };
    }
    /* THE TICKET OUT OF THE WAY (owner, 2026-12-20: "move the ticket elsewhere ... where it doesn't interfere"). Once
       the room fills the window, the boarding pass takes the corner (top left, top right or bottom right; the Listening
       card has the bottom left) that covers least of what is drawn to be seen: the keyboard and the sketch (weighted
       5), the lamp, laptop, monitors and plants (room boxes from the drawing's own groups). Desktop only; the phone
       keeps it across the top. */
    var SEE = [[595, 667, 907, 857, 5], [363, 800, 480, 864, 5], [203, 708, 478, 879, 1], [402, 701, 501, 809, 1],
      [434, 560, 533, 731, 1], [247, 644, 379, 812, 1], [379, 437, 582, 600, 1], [61, 623, 265, 786, 1]];
    /* THE TICKET ON THE CARD (owner, 2026-12-20: "move the ticket on about me to be right above the listening to card"):
       the pass stands 12px above the Listening card, on its left edge, on desktop and phone alike, measured each time the
       card changes size (it fills in when the track arrives). Was: the corner covering least of the drawing (SEE). */
    function passSpot() {
      var c = now.getBoundingClientRect(), H = innerHeight, b = c.height ? H - c.top + 12 : 32;
      pass.style.left = narrow() ? '' : '48px'; pass.style.right = ''; pass.style.top = 'auto'; pass.style.bottom = b + 'px';
    }
    try { new ResizeObserver(function () { passSpot(); }).observe(now); } catch (e) {}
    /* TAP AND DRAG THE ROOM (owner, 2026-12-20: "enable tapping and dragging on the illustrated room in about me page"):
       a drag pans the drawing, one axis at a time where the other would leave it, held by near() (A LITTLE FURTHER BACK); a press that moves under 6px stays a tap and opens the
       notes as before (a drag swallows its click); a resize keeps the drag while it still fits. */
    var off = { x: 0, y: 0 }, base = null, dr = null;
    /* with the room drawn smaller than the window (A LITTLE FURTHER BACK), a drag holds while the middle third of the
       window stays over the drawing, so the room never leaves the view (was: the whole window inside it, fits()) */
    function near(cx, cy, hw, hh) { return fits(cx, cy, hw / 3, hh / 3); }
    stage.addEventListener('pointerdown', function (e) {
      if (e.button || (e.target.closest && e.target.closest('a, button, .lw-pass, .lw-note2, .lw-sheet2'))) return;
      dr = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y, moved: false, id: e.pointerId };
    });
    addEventListener('pointermove', function (e) {
      if (!dr || e.pointerId !== dr.id || !base || !g) return;
      var dx = e.clientX - dr.x, dy = e.clientY - dr.y;
      if (!dr.moved && dx * dx + dy * dy < 36) return;
      if (!dr.moved) { dr.moved = true; root.classList.add('lw-dragging'); try { stage.setPointerCapture(e.pointerId); } catch (er) {} }
      var W = innerWidth, Hh = innerHeight, hw = W / g.s / 2, hh = Hh / g.s / 2, nx = dr.ox - dx / g.s, ny = dr.oy - dy / g.s;
      /* each axis in turn goes as far toward the pointer as still holds (12 halvings), so it slides along the edge */
      [0, 1].forEach(function (ax) { var tx = ax ? off.x : nx, ty = ax ? ny : off.y, fx = off.x, fy = off.y;
        if (near(base.cx + tx, base.cy + ty, hw, hh)) { off.x = tx; off.y = ty; return; }
        for (var lo = 0, hi = 1, it = 0; it < 12; it++) { var m = (lo + hi) / 2;
          if (near(base.cx + fx + (tx - fx) * m, base.cy + fy + (ty - fy) * m, hw, hh)) lo = m; else hi = m; }
        off.x = fx + (tx - fx) * lo; off.y = fy + (ty - fy) * lo; });
      g.x = W / 2 - (base.cx + off.x) * g.s; g.y = Hh / 2 - (base.cy + off.y) * g.s;
      svg.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px)';
      if (cur && !narrow()) placeNote(cur);
    });
    function endDrag(e) {
      if (!dr || (e && e.pointerId !== dr.id)) return;
      var was = dr.moved; dr = null; root.classList.remove('lw-dragging');
      if (was) { var sw = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; stage.addEventListener('click', sw, { capture: true, once: true });
        setTimeout(function () { stage.removeEventListener('click', sw, { capture: true }); }, 80);
        setTimeout(function () { layout(); }, 0); }
    }
    addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
    function layout() {
      var W = innerWidth, Hh = innerHeight, k, s, x, y;
      if (narrow()) { k = W / 402; s = 0.52 * k; x = -72 * k; y = 118 * k + Math.max(0, Hh - 874 * k) * 0.35; }
      else { k = Math.max(W / 1440, Hh / 900); s = 1.3 * k; x = W / 2 - (720 - 188.6) * k; y = Hh / 2 - (450 + 544) * k; }
      /* NO BLACK EDGES (owner, 2026-12-20: "no black space on the side, make sure the illustration fills whatever
         screen"). The drawing is an isometric hexagon inside its 1500 x 1450 frame (HEX, measured from the lit
         drawing, 5 units inside its edge), so a wide or tall window showed the frame's empty corners. The window now
         always sits inside the hexagon: the designed scale and centre where they already fit, otherwise the least
         zoom (2% steps) and the nearest centre that does. */
      /* a phone or tablet is too narrow for the keyboard and the sketch together once the room fills it, so it centres
         between the two (room 565, 800) to keep both within reach */
      var f = narrow() ? cover(s, 565, 800, W, Hh) : cover(s, (W / 2 - x) / s, (Hh / 2 - y) / s, W, Hh); s = f.s; x = W / 2 - f.cx * s; y = Hh / 2 - f.cy * s;
      /* A LITTLE FURTHER BACK (owner, 2026-12-20: "zoom out a bit on the room for about me page. its ok to show
         surrounding space"): the room is drawn at .85 of the least that fills the window, so the whole desk reads and the
         dark shows past the drawing's edges; the designed centre stays. Was 1.18 times it, for room to drag. */
      s = s * 0.85; x = W / 2 - f.cx * s; y = Hh / 2 - f.cy * s;
      base = f; if (!near(f.cx + off.x, f.cy + off.y, W / s / 2, Hh / s / 2)) off.x = off.y = 0; /* the drag, kept while it holds */
      x = W / 2 - (f.cx + off.x) * s; y = Hh / 2 - (f.cy + off.y) * s;
      g = { s: s, x: x, y: y };
      passSpot();
      svg.style.width = 1500 * s + 'px'; svg.style.height = 1450 * s + 'px';
      svg.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (cur && !narrow()) placeNote(cur);
    }

    roomScript(function () {
      var R = window.LW_ROOM; if (!R) return;
      var html = '<defs>' + R.defs + '</defs>';
      R.o.forEach(function (o) {
        /* no pool under the sketch (owner, 2026-12-20: "remove the filled circle that the drawing sits on"): the room's
           'light' component, the lamp's tan ellipse on the desk, is left out here; room.js keeps it (generated) */
        if (o.k === 'light') return;
        var h = NOTES[o.k === 'kb' ? 'kb' : o.k === 'sketch' ? 'sk' : ''] ? (o.k === 'kb' ? 'kb' : 'sk') : '';
        html += '<g class="lw-o lw-o-' + o.k + (o.c ? ' lw-o-c' : '') + (h ? ' lw-hot' : '') + '" data-k="' + o.k + '"' +
          (h ? ' data-n="' + h + '" tabindex="0" role="button" aria-label="' + NOTES[h].t + '"' : '') + '>' +
          '<g class="lw-L">' + o.L + '</g>' + (o.D ? '<g class="lw-D">' + o.D + '</g>' : '') + '</g>';
      });
      svg.innerHTML = html;
      svg.removeAttribute('aria-hidden');
      [].forEach.call(svg.querySelectorAll('.lw-o'), function (n) { O[n.getAttribute('data-k')] = n; });
      [].forEach.call(svg.querySelectorAll('.lw-hot'), function (n) {
        var k = n.getAttribute('data-n'); hot[k] = n;
        n.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !narrow() && !pinned) open(k); });
        n.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') soon(); });
        /* the keyboard is a link to the music (owner, 2026-12-20: "clicking on the keyboard on the about me should send me
           to my music page… its hyperlinked to music on the nav"): a click, a tap or Enter opens the header's Music link
           (SoundCloud, a new tab, as there); hover and focus still show its note */
        if (k === 'kb') { n.setAttribute('role', 'link'); n.setAttribute('aria-label', 'The keyboard: open my music (new tab)');
          n.addEventListener('click', function (e) { e.stopPropagation(); window.open(MUSIC, '_blank', 'noopener'); }); }
        else n.addEventListener('click', function (e) { e.stopPropagation(); if (narrow()) openSheet(k, n); else if (pinned && cur === k) close(); else { pinned = false; open(k, true); } });
        n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
        n.addEventListener('focus', function () { if (!narrow() && !pinned) open(k); });
        n.addEventListener('blur', function () { setTimeout(function () { if (!pinned && !note.contains(document.activeElement)) close(); }, 0); });
      });
      layout(); root.classList.add('lw-ready');
    });
    layout();
    var was = narrow(), rt = 0;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (narrow() !== was) { was = narrow(); if (cur) { if (was) close(); else closeSheet(); } } layout(); }, 60); });
  };

  /* ================================================================ THE FLIGHT HOME
     (owner, 2026-12-20: "implement the plane flying transition from the figma"; Figma Concept 5 page, "About · the way
     home", v5 K4 to K8, 1274:918 to 1274:1167.) About from the Landing is a flight home, one movement with no stops
     (owner, 2026-12-20: "smooth with no stops… the airplane follow landing physics, and speed it up overall by 15%"):
     the plane (the Figma Aircraft, assets/vf/lw/plane.svg) comes in from the lower right on its heading, north-west
     along the runway's own line, over the dimmed map; the city fades in under it as it descends; it flies a constant
     glide down to the flare, where the sink rate eases to nothing and the nose lifts, touches down past the threshold
     and rolls out under constant braking to a stop; its shadow on the ground closes in as it comes down, and the trail
     is the path it flew. Then About is built in place under it (no reload, so no stop) and the flight dissolves into the
     room. 8.7 s in all, 15% under the prototype's 10.2 (holds 1.4, 1.8, 1.8, 1.6 and four 0.9 s moves).
     THE AIRPORT IS DRAWN, NOT A PICTURE (same note: "do not treat the airport as a image or screenshot, it should be
     rendered into the page, the vector work is in figma"): the city is the Landing city's own vector scene,
     assets/vf/w05/world-dusk.svg with its lights (the source of the Figma frames' "today's landing city" fill), fetched
     when the flight starts and placed inline, cropped to the frames' view (Figma: 3600 x 1722 at -1100, -520 in a 1440 x 900
     frame). assets/vf/lw/landing-city.webp, the frames' own render, shows only if the SVG has not arrived in time.
     Geometry is the frames' (1440 x 900): the runway's centre line, read off its edge lights, runs y = 0.577 x + 378
     (30 degrees, the drawing's isometric angle). The frame covers the window, centred on the runway on narrow screens.
     A click, a key or Skip lands at once; reduced motion and the site's pause go straight to About. */
  var FLY = {
    U: [-0.866, -0.5],                  /* the heading: up the runway, north-west */
    TD: [760, 816.5],                   /* touchdown, past the lower-right threshold */
    DA: 820, G: 0.45, DF: 150,          /* approach distance (from the lower-right edge), glide, flare length */
    CR: 1900,                           /* the crossing: corner to corner over the map at cruise, before the approach */
    TA: 3800, TR: 3900, END: 750,       /* approach and rollout times (ms), then the dissolve into the room */
    cap: [[0, 'Heading home…', 'Austin, TX'], [3100, 'Heading home…', 'Austin, TX  ·  descending'], [4500, 'Final approach', ''], [5700, 'Welcome home.', '']],
    CROP: '998.7 787.4 2035.7 865.6',   /* the city drawn: BOX in the frame's pixels (was '1056.3 499.3 1382.7 864.2', the frame) */
    BOX: [-60, 300, 2120, 901.5],       /* left, top, width, height, as the camera sees it along the approach and rollout */
    Z: 1.35                             /* the camera's zoom over the frame's cover, so the city fills the view wherever it is */
  };
  function asset(p) { var me = document.querySelector('script[src*="assets/vf/lw.js"]'), v = me ? (/\?v=(\w+)/.exec(me.getAttribute('src')) || [])[1] : ''; return p + (v ? '?v=' + v : ''); }
  function flyFrame(gx) { /* the 1440 x 900 frame covering the window; on a narrow screen the view pans with the plane
    (its ground x, a little ahead of it), so it is in sight from the first moment */
    var W = innerWidth, Hh = innerHeight, k = Math.max(W / 1440, Hh / 900), ox = (W - 1440 * k) / 2, oy = (Hh - 900 * k) / 2;
    if (W < 900) ox = clamp(W / 2 - (gx == null ? 600 : gx - 60) * k, W - 1440 * k, 0);
    return { k: k, x: ox, y: oy };
  }
  /* THE CAMERA FOLLOWS (owner, 2026-12-20: "move the camera on scene 2 of the about me entry animation so that the camera
     follows the plane and the plane is centered"): the view is centred on the plane in the air (its ground point lifted by
     its height), at Z over the frame's cover, and held inside the city drawn (BOX) so no edge of it shows; the city moves
     under the plane. Was: the frame fixed over the window (flyFrame), the plane crossing it. */
  function camAt(p) {
    var F = FLY, W = innerWidth, Hh = innerHeight, k = Math.max(W / 1440, Hh / 900) * F.Z, B = F.BOX;
    return { k: k, x: clamp(W / 2 - p.gx * k, W - (B[0] + B[2]) * k, -B[0] * k), y: clamp(Hh / 2 - (p.gy - p.h) * k, Hh - (B[1] + B[3]) * k, -B[1] * k) };
  }
  /* where the plane is at t ms: ground point, height above it, speed, pitch (deg) */
  /* THE WEIGHT OF IT (owner, 2026-12-20: "i dont see the change (landing physics-speed and weight)"): the approach
     bleeds speed, 1.35 times touchdown speed down to it (was constant); the flare raises the nose to 7 degrees (was 4)
     as the sink rate goes to zero; on contact the gear takes the weight (a 3-unit settle over 280 ms) and the nose comes
     down over 650 ms; then reverse thrust and brakes, hardest first, v = v0 (1 - u)^1.8 (was even braking). */
  function flyAt(t) {
    var F = FLY, v2 = 2 * F.DA / (2.35 * F.TA), v1 = 1.35 * v2, d, gx, gy, h, sp, pitch = 0, yb = 0;
    if (t < F.TA) { d = F.DA - (v1 * t - (v1 - v2) * t * t / (2 * F.TA)); /* distance still to fly to touchdown */
      var x = d / F.DF; h = F.G * F.DF * (x >= 1 ? x : x * x * (2 - x)); /* the glide, then a flare to zero sink */
      if (x < 1) { var f = 1 - x; pitch = -7 * f * f * (3 - 2 * f); } sp = v1 - (v1 - v2) * t / F.TA; gx = F.TD[0] - F.U[0] * d; gy = F.TD[1] - F.U[1] * d; }
    else { var tr = Math.min(t - F.TA, F.TR), u = tr / F.TR, P = 1.8, s = v2 * F.TR / (P + 1) * (1 - Math.pow(1 - u, P + 1));
      h = 0; sp = v2 * Math.pow(1 - u, P);
      var n = Math.min(tr / 650, 1); pitch = -7 * (1 - n * n * (3 - 2 * n)); /* the nose comes down */
      yb = 3 * Math.sin(Math.PI * Math.min(tr / 280, 1)); /* the gear takes the weight */
      gx = F.TD[0] + F.U[0] * s; gy = F.TD[1] + F.U[1] * s; }
    return { gx: gx, gy: gy, h: h, sp: sp, pitch: pitch, yb: yb };
  }
  function flightLayer() {
    var o = el('div', 'lw-fly', document.getElementById('lw') || document.body); o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="lw-fly-bg"></div><div class="lw-fly-city"><div class="lw-fly-svg"></div></div><div class="lw-fly-dim"></div>' +
      '<svg class="lw-fly-trail"><path/></svg><img class="lw-fly-top" alt="" src="' + asset('/assets/vf/lw/plane-top.svg') + '"><i class="lw-fly-shadow"></i><img class="lw-fly-plane" alt="" src="' + asset('/assets/vf/lw/plane.svg') + '">' +
      '<div class="lw-fly-mk"><i></i>Home  ·  Austin, TX</div><div class="lw-fly-cap"><b class="lw-serif"></b><span></span></div>';
    return o;
  }
  var CITY_SVG = null, CITY_EL = null;
  /* on the Landing, in idle time: the city files are already in the cache (the board underneath loads them), so they
     are read and parsed into a detached element now, and the flight only attaches it */
  function cityPrep() {
    var go = function () { citySvg(function (s) { if (CITY_EL) return; var d = document.createElement('div'); d.innerHTML = s;
      CITY_EL = document.createDocumentFragment(); while (d.firstChild) CITY_EL.appendChild(d.firstChild); }); };
    setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else go(); }, 1500);
    setTimeout(function () { var r = function () { roomScript(function () {}); }; if (window.requestIdleCallback) requestIdleCallback(r, { timeout: 6000 }); else r(); }, 3000); /* the room's drawing too (ABOUT BUILT BEFORE TAKE-OFF) */
  }
  function citySvg(done) {
    if (CITY_SVG) return done(CITY_SVG);
    /* the city as it shipped on the Landing (w05.js ONE CITY LAYER, THE CITY'S LIGHTS LEAD): world-dusk.svg, and its own
       light sources, world-lights.svg, over it at .92 (w05.css .w05-cam .w05-lights); world-night.svg is the retired night city */
    var crop = function (s) { var i = s.indexOf('<svg'), j = s.indexOf('>', i); /* the root tag gets the frames' crop */
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + FLY.CROP + '" preserveAspectRatio="none" aria-hidden="true">' + s.slice(j + 1); };
    var get = function (f) { return fetch('/assets/vf/w05/' + f).then(function (r) { if (!r.ok) throw 0; return r.text(); }); };
    try { Promise.all([get('world-dusk.svg'), get('world-lights.svg')]).then(function (a) {
      CITY_SVG = crop(a[0]) + '<div class="lw-fly-lt">' + crop(a[1]) + '</div>'; done(CITY_SVG); }, function () {}); } catch (e) {}
  }
  function flyHome() {
    if (still()) { location.href = '/#/about'; return; }
    var o = flightLayer(), F = FLY, t0 = 0, raf = 0, done = false, ci = -1, gone = false;
    var city = o.querySelector('.lw-fly-city'), box = o.querySelector('.lw-fly-svg'), dim = o.querySelector('.lw-fly-dim'),
      pl = o.querySelector('.lw-fly-plane'), sh = o.querySelector('.lw-fly-shadow'), tr = o.querySelector('.lw-fly-trail path'),
      mk = o.querySelector('.lw-fly-mk'), cap = o.querySelector('.lw-fly-cap'), drawn = false, bk = 0, pw0 = 0, bg = o.querySelector('.lw-fly-bg'), tp = o.querySelector('.lw-fly-top');
    /* the city parsed ahead, in the Landing's idle time (cityPrep), is attached now; otherwise it is parsed on arrival */
    if (CITY_EL) { box.appendChild(CITY_EL); drawn = true; }
    else citySvg(function (s) { if (!gone) { box.innerHTML = s; drawn = true; } });
    var skip = el('button', 'lw-fly-skip', o, 'Skip'); skip.type = 'button';
    o.removeAttribute('aria-hidden'); o.setAttribute('role', 'status'); o.setAttribute('aria-label', 'Flying home to Austin');
    H.classList.add('lw-flying');
    roomScript(function () {}); /* the room's drawing, ready for the hand-over */
    /* ABOUT BUILT BEFORE TAKE-OFF (owner, 2026-12-21: "about me is laggy and being delayed"). Building the room (its
       drawing, its first layout, the camera's fit) took one long task, measured at about 590 ms on a 4x slowed phone, and
       it ran at the landing, so the room arrived on a frozen frame. It now runs here, before the flight's clock starts
       (the plane waits three frames for it anyway), hidden under the Landing; the landing only shows it. The room's
       drawing is fetched in the Landing's idle time (cityPrep), so it is there; if not, the old way stands. */
    var pre = null;
    if (window.LW_ROOM) { LW.buildAbout(); pre = document.querySelectorAll('.lw-ab'); pre = pre[pre.length - 1]; pre.style.zIndex = '899'; pre.setAttribute('inert', ''); }
    /* (it waits under the Landing, z-index 899 to the Landing's 900, drawn and inert; at the landing the flight is not
       moved into it, as it was: moving the layer re-styled and re-laid the whole city drawing, a second long task, about
       500 ms slowed. The Landing's own parts step aside instead, the flight dissolves over the room where it stands,
       and the Landing goes once it has.) */
    function caption(i) { cap.classList.add('is-out'); setTimeout(function () { cap.querySelector('b').textContent = F.cap[i][1]; cap.querySelector('span').textContent = F.cap[i][2]; cap.classList.remove('is-out'); }, i ? 220 : 0); }
    var path = [];
    /* THE CROSSING (owner, 2026-12-20: "i need the plane to first fly continously from the exact bottom right corner to
       the exact top left corner, and then enter into landing next"): at cruise, one constant speed, over the map, from
       just past the window's lower-right corner to just past its upper-left, along the diagonal; the dark comes up
       behind it in its second half, and the approach then brings it back in from the lower right, already descending */
    function cross(t) {
      /* SCENE 1 FROM ABOVE (owner, 2026-12-20: "create a flat birds eye view of the plane in figma. scene 1 of the about
         me should have the plan fly through the middle of the screen horizontally, and then land in the airport… only
         use the birds eye view plane for scene 1"): the flat plane drawn in Figma ("Plane · bird's-eye", handoff page,
         assets/vf/lw/plane-top.svg, nose left) crosses the middle of the window right to left at one speed, its shadow
         on the map below it; the isometric plane only flies the approach. Was: the isometric plane corner to corner. */
      var W = innerWidth, Hh = innerHeight, k = flyFrame().k, w = Math.max(150, 230 * k), m = w * 0.6, u = t / F.CR;
      var sx = W + m - (W + 2 * m) * u, sy = Hh / 2;
      tp.style.width = w + 'px'; tp.style.transform = 'translate(' + (sx - w / 2) + 'px,' + (sy - w * 0.47) + 'px)';
      tp.style.opacity = 1; pl.style.opacity = 0; sh.style.opacity = 0;
      /* ONLY THE PLANE (owner, 2026-12-20: "when the plane flys across, everything on the page should turn black and scene
         1 should only have the plane flying horizontally"): the page goes black as the layer fades in (.5 s, lw.css), the
         header, caption and Skip stand down (html.lw-s1); a click or any key still skips. Was: the map under the plane,
         the dark coming up in the crossing's second half. */
      bg.style.opacity = 1; city.style.opacity = 0.004; dim.style.opacity = 1; tr.setAttribute('d', '');
      H.classList.add('lw-s1');
    }
    function place(T) {
      if (T < F.CR) return cross(T);
      var t = T - F.CR; bg.style.opacity = 1; tp.style.opacity = 0; H.classList.remove('lw-s1');
      var a = clamp(t / 450, 0, 1); pl.style.opacity = a; /* the plane comes up with the city, not at once */
      var p = flyAt(t), fr = camAt(p), k = fr.k, w = 160 * k * (1 + p.h / 900), W0 = 160 * k * 1.5;
      var sx = fr.x + p.gx * k, sy = fr.y + (p.gy - p.h + p.yb) * k; /* the plane: the ground point lifted by its height */
      /* drawn once at its largest and scaled on the compositor, never re-laid out per frame (was: its width set each frame) */
      if (W0 !== pw0) { pw0 = W0; pl.style.width = W0 + 'px'; }
      pl.style.transform = 'translate(' + (sx - W0 / 2) + 'px,' + (sy - W0 * 0.36) + 'px) scale(' + (w / W0) + ') rotate(' + p.pitch + 'deg)';
      var lo = Math.max(0, 1 - p.h / 260); /* the shadow sharpens and darkens as the ground comes up */
      sh.style.cssText = 'width:' + (w * 0.8) + 'px;height:' + (w * 0.26) + 'px;opacity:' + a * (0.12 + 0.4 * lo) + ';filter:blur(' + (2 + 10 * (1 - lo)) + 'px);' +
        'transform:translate(' + (fr.x + p.gx * k - w * 0.4) + 'px,' + (fr.y + p.gy * k - w * 0.13) + 'px) rotate(30deg)';
      if (!path.length || t - path[path.length - 1][2] > 60) path.push([p.gx, p.gy - p.h, t]);
      tr.setAttribute('d', path.map(function (q, i) { return (i ? 'L' : 'M') + (fr.x + q[0] * k).toFixed(1) + ' ' + (fr.y + q[1] * k).toFixed(1); }).join('') + 'L' + sx.toFixed(1) + ' ' + sy.toFixed(1));
      /* the city comes up under the plane between 1.2 and 3.0 s; the dim over it lifts by touchdown */
      var c = clamp(t / 1300, 0, 1); c = c * c * (3 - 2 * c); city.style.opacity = Math.max(c, 0.004); /* no empty frame between */
      /* never fully transparent: an invisible layer is not drawn, so the city's first drawing would land mid-flight */
      dim.style.opacity = 1 - clamp((t - 1400) / 2400, 0, 1);
      o.classList.toggle('is-down', t >= F.TA); o.classList.toggle('no-svg', !drawn);
      var i = 0; while (i + 1 < F.cap.length && T >= F.cap[i + 1][0]) i++; if (i !== ci) { ci = i; caption(i); }
      mk.style.transform = 'translate(' + (fr.x + 456 * k) + 'px,' + (fr.y + 511 * k) + 'px)';
      if (k !== bk) { bk = k; box.style.width = F.BOX[2] * k + 'px'; box.style.height = F.BOX[3] * k + 'px'; } /* moved, never re-laid out */
      box.style.transform = 'translate(' + (fr.x + F.BOX[0] * k) + 'px,' + (fr.y + F.BOX[1] * k) + 'px)';
    }
    function land() { if (done) return; done = true; cancelAnimationFrame(raf); H.classList.remove('lw-s1'); toAbout(o); }
    o.addEventListener('click', land); addEventListener('keydown', function kd() { removeEventListener('keydown', kd); land(); });
    place(0);
    /* the clock starts once the layer with the city attached has painted (three frames), so the one-time cost of drawing
       the city falls before the plane moves, not in the middle of the flight */
    requestAnimationFrame(function () { o.classList.add('is-on'); requestAnimationFrame(function () { requestAnimationFrame(function () { raf = requestAnimationFrame(tick); }); }); });
    function tick(now) { if (!t0) t0 = now; var t = now - t0, E = F.CR + F.TA + F.TR; place(Math.min(t, E)); if (t >= E) return land(); raf = requestAnimationFrame(tick); }
    /* the hand-over: About is built here, under the flight (the address becomes /#/about without a reload; Back
       returns to the map through the router's own hashchange), then the flight dissolves into the room */
    function toAbout(o) {
      gone = true;
      try { history.pushState(null, '', '/#/about'); } catch (e) { location.href = '/#/about'; return; }
      /* Back: the router still holds the Landing (it never saw this address), so leaving /#/about reloads the map */
      addEventListener('popstate', function () { if (!/^#\/about(\/|$)/.test(location.hash)) location.reload(); });
      var old = o.parentNode;
      LW.page = 'about'; H.classList.remove('lw-landing'); H.classList.add('lw-about');
      if (pre) {
        pre.removeAttribute('inert'); old.style.background = 'transparent';
        [].forEach.call(old.children, function (c) { if (c !== o) c.style.visibility = 'hidden'; });
      } else { old.id = ''; LW.buildAbout(); document.getElementById('lw').appendChild(o); old.remove(); old = null; }
      document.title = 'About · Sarthak Sahoo, Product Designer';
      setTimeout(function () { o.classList.add('is-gone'); setTimeout(function () { o.remove(); if (old) { old.remove(); pre.style.zIndex = ''; } H.classList.remove('lw-flying'); }, F.END + 50); }, 120);
    }
  }

  /* ================================================================ WHAT STAYS OUT OF THE WAY
     The board underneath keeps running its own code; it is hidden and inert, and 05W's inputs (wheel, swipe, keys that
     start the journey to /projects) stand down while html.lw is set (w05.js checks LW.on). */
  function quietBoard() {
    var v = document.getElementById('vf'); if (v) { v.setAttribute('inert', ''); v.setAttribute('aria-hidden', 'true'); }
    /* THE BOARDS HELD (owner, 2026-12-21: "about me is laggy"): the hidden board's frames kept their own animation loops
       running under the Landing and About, one of them querying its whole document every frame (about 4% of a slowed
       phone's time, all the time). Here no one can see them, and every route change is a full load, so each frame's
       loops and animations are held for good, as the Pause control holds them (app.js frames()). */
    function hold() { if (!v) return; [].forEach.call(v.querySelectorAll('iframe'), function (f) {
      var w, d; try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }
      if (!w || !d || w.__lwHeld) return; w.__lwHeld = 1;
      w.requestAnimationFrame = function () { return 0; }; w.__pfPaused = true; if (w.__vfGate) w.__vfGate.set(true); /* loops that kept app.js's gated function hold at their next frame */
      var st = d.createElement('style'); st.textContent = '*,*::before,*::after{animation-play-state:paused!important}'; (d.head || d.documentElement).appendChild(st);
      f.addEventListener('load', function () { w.__lwHeld = 0; hold(); });
    }); }
    if (v) { hold(); new MutationObserver(hold).observe(v, { childList: true, subtree: true }); }
  }

  function start() {
    quietBoard();
    if (LW.page === 'landing') {
      buildLanding(); if (!still()) cityPrep();
      /* About, from anywhere on the Landing (header, phone menu), is the flight home */
      /* in the capture phase on window, ahead of the site router's own link handling (app.js), which would go at once */
      addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href="/#/about"]');
        if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); e.stopImmediatePropagation(); flyHome();
      }, true);
    }
    if (LW.page === 'about' && LW.buildAbout) LW.buildAbout();
    document.title = LW.page === 'about' ? 'About · Sarthak Sahoo, Product Designer' : 'Sarthak Sahoo, Product Designer';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
