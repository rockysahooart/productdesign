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
  if (!landing && !about) return;
  var LW = window.LW = { on: true, page: landing ? 'landing' : 'about' };
  H.classList.add('lw', 'lw-' + LW.page);

  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function still() { return RM || H.classList.contains('vf-still'); }
  function el(t, c, p, html) { var e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function narrow() { return innerWidth < 900; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var CAL = 'https://calendly.com/rockysahooart/30min', CV = '/Sarthak-Sahoo-Product-Designer.pdf?v=f4b26207';
  var ILLO = 'https://rockysahooart.framer.website/', MUSIC = 'https://soundcloud.com/rocky-sahoo';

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
    { k: 'cl', n: '01', sw: 'Craigslist cars', name: 'Craigslist cars', f: null, d: null, href: '/#/craigslist',
      made: 'people looking for a used car on their phone.', felt: null,
      sum: 'In a paid challenge, I redesigned how Craigslist’s iPhone app finds used cars nearby.' },
    { k: 'scale', n: '10', sw: 'Scale', name: 'Scale', f: null, d: null, href: 'https://github.com/rockysahooart/underground-mvp', ext: 1,
      cta: 'See the project', made: 'music teachers and the students who book them.', felt: null,
      sum: 'I’m designing and building a marketplace where students book music teachers.' }
  ];
  LW.projects = P;

  /* ================================================================ THE MAP
     One dot grid across the US, Canada and southern-to-central Mexico (assets/vf/lw/map.js, sampled from the Figma
     layers). Three colours: grey (everyone), amber (reaches downstream, the most numerous), yellow (designed for, at real
     sites, with a soft glow). Turning a project on updates the map in place: each dot eases from its old colour to its
     new one, and the view eases to the new frame. It can be dragged (mouse on desktop, press and drag on a phone). */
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
  var COL = [[104, 116, 137, 0.62], [232, 168, 84, 1], [255, 224, 32, 1]];

  function Map(box, coarse) {
    var m = this, D = mapData(coarse); m.D = D; m.box = box;
    m.cv = el('canvas', '', box); m.cx = m.cv.getContext('2d');
    m.from = new Uint8Array(D.N); m.to = new Uint8Array(D.N); m.t = 1;
    m.v = { s: 1, x: 0, y: 0 }; m.v0 = null; m.v1 = null; m.vt = 1; m.dx = 0; m.dy = 0;
    m.raf = 0; m.size();
    /* dragging: pointer capture on the map; a press that moves under 4px is a tap (the phone lowers its sheet on one) */
    var st = null;
    box.addEventListener('pointerdown', function (e) { if (e.button) return; st = { x: e.clientX, y: e.clientY, dx: m.dx, dy: m.dy, moved: false, id: e.pointerId }; });
    box.addEventListener('pointermove', function (e) { if (!st || e.pointerId !== st.id) return; var ddx = e.clientX - st.x, ddy = e.clientY - st.y;
      if (!st.moved && Math.abs(ddx) + Math.abs(ddy) < 4) return;
      if (!st.moved) { st.moved = true; try { box.setPointerCapture(st.id); } catch (x) {} box.classList.add('is-drag'); }
      var lim = m.lim(); m.dx = clamp(st.dx + ddx, -lim[0], lim[0]); m.dy = clamp(st.dy + ddy, -lim[1], lim[1]); m.draw(); });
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
    for (var k = 0; k < D.N; k++) a[k] = f && f[k] ? 2 : (down && g && g[k] ? 1 : 0);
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
    var paths = {}, k, x, y, key;
    for (k = 0; k < D.N; k++) {
      x = D.x[k] * s + ox; y = D.y[k] * s + oy;
      if (x < -r || y < -r || x > W + r || y > Hh + r) continue;
      key = m.t >= 1 ? m.to[k] * 4 + m.to[k] : m.from[k] * 4 + m.to[k];
      (paths[key] || (paths[key] = [])).push(x, y);
    }
    var keys = Object.keys(paths).sort(function (a, b) { return (a % 4) - (b % 4); }); /* yellow last, on top */
    keys.forEach(function (key) {
      var a = COL[(key / 4) | 0], b = COL[key % 4], q = m.t >= 1 ? 1 : e, pts = paths[key];
      var col = 'rgba(' + Math.round(a[0] + (b[0] - a[0]) * q) + ',' + Math.round(a[1] + (b[1] - a[1]) * q) + ',' + Math.round(a[2] + (b[2] - a[2]) * q) + ',' + (a[3] + (b[3] - a[3]) * q).toFixed(3) + ')';
      var glow = key % 4 === 2;
      c.fillStyle = col; c.shadowBlur = glow ? 5 * d * q : 0; c.shadowColor = glow ? 'rgba(255,214,77,.75)' : 'transparent';
      c.beginPath();
      for (var i = 0; i < pts.length; i += 2) { c.moveTo(pts[i] + r, pts[i + 1]); c.arc(pts[i], pts[i + 1], r, 0, 6.2832); }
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
  /* "I've made work lighter for (bankers)." The bracket names the direct users, once through, then rests on the first
     (owner's Concept 6 list, Figma 1297:239; 1.8 s each). Reduced motion, the site's pause and screen readers get the
     resting sentence. It stops for good on the first interaction, a hidden tab waits (WCAG 2.2.2). */
  var ROT = ['bankers', 'billing teams', 'clinicians', 'patients', 'music teachers', 'car buyers', 'Texans', 'bankers'];

  function header(root, cur) {
    var hd = el('header', 'lw-hd', root);
    el('a', 'lw-name', hd, 'Sarthak Sahoo').href = '/';
    var nav = el('nav', 'lw-nav', hd); nav.setAttribute('aria-label', 'Site');
    [['Home', '/'], ['Projects', '/'], ['About', '/#/about']].forEach(function (l) { var a = el('a', '', nav, l[0]); a.href = l[1]; if (l[0] === cur) a.setAttribute('aria-current', 'page'); });
    var bk = el('a', 'lw-book', nav, 'Book a call <span aria-hidden="true">↗</span>'); bk.href = CAL; bk.target = '_blank'; bk.rel = 'noopener';
    var more = el('button', 'lw-more', hd, '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1.9" fill="#F5F0E5"/><circle cx="10" cy="10" r="1.9" fill="#F5F0E5"/><circle cx="16" cy="10" r="1.9" fill="#F5F0E5"/></svg>');
    more.type = 'button'; more.setAttribute('aria-label', 'Menu'); more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', 'lw-menu');
    /* the phone menu: a popover (handoff 5A, chosen), Projects, About / Illustration, Music / Resume, Book a call */
    var scrim = el('div', 'lw-scrim', root); scrim.hidden = true;
    var menu = el('nav', 'lw-menu', root); menu.id = 'lw-menu'; menu.hidden = true; menu.setAttribute('aria-label', 'Menu');
    menu.innerHTML = '<a href="/">Projects</a><a href="/#/about">About</a><hr><a href="' + ILLO + '" target="_blank" rel="noopener">Illustration</a>' +
      '<a href="' + MUSIC + '" target="_blank" rel="noopener">Music</a><hr><a href="' + CV + '" target="_blank" rel="noopener">Resume <small>PDF</small></a>' +
      '<a href="' + CAL + '" target="_blank" rel="noopener">Book a call <small aria-hidden="true">↗</small></a>';
    function open(on) {
      more.setAttribute('aria-expanded', String(on));
      if (on) { scrim.hidden = menu.hidden = false; requestAnimationFrame(function () { root.classList.add('lw-menu-on'); }); menu.querySelector('a').focus(); }
      else { root.classList.remove('lw-menu-on'); setTimeout(function () { if (!root.classList.contains('lw-menu-on')) scrim.hidden = menu.hidden = true; }, RM ? 0 : 220); }
    }
    more.addEventListener('click', function () { open(more.getAttribute('aria-expanded') !== 'true'); });
    scrim.addEventListener('click', function () { open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') { open(false); more.focus(); } });
    return hd;
  }

  function rotate(box) {
    var sp = box.firstChild, i = 0, timer = 0, done = false;
    function width(w) { var t = el('span', '', box.parentNode); t.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; t.textContent = '(' + w + ')'; var x = t.getBoundingClientRect().width; t.remove(); return x; }
    function stop() { done = true; clearTimeout(timer); box.classList.remove('is-out'); sp.textContent = '(' + ROT[0] + ')'; box.style.width = ''; }
    function next() {
      if (done) return;
      if (document.hidden || still()) { timer = setTimeout(next, 600); return; }
      i++; if (i >= ROT.length) { done = true; box.style.width = ''; return; }
      box.style.width = box.getBoundingClientRect().width + 'px';
      box.classList.add('is-out');
      timer = setTimeout(function () {
        sp.textContent = '(' + ROT[i] + ')'; box.style.width = width(ROT[i]) + 'px'; box.classList.remove('is-out');
        timer = setTimeout(next, 1800);
      }, 300);
    }
    if (still()) return;
    ['pointerdown', 'keydown', 'wheel'].forEach(function (ev) { document.addEventListener(ev, function () { if (!done && i > 0) stop(); else done = true; clearTimeout(timer); }, { once: true, capture: true }); });
    timer = setTimeout(next, 1800);
  }

  function buildLanding() {
    var root = el('div', '', document.body); root.id = 'lw';
    var mapBox = el('div', 'lw-map', root); mapBox.setAttribute('aria-hidden', 'true');
    el('div', 'lw-veil', root);
    header(root, 'Projects');
    var main = el('main', 'lw-copy', root);
    var h1 = el('h1', 'lw-title lw-serif', main);
    h1.innerHTML = '<span class="lw-vh">I’ve made work lighter for bankers.</span><span aria-hidden="true">I’ve made work <span class="lw-light">lighter</span> for <span class="lw-rot"><span>(bankers)</span></span>.</span>';
    el('p', 'lw-calm lw-serif', main, 'Most of my work happens quietly, inside other people’s days.');
    el('p', 'lw-sub', main, 'I’m Sarthak, a product designer. It’s the kind of software you only notice when it’s bad. I try to keep it that way. Most of the people it reaches never see it: borrowers, patients, people across North America.');
    var eye = el('p', 'lw-eye', main, 'Turn a project on'); eye.id = 'lw-eye';
    var ul = el('ul', 'lw-sws', main); ul.setAttribute('aria-labelledby', 'lw-eye');
    var hint = el('p', 'lw-hint', main, 'Turn a project on to see who it reached.');
    var down = el('button', 'lw-down', root, '<span class="lw-tg" aria-hidden="true"></span>Show downstream'); down.type = 'button'; down.setAttribute('role', 'switch'); down.setAttribute('aria-checked', 'true');
    el('div', 'lw-legend', root, '<span>Designed for: the people who used it</span><span>Reaches downstream: the people it touches</span>').setAttribute('aria-hidden', 'true');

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
    function view() {
      var W = innerWidth, Hh = innerHeight, sh = LW.sheetTop ? LW.sheetTop() : null;
      if (narrow()) {
        var s0 = 0.47 * W / 402;
        if (S.proj && sh != null) { var b = litBox(S.proj), top = 96, R = [16, top, W - 32, Math.max(120, sh - top - 20)];
          var base = fitBox([210, 120, 1110, 800], R); if (!b) return base;
          var pad = 50; return fitBox([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], R, base.s, base.s * 3.2); }
        return { s: s0, x: W / 2 - 655 * s0, y: 45 + (Hh - 874) * 0.08 };
      }
      if (LW.panelW && S.proj) { var pw = LW.panelW(), aw = W - pw, s1 = 0.9 * Math.min(Hh / 900, aw / 800);
        return { s: s1, x: aw / 2 - 650 * s1, y: Hh * 0.862 - 851 * s1 }; }
      var s = Math.max(W / 1439, (Hh - 14) / 851 * 0.95);
      return { s: s, x: (W - 1439 * s) / 2 + (1439 * s > W ? (720 - 660) * s : 0), y: 14 * s };
    }
    function choose(p, user) {
      S.proj = p;
      sws.forEach(function (b) { b.setAttribute('aria-checked', String(b.__p === p)); });
      hint.style.opacity = p ? '0' : '';
      if (LW.onChoose) LW.onChoose(p, user);
      map.set(map.cats(p, S.down), view());
    }
    down.addEventListener('click', function () { S.down = !S.down; down.setAttribute('aria-checked', String(S.down)); map.set(map.cats(S.proj, S.down)); });
    map.set(map.cats(null, true), view(), true);
    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (narrow() !== (map.D === mapData(true))) { location.reload(); return; } map.size(); map.set(map.to, view(), true); }, 60); });
    buildPanel(LW.landing);
    rotate(h1.querySelector('.lw-rot'));
    try { document.fonts.ready.then(function () { map.draw(); }); } catch (e) {}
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
    var root = L.root, ul = root.querySelector('.lw-sws'), main = root.querySelector('.lw-copy'), hint = root.querySelector('.lw-hint');
    el('div', 'lw-blur', root).setAttribute('aria-hidden', 'true');
    var pn = el('section', 'lw-panel', root); pn.id = 'lw-panel'; pn.setAttribute('aria-labelledby', 'lw-pt');
    var grab = el('div', 'lw-grab', pn); grab.setAttribute('aria-hidden', 'true');
    var pin = el('div', 'lw-pin', pn), scroll = el('div', 'lw-pscroll', pn), scn = el('div', 'lw-scn', scroll);
    var x = el('button', 'lw-x', scn, '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="#F2EBE0" stroke-width="1.4" stroke-linecap="round"/></svg>');
    x.type = 'button'; x.setAttribute('aria-label', 'Close the project');
    var pb = el('div', 'lw-pb', scroll), h2 = el('h2', 'lw-pt lw-serif', pb); h2.id = 'lw-pt'; h2.tabIndex = -1;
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
    function top(d) { var Hh = innerHeight; return d === 'full' ? Math.max(170, Hh * 0.23) : d === 'low' ? Hh - 118 : Hh * 0.5; }
    function setDet(d, quiet) { det = d; var ty = top(d) - 96; pn.style.setProperty('--sy', ty + 'px'); root.classList.toggle('lw-full', d === 'full');
      if (!quiet) refit(); if (d === 'full') setTimeout(function () { if (window.PSCN) PSCN.fit(); }, 430); }
    LW.sheetTop = function () { return narrow() && cur ? top(det) : null; };
    function refit() { L.map.set(L.map.to, L.view()); }

    function host(p) {
      if (!window.PSCN) { if (tries++ < 60) setTimeout(function () { if (cur === p) host(p); }, 250); return; }
      tries = 0; scn.hidden = !PSCN.host(scn, p.n);
    }
    function fill(p) {
      h2.textContent = p.name;
      chain.innerHTML = '<li>' + MADE + '<p><b>Made for</b> ' + p.made + '</p></li>' + (p.felt ? '<li>' + FELT + '<p><b>Felt by</b> ' + p.felt + '</p></li>' : '');
      sum.textContent = p.sum; note.textContent = p.note || ''; note.hidden = !p.note;
      cta.href = p.href; cta.innerHTML = (p.cta || 'Read the case study') + ' ' + (p.ext ? ARRX : ARR);
      if (p.ext) { cta.target = '_blank'; cta.rel = 'noopener'; } else { cta.removeAttribute('target'); cta.removeAttribute('rel'); }
      var nx = P[(P.indexOf(p) + 1) % P.length]; next.innerHTML = 'Next: ' + nx.sw + ' ' + ARR; next.__p = nx;
    }
    LW.onChoose = function (p) {
      var was = cur; cur = p;
      if (p) {
        fill(p); root.classList.add('lw-open');
        if (narrow()) { if (ul.parentNode !== pin) pin.appendChild(ul); if (!was) setDet('half', true); scroll.scrollTop = 0; }
        else pn.scrollTop = 0;
        host(p);
      } else {
        root.classList.remove('lw-open', 'lw-full'); if (ul.parentNode !== main) main.insertBefore(ul, hint);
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

    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { root.style.setProperty('--pw', pw() + 'px'); if (cur && narrow()) setDet(det, true); if (window.PSCN) PSCN.fit(); }, 80); });
  }

  /* ================================================================ WHAT STAYS OUT OF THE WAY
     The board underneath keeps running its own code; it is hidden and inert, and 05W's inputs (wheel, swipe, keys that
     start the journey to /projects) stand down while html.lw is set (w05.js checks LW.on). */
  function quietBoard() {
    var v = document.getElementById('vf'); if (v) { v.setAttribute('inert', ''); v.setAttribute('aria-hidden', 'true'); }
  }

  function start() {
    quietBoard();
    if (LW.page === 'landing') buildLanding();
    if (LW.page === 'about' && LW.buildAbout) LW.buildAbout();
    document.title = LW.page === 'about' ? 'About · Sarthak Sahoo, Product Designer' : 'Sarthak Sahoo, Product Designer';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
