/* 05W | 26A · Abstract System, Warm (owner-approved 2026-12-01; Figma page "05W | 26A · Abstract System, Warm FINAL
   HANDOFF", the visual and interaction source of truth). Dark theme only; the light theme keeps VFINAL2 unchanged.

   ONE PERSISTENT CITY. The Landing and the Projects district are two civic squares of one deterministic city
   (tools/w05_build.py: square A at cell 7,7, square B at 27,-5). One camera (world point C at screen focal f, scale s)
   frames both; "View Projects" travels it from A to B (handoff M-01) while the VFINAL2 sheets leave Plinth A and become
   the Orbit (M-02) and the light grades from sunset to night (M-03). Nothing is a crossfade between pages except the
   reduced-motion alternative.

   THE BOARD STAYS THE BOARD. The VFINAL2 Landing board is mounted as before (its Orbit runtime, live slots, prototypes,
   phone gallery, header and menu are untouched). The Landing mode hides it and shows the 05W composition, built from the
   board's own copy and portrait (moved, never retyped); the Projects mode (/projects) shows the board's Orbit (desktop,
   >= 1170 x 731) or its vertical gallery (narrower), restyled per the handoff.

   ROUTES. /projects is a real path (projects/index.html is the same shell, written by tools/bust.py); the Landing CTA
   and the "Projects" links pushState into it, Back / Forward travel the camera the other way, a direct visit opens the
   district at rest. Hash routes (#/carry ...) are unchanged. */
(function () {
  'use strict';
  var W05 = window.W05 = { on: false };
  var BASE = 'assets/vf/w05/';
  var KX = 0.70711, KY = 0.40825, CELL = 54;
  var A = [7, 7], B = [27, -5];
  var M = null, host = null, root = null, isD = false, narrow = false, phone = false, mode = 'landing';
  var world, cam, dusk, night, plinth, sculpt, sheets = [], hero, wash, glow, up, shade, floorG, haze, nGrade, grade, veil = null;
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
    if (phone) { var k = W / 390; return { C: A, s: 0.62 * k, f: [W / 2, H - 0.239 * H] }; }
    var kt = W / 820; return { C: A, s: 0.81 * kt, f: [W / 2, H - 170 * (H / 1180)] };
  }
  function camDistrict() {
    var W = window.innerWidth, H = window.innerHeight;
    if (isD) { /* square B under the Orbit's own ring, at the ring's own scale (orbit ring 7.19 cells) */
      var rs = root && (root.querySelector('.stage .ringsv circle') || root.querySelector('.stage .ringsv'));
      if (rs) { var r = rect(rs); if (r.width > 20) return { C: B, s: (r.width / 2) / (7.19 * CELL), f: [r.left + r.width / 2, r.top + r.height / 2] }; }
    }
    var k = Math.min(W / 390, 1.4); return { C: B, s: 0.40 * k, f: [W / 2, H * 0.66] };
  }
  function at(c) {
    var k = c.s / M.s0, p = isoW(c.C[0], c.C[1]), tx = c.f[0] - p[0] * k, ty = c.f[1] - p[1] * k;
    cam.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + k.toFixed(5) + ')';
    cur = c;
    /* the light pools follow Plinth A on screen */
    var pt = M.plinth.top, sx = tx + pt[0] * k, sy = ty + pt[1] * k, g = k / 0.8984;
    glow.style.left = sx + 'px'; glow.style.top = (sy + 10 * g) + 'px'; glow.style.width = (1180 * g) + 'px'; glow.style.height = (732 * g) + 'px';
    up.style.left = sx + 'px'; up.style.top = (sy - 20 * g) + 'px'; up.style.width = (360 * g) + 'px'; up.style.height = (120 * g) + 'px';
    /* the reveals in the darkness (.w05-dim) follow the same anchors: Plinth A, and the camera's own focal point */
    var ws = world.style; ws.setProperty('--ax', sx.toFixed(1) + 'px'); ws.setProperty('--ay', sy.toFixed(1) + 'px');
    ws.setProperty('--fx', c.f[0].toFixed(1) + 'px'); ws.setProperty('--fy', c.f[1].toFixed(1) + 'px'); ws.setProperty('--g', g.toFixed(4));
    return { k: k, tx: tx, ty: ty };
  }
  function screenToWorld(x, y, t) { return [(x - t.tx) / t.k, (y - t.ty) / t.k]; }
  function mix(c0, c1, e) { return { C: [lerp(c0.C[0], c1.C[0], e), lerp(c0.C[1], c1.C[1], e)], s: lerp(c0.s, c1.s, e), f: [lerp(c0.f[0], c1.f[0], e), lerp(c0.f[1], c1.f[1], e)] }; }

  /* ---------------------------------------------------------------- the world */
  function img(src, cls, box, parent) {
    var i = el('img', cls, parent); i.alt = ''; i.decoding = 'async'; i.draggable = false;
    i.style.left = box[0] + 'px'; i.style.top = box[1] + 'px'; i.style.width = box[2] + 'px'; i.style.height = box[3] + 'px';
    if (src) i.src = src; return i;
  }
  function buildWorld(nightNow) {
    world = el('div', 'w05-world'); world.setAttribute('aria-hidden', 'true');
    if (narrow) world.classList.add('w05-narrow');
    cam = el('div', 'w05-cam', world);
    var q = ver ? '?v=' + ver : '';
    if (phone) {
      var pd = M.phone_dusk, pn = M.phone_night;
      dusk = img(BASE + 'world-phone-dusk.webp' + q, 'w05-dusk', [pd.x, pd.y, pd.w, pd.h], cam);
      night = img(null, 'w05-night', [pn.x, pn.y, pn.w, pn.h], cam); night.dataset.src = BASE + 'world-phone-night.webp' + q;
    } else {
      dusk = img(BASE + 'world-dusk.svg' + q, 'w05-dusk', [0, 0, M.W, M.H], cam);
      night = img(null, 'w05-night', [0, 0, M.W, M.H], cam); night.dataset.src = BASE + 'world-night.svg' + q;
    }
    if (nightNow) night.src = night.dataset.src;
    plinth = img(BASE + 'plinth.svg' + q, 'w05-plinth', M.plinth.box, cam);
    sculpt = el('div', 'w05-sculpt', cam);
    var sb = M.sculpture.box; sculpt.style.left = sb[0] + 'px'; sculpt.style.top = sb[1] + 'px'; sculpt.style.width = sb[2] + 'px'; sculpt.style.height = sb[3] + 'px';
    fetch(BASE + 'sculpture.svg' + q).then(function (r) { return r.text(); }).then(function (t) {
      sculpt.innerHTML = t; var s = sculpt.querySelector('svg'); if (s) { s.setAttribute('width', sb[2]); s.setAttribute('height', sb[3]); s.style.overflow = 'visible'; }
      sheets = [].slice.call(sculpt.querySelectorAll('.sheet'));
    }).catch(function () {});
    el('div', 'w05-dim', world); wash = el('div', 'w05-wash', world); glow = el('div', 'w05-glow', world); up = el('div', 'w05-up', world);
    shade = el('div', 'w05-shade', world); floorG = el('div', 'w05-floor', world); haze = el('div', 'w05-haze', world);
    nGrade = el('div', 'w05-night-grade', world); grade = el('div', 'w05-grade', world);
    document.body.insertBefore(world, document.body.firstChild);
  }
  function loadNight() { if (night && !night.src && night.dataset.src) night.src = night.dataset.src; }

  /* ---------------------------------------------------------------- the Landing composition (from the board's own nodes) */
  var heroParts = {};
  function buildHero() {
    hero = el('div', 'w05-hero lc'); hero.setAttribute('data-w05', 'hero');
    var src = root.querySelector('h1.h1'), face = root.querySelector('img.vf-me');
    var said = src ? src.textContent.replace(/\s+/g, ' ').trim() : '';
    var h = el('h1', 'h1 w05-h1', hero);
    /* one h1 per page: the board's own headline stays in place (hidden, it still sets the .lc geometry the board
       anchors to) but becomes a <p> with the same class and content, so the composed headline is the page's only h1 */
    if (src) { var p = document.createElement('p'); p.className = src.className; p.innerHTML = src.innerHTML; p.setAttribute('aria-hidden', 'true'); src.parentNode.replaceChild(p, src); }
    var fimg = face ? '<img class="w05-face" src="' + face.getAttribute('src') + '" alt="" width="54" height="54" decoding="async">' : '';
    if (/^I.m Rocky, a product designer and creative technologist\.$/.test(said)) {
      /* the approved composition: one size for every word, three phrase-locked lines; colour, the italic and the
         portrait carry the hierarchy; each role word keeps its own gradient */
      h.innerHTML = '<span class="ln"><span class="cn">I’m</span>' + fimg + '<em class="vf-rk w">Rocky</em><span class="cn">,</span></span>' +
        '<span class="ln"><span class="cn">a</span> <span class="vf-gt w">product</span> <span class="vf-gt w">designer</span> <span class="cn">and</span></span>' +
        '<span class="ln"><span class="vf-gt w">creative</span> <span class="vf-gt w">technologist</span><span class="cn">.</span></span>';
    } else if (src) { h.innerHTML = src.innerHTML; } /* copy changed upstream: keep it verbatim rather than guess */
    h.setAttribute('aria-label', said || 'Introduction');
    var sub = root.querySelector('.vf-sub'); if (sub) { sub.classList.add('w05-sub'); hero.appendChild(sub); }
    var id = el('p', 'w05-id', hero), idSrc = root.querySelector('.lc > p.g') || root.querySelector('header .g[data-mc]');
    id.textContent = idSrc ? idSrc.textContent.replace(/\s+/g, ' ').trim() : 'Sarthak Sahoo · Product Designer · Austin, TX';
    if (!/Sarthak Sahoo/.test(id.textContent)) id.textContent = 'Sarthak Sahoo · ' + id.textContent;
    var orSrc = root.querySelector('.or[lang="or"]'); if (orSrc) { var o = el('span', 'or', id); o.lang = 'or'; o.textContent = orSrc.textContent; }
    var logos = !narrow && root.querySelector('.vf-logos'); if (logos) { logos.classList.add('w05-logos'); hero.appendChild(logos); }
    var cta = el('a', 'w05-cta', hero); cta.href = '/projects'; cta.innerHTML = 'View Projects <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 8h12M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    cta.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('projects', true); });
    var pill = null, nav = !narrow && root.querySelector('header.hd nav');
    if (nav) {
      pill = el('nav', 'w05-pill', hero); pill.setAttribute('aria-label', 'Primary');
      var first = true;
      [].forEach.call(nav.querySelectorAll('a'), function (a) {
        if (!first) el('i', '', pill); first = false;
        var b = el('a', '', pill); b.textContent = a.textContent.trim(); b.href = a.getAttribute('href');
        if (a.target) { b.target = a.target; b.rel = a.rel; }
        if (/start here/i.test(b.textContent)) b.setAttribute('aria-current', 'page');
        if (/^projects$/i.test(b.textContent)) projectsLink(b);
      });
    }
    heroParts = { h: h, sub: sub, id: id, logos: logos, cta: cta, pill: pill };
    host.insertBefore(hero, host.firstChild);
  }
  function layoutHero() {
    var W = window.innerWidth, H = window.innerHeight, P = heroParts, c = camLanding();
    if (!P.h) return;
    if (!narrow) {
      var su = Math.min(W / 1440, H / 900), sh = su * (W < 1300 ? 0.95 : 1), sb = Math.max(1, su), tv = W >= 1900 && H <= 1100;
      var mx = Math.round(Math.max(88 * su, W * 0.05, 48)), y = Math.round(200 * H / 900);
      P.h.style.setProperty('--w05-h', (92 * sh).toFixed(1) + 'px'); P.h.style.left = mx + 'px'; P.h.style.top = y + 'px';
      y += P.h.offsetHeight + 25 * sb;
      if (P.sub) { P.sub.style.left = mx + 'px'; P.sub.style.top = y + 'px'; P.sub.style.transform = 'scale(' + sb + ')'; P.sub.style.transformOrigin = '0 0'; y += P.sub.offsetHeight * sb + 44 * sb; }
      P.id.style.left = mx + 'px'; P.id.style.top = y + 'px'; P.id.style.transform = 'scale(' + sb + ')'; P.id.style.transformOrigin = '0 0'; y += P.id.offsetHeight * sb + 65 * sb;
      var kk = c.s / 0.6752, R = c.f[0] + (1352 - 1096.1) * kk, CY = c.f[1] + (647 - 564.8) * kk, safe = tv ? 96 : mx;
      P.cta.style.transform = 'scale(' + sb + ')'; P.cta.style.width = 'auto';
      if (W - R >= safe) {
        /* the CTA stands off the plinth's front-right corner, as in the frames */
        P.cta.style.transformOrigin = '100% 50%';
        P.cta.style.left = 'auto'; P.cta.style.right = Math.round(W - R) + 'px'; P.cta.style.top = Math.round(CY - 26) + 'px';
      } else {
        /* narrow landscape (1024 - ~1300): clamping the corner position onto the screen pushed the CTA over the plinth;
           it joins the copy column under the identity line instead, and the logos move down by its height */
        P.cta.style.transformOrigin = '0 0';
        P.cta.style.right = 'auto'; P.cta.style.left = mx + 'px'; P.cta.style.top = Math.round(y - 33 * sb) + 'px'; y += 52 * sb + 32 * sb - 33 * sb;
      }
      if (P.logos) { P.logos.style.left = mx + 'px'; P.logos.style.top = y + 'px'; P.logos.style.width = (520 * sb) + 'px'; }
      if (P.pill) { P.pill.style.transform = 'translateX(-50%) scale(' + sb + ')'; P.pill.style.transformOrigin = '50% 100%'; P.pill.style.left = '50%';
        P.pill.style.top = 'auto'; P.pill.style.bottom = Math.round(tv ? 54 : (900 - 817 - 46) * sb + 20) + 'px'; }
      /* short landscape screens (e.g. 1280x800): when the copy column would run into the pill nav, the whole column
         rises together (never above 120px, clear of the header) instead of the two overlapping */
      var low = P.logos || (P.cta.style.left !== 'auto' ? P.cta : null);
      if (P.pill && low) {
        var over = rect(low).bottom - (rect(P.pill).top - 20), lift = Math.min(Math.max(over, 0), Math.round(200 * H / 900) - 120);
        if (lift > 0) [P.h, P.sub, P.id, P.logos, P.cta.style.left !== 'auto' ? P.cta : null].forEach(function (n) { if (n) n.style.top = Math.round(parseFloat(n.style.top) - lift) + 'px'; });
      }
    } else if (phone) {
      var k = Math.min(W / 390, 1.15), fs = 37 * k, x = Math.round(20 * k);
      P.h.style.setProperty('--w05-h', fs.toFixed(1) + 'px'); P.h.style.lineHeight = '1.12'; P.h.style.left = x + 'px'; P.h.style.top = Math.round(150 * Math.min(1, H / 844)) + 'px';
      var yy = P.h.offsetTop + P.h.offsetHeight + 24;
      if (P.sub) { P.sub.style.left = x + 'px'; P.sub.style.top = yy + 'px'; P.sub.style.fontSize = '15px'; P.sub.style.maxWidth = Math.min(300 * k, W - 2 * x) + 'px'; P.sub.style.transform = ''; yy += P.sub.offsetHeight + 12; }
      P.id.style.left = x + 'px'; P.id.style.top = yy + 'px'; P.id.style.fontSize = '12px'; P.id.style.transform = '';
      var cw = W - 2 * x; P.cta.style.left = x + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = cw + 'px'; P.cta.style.top = Math.round(H - 34 - 52) + 'px'; P.cta.style.transform = '';
    } else {
      var kt = W / 820, f2 = 74 * Math.min(kt, 1.2), x2 = Math.round(48 * kt);
      P.h.style.setProperty('--w05-h', f2.toFixed(1) + 'px'); P.h.style.left = x2 + 'px'; P.h.style.top = Math.round(150 * H / 1180) + 'px';
      var y2 = P.h.offsetTop + P.h.offsetHeight + 24;
      if (P.sub) { P.sub.style.left = x2 + 'px'; P.sub.style.top = y2 + 'px'; P.sub.style.transform = ''; y2 += P.sub.offsetHeight + 28; }
      P.id.style.left = x2 + 'px'; P.id.style.top = y2 + 'px'; P.id.style.transform = ''; y2 += P.id.offsetHeight + 32;
      P.cta.style.left = x2 + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = 'auto'; P.cta.style.top = y2 + 'px'; P.cta.style.transform = '';
    }
  }

  /* ---------------------------------------------------------------- Projects mode additions */
  var ptitle = null;
  function buildProjects() {
    if (isD) {
      ptitle = el('div', 'w05-ptitle'); ptitle.style.left = '160px'; ptitle.style.top = '150px';
      ptitle.innerHTML = '<h2>Projects</h2><span class="w05-seg" role="group" aria-label="View"><a href="/projects" aria-current="page">Orbit</a><a href="/#/projects">Grid</a></span>';
      root.appendChild(ptitle);
      /* ORBIT HEADER (handoff A · Desktop 03 Orbit): the five links centred, Projects current; at the right, Book a call
         (the site's own booking link, as on About) beside the pause and theme controls, which app.js puts in the nav
         after this runs, so they are moved into the right-hand group a tick later. Résumé ↗ is in the frame but has no
         target anywhere on the site (disabled on About too), so it is not added. */
      var hd = root.querySelector('header.hd'), hn = hd && hd.querySelector('nav');
      if (hd && hn && !hd.querySelector('.w05-hr')) {
        var hr = el('div', 'w05-hr', hd), bk = el('a', 'w05-book', hr);
        bk.href = 'https://calendly.com/rockysahooart/30min'; bk.target = '_blank'; bk.rel = 'noopener'; bk.textContent = 'Book a call';
        setTimeout(function () { [].forEach.call(hn.querySelectorAll('.vf-ctl'), function (b) { hr.appendChild(b); });
          /* after the board's Projects links are rewritten to /projects (below): mark the current one */
          [].forEach.call(hn.querySelectorAll('a'), function (a) { if (/^\/projects\/?$/.test(a.getAttribute('href') || '')) a.setAttribute('aria-current', 'page'); }); }, 0);
      }
      /* "← Introduction" with the portrait, bottom right (handoff A · Desktop 03 Orbit): the visible way back to the
         Landing; the same reverse journey as Back */
      var face = root.querySelector('img.vf-me'), intro = el('a', 'w05-intro', document.body); intro.href = '/';
      intro.innerHTML = '<span aria-hidden="true">←</span> Introduction' + (face ? '<img src="' + face.getAttribute('src') + '" alt="" width="40" height="40" decoding="async">' : '');
      intro.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('landing', true); });
    }
    [].forEach.call(root.querySelectorAll('a[href]'), function (a) { var h = a.getAttribute('href'); if (/^(\.\/)?#\/projects$|^\.\/#projects$|^#projects$/.test(h) && !a.closest('.w05-seg')) projectsLink(a); });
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
      t.innerHTML = '<h2>Projects</h2><span class="w05-seg" role="group" aria-label="View"><a href="/projects" aria-current="page">Gallery</a><a href="/#/projects">Grid</a></span>';
      gal.parentNode.insertBefore(t, gal);
    }
    var figs = root.querySelectorAll('.vf-gal .vf-fig');
    [].forEach.call(figs, function (f) {
      var a = f.querySelector('.art'); if (!a) return;
      var p = f.querySelector('.w05-cplinth') || el('img', 'w05-cplinth', f);
      if (!p.src) { p.alt = ''; p.src = BASE + 'plinth-compact.svg' + (ver ? '?v=' + ver : ''); }
      var fr = f.getBoundingClientRect(), ar = a.getBoundingClientRect(); if (!ar.width) return;
      var w = Math.min(fr.width * 0.9, Math.max(ar.width * 1.05, 200)), h = w * (M.compact ? M.compact.box[3] / M.compact.box[2] : 0.62);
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
    mode = m; H5().setAttribute('data-w05', m);
    if (m === 'projects') loadNight();
    document.title = m === 'projects' ? 'Projects · Sarthak Sahoo, Product Designer' : 'Sarthak Sahoo, Product Designer';
  }
  function rest() { at(mode === 'projects' ? camDistrict() : camLanding()); }
  /* the project navigation under the page title (board px: the title at 150, the filter label 230 below the column top) */
  function lcLift() {
    if (!isD) return; var lc = root.querySelector('.lc'), lab = lc && lc.querySelector('.lab'); if (!lab) return;
    root.style.setProperty('--w05-lcdy', '0px');
    var z = root.__vfz || 1, off = (rect(lab).top - rect(lc).top) / z;
    root.style.setProperty('--w05-lcdy', (-(off - 88)).toFixed(1) + 'px');
  }
  function lock(on) {
    if (on && !veil) { veil = el('div', 'w05-veil', document.body); veil.addEventListener('click', skip); veil.addEventListener('touchstart', skip, { passive: true }); }
    if (!on && veil) { veil.remove(); veil = null; }
    if (host) { if (on) host.setAttribute('inert', ''); else host.removeAttribute('inert'); }
  }
  function skip() { if (travelling) travelling.skip = true; }
  function onKey(e) { if (travelling && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skip(); } }
  function focusHeading() {
    var t = mode === 'projects' ? (root.querySelector('.w05-ptitle h2') || root.querySelector('.vf-gal h3') || root.querySelector('h2, h3')) : heroParts.h;
    if (t) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
    var lr = document.getElementById('w05-live') || el('p', 'sr', document.body); lr.id = 'w05-live'; lr.setAttribute('aria-live', 'polite');
    lr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; lr.textContent = mode === 'projects' ? 'Projects' : 'Introduction';
  }
  /* reduced motion / skip: a 200ms crossfade to the destination at rest, no camera, no morph */
  function crossfade(to, done) {
    grade.style.transition = 'opacity .1s linear'; grade.style.opacity = '1';
    setTimeout(function () { setMode(to); window.scrollTo(0, 0); rest(); resetSheets(); grade.style.opacity = '0'; setTimeout(function () { grade.style.transition = ''; if (done) done(); }, 110); }, 100);
  }
  function resetSheets() { sheets.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; }); if (sculpt) sculpt.style.opacity = ''; }
  function boardParts() {
    var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    /* the stage fades as one layer (Plinth B rising); the artwork inside it resolves after it */
    return { stage: q('.stage'),
      art: q('.stage > .art:not([hidden]), .stage .orbs, .stage .pg, .stage .r6nav'),
      ui: [q('.lc .lab, .lc .chips, .lc .r4f, .lc .idx, .lc .n9more'), q('.w05-ptitle'), q('.pns'), q('header.hd nav > a')],
      gal: q('.vf-gal, header.top .tr, .mnav, .closing') };
  }
  function style(list, o, ty) { list.forEach(function (e) { e.style.opacity = o; e.style.transform = ty ? 'translateY(' + ty + 'px)' : ''; }); }
  function clearStyle(p) { [].concat(p.stage, p.art, p.gal).concat.apply([], p.ui).forEach(function (e) { e.style.opacity = ''; e.style.transform = ''; e.style.transformOrigin = ''; }); p.ui.forEach(function (l) { style(l, '', 0); }); }

  function travel(to, done) {
    if (travelling) return;
    var fwd = to === 'projects';
    lock(true); document.addEventListener('keydown', onKey, true);
    loadNight();
    var c0 = cur || camLanding();
    /* measure the destination while still hidden: the board is laid out in every mode */
    H5().setAttribute('data-w05', 'travel'); window.scrollTo(0, 0);
    var P = boardParts(); clearStyle(P);
    var cD = camDistrict(), cL = camLanding(), c1 = fwd ? cD : cL;
    var dur = fwd ? 2360 : 1650, Tcam = fwd ? [430, 2170] : [300, 1520];
    /* the sheets' targets: the Orbit's visible orbs (or the first gallery figure) in world px of the final camera */
    var tf = (function () { var k = c1.s / M.s0, p = isoW(c1.C[0], c1.C[1]); return { k: k, tx: c1.f[0] - p[0] * k, ty: c1.f[1] - p[1] * k }; })();
    var targets = [];
    if (fwd) {
      var orbs = [].filter.call(root.querySelectorAll('.stage .orbs .orb, .stage > .art:not([hidden])'), function (e) { var r = rect(e); return r.width > 4 && r.height > 4; });
      if (!orbs.length) { var g0 = root.querySelector('.vf-gal .vf-fig'); if (g0) orbs = [g0]; }
      targets = orbs.map(function (e) { var r = rect(e); return screenToWorld(r.left + r.width / 2, r.top + r.height / 2, tf); });
    }
    /* the Orbit ring in world px of the final camera (desktop): its centre and its two iso semi-axes */
    var ring = null;
    if (fwd) { var rc = root.querySelector('.stage .ringsv circle'), rr = rc && rect(rc);
      if (rr && rr.width > 20) ring = { c: screenToWorld(rr.left + rr.width / 2, rr.top + rr.height / 2, tf), rx: rr.width / 2 / tf.k, ry: rr.height / 2 / tf.k }; }
    var sb = M.sculpture.box, sbc = [sb[0] + sb[2] / 2, sb[1] + sb[3] / 2];
    var homes = sheets.map(function (s) { var b = s.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }); /* the sculpture's viewBox is in world px */
    /* the active slab: the Orbit's front artwork (or the first gallery figure) */
    var act = fwd && root.querySelector('.stage > .art:not([hidden])'), ar = act && rect(act);
    var front = (ar && ar.width > 4) ? screenToWorld(ar.left + ar.width / 2, ar.top + ar.height / 2, tf) : (targets[0] || sbc);
    /* THE ORBIT IS ANCHORED TO SQUARE B. The board's stage (Plinth B, ring, nodes, artwork) is laid out where it rests
       under the district camera; during a journey it is carried by the same camera - moved and scaled about its resting
       point by the camera's offset and scale relative to that rest - so it rises in its square as the city arrives,
       never at a fixed spot on the screen ahead of it. */
    var tD = (function () { var k = cD.s / M.s0, p = isoW(cD.C[0], cD.C[1]); return { k: k, tx: cD.f[0] - p[0] * k, ty: cD.f[1] - p[1] * k }; })();
    var pB = isoW(cD.C[0], cD.C[1]), anch = [];
    P.stage.forEach(function (e) { var r = rect(e), z = e.offsetWidth ? r.width / e.offsetWidth : 1; if (!r.width) return;
      e.style.transformOrigin = ((cD.f[0] - r.left) / z).toFixed(1) + 'px ' + ((cD.f[1] - r.top) / z).toFixed(1) + 'px'; anch.push({ e: e, z: z }); });
    function anchor(tn) { var d = [tn.tx + pB[0] * tn.k - cD.f[0], tn.ty + pB[1] * tn.k - cD.f[1]], sc = tn.k / tD.k;
      anch.forEach(function (a) { a.e.style.transform = 'translate(' + (d[0] / a.z).toFixed(1) + 'px,' + (d[1] / a.z).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')'; }); }
    var t0 = performance.now(), T = { skip: false }; travelling = T;
    if (!fwd) { setMode('travel'); }
    function frame(now) {
      var t = Math.min(dur, now - t0);
      if (T.skip) { finish(true); return; }
      var e = ease(seg(t, Tcam[0], Tcam[1]));
      var tn = at(mix(c0, c1, e)); anchor(tn);
      if (fwd) {
        /* copy exits 120-420 (stagger 40, up 12px, ease-in) */
        var hs = [heroParts.h, heroParts.sub, heroParts.id, heroParts.logos, heroParts.cta, heroParts.pill].filter(Boolean);
        hs.forEach(function (n, i) { var u = seg(t, 120 + i * 40, 420 + i * 40); n.style.opacity = (1 - u).toFixed(3); n.style.translate = '0 ' + (-12 * u * u).toFixed(1) + 'px'; });
        /* light: dusk -> night 700-1900; the sunset overlays fall away by 1300 */
        var l = seg(t, 700, 1900);
        night.style.opacity = l.toFixed(3); dusk.style.opacity = (1 - l * 0.85).toFixed(3); nGrade.style.opacity = l.toFixed(3);
        var w = 1 - seg(t, 600, 1300); wash.style.opacity = (0.08 * w).toFixed(3); glow.style.opacity = (0.14 * w).toFixed(3); up.style.opacity = (0.26 * w).toFixed(3);
        shade.style.opacity = (1 - l).toFixed(3); haze.style.opacity = (1 - l).toFixed(3);
        /* Plinth A stays in its square (it moves with the world) and fades with the light into the dark */
        plinth.style.opacity = (1 - seg(t, 1300, 1900) * 0.6).toFixed(3);
        /* THE SHEETS (M-01/M-02, M-18 storyboard), in world px - they live in the camera, so they stay anchored to the
           city while it moves. Release 420-700: the stack lifts and fans as it leaves the sculpture. Flight 700-1520:
           each sheet takes its own arc (a quadratic through a point lifted above the midpoint, so it travels over the
           blocks, never through them) to its own place on the Orbit ring, shrinking to 46%, in stack order round the
           ring from the front. Merge 1520-1750: the last four sheets close onto the active slab (the front artwork) at
           its size while the other eight hold the ring. Resolve 1700-2020: the sheets fade as the artwork arrives.
           Without a ring (the narrow gallery) every sheet arcs to the first figure and merges there. */
        var rel = easeOut(seg(t, 420, 700)), fly = ease(seg(t, 700, 1520)), mg = ease(seg(t, 1520, 1750)), gone = seg(t, 1700, 2020);
        sheets.forEach(function (s, i) {
          var n = sheets.length, h = homes[i] || sbc, last = i >= n - 4;
          var r0 = [h[0] + (i - (n - 1) / 2) * 5 * rel, h[1] - (i * 7 + 10) * rel];
          var rp = front, rs = 0.46;
          if (ring) { var a = Math.PI / 2 + (i / n) * Math.PI * 2; rp = [ring.c[0] + Math.cos(a) * ring.rx, ring.c[1] + Math.sin(a) * ring.ry]; }
          var mid = [(r0[0] + rp[0]) / 2, Math.min(r0[1], rp[1]) - 160], u = fly, v = 1 - u;
          var x = v * v * r0[0] + 2 * v * u * mid[0] + u * u * rp[0], y = v * v * r0[1] + 2 * v * u * mid[1] + u * u * rp[1];
          var sc = 1 - (1 - rs) * u;
          if (last || !ring) { x += (front[0] - x) * mg; y += (front[1] - y) * mg; sc += (0.9 - sc) * mg; }
          s.style.transform = 'translate(' + (x - h[0]).toFixed(1) + 'px,' + (y - h[1]).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
          s.style.opacity = (last || !ring ? 1 - gone : 1 - seg(t, 1600, 1950)).toFixed(3);
        });
        /* Plinth B (the Orbit's own) rises 1400-1750; the art resolves 1700-2020; the UI in five steps from 1750 */
        var pb = easeOut(seg(t, 1400, 1750)); P.stage.forEach(function (e) { e.style.opacity = pb.toFixed(3); });
        style(P.art, easeOut(seg(t, 1700, 2020)).toFixed(3), 0);
        P.ui.forEach(function (l2, i) { var u = easeOut(seg(t, 1750 + i * 60, 2110 + i * 60)); style(l2, u.toFixed(3), (8 * (1 - u)).toFixed(1)); });
        var gu = easeOut(seg(t, 1700, 2200)); style(P.gal, gu.toFixed(3), (8 * (1 - gu)).toFixed(1));
      } else {
        /* return (M-04): the UI leaves first, the camera plays the path back, the sheets re-stack on Plinth A, the Landing re-arrives */
        var uo = 1 - seg(t, 0, 160); P.ui.forEach(function (l3) { style(l3, uo.toFixed(3), (8 * (1 - uo)).toFixed(1)); }); style(P.art, uo.toFixed(3), 0); style(P.gal, uo.toFixed(3), 0);
        P.stage.forEach(function (e) { e.style.opacity = (1 - seg(t, 120, 520)).toFixed(3); });
        var l4 = 1 - seg(t, 300, 1300);
        night.style.opacity = l4.toFixed(3); dusk.style.opacity = (1 - l4 * 0.85).toFixed(3); nGrade.style.opacity = l4.toFixed(3);
        var w2 = seg(t, 900, 1500); wash.style.opacity = (0.08 * w2).toFixed(3); glow.style.opacity = (0.14 * w2).toFixed(3); up.style.opacity = (0.26 * w2).toFixed(3);
        shade.style.opacity = (1 - l4).toFixed(3); haze.style.opacity = (1 - l4).toFixed(3); plinth.style.opacity = '';
        var back = seg(t, 1100, 1500); sheets.forEach(function (s) { s.style.transform = ''; s.style.opacity = back.toFixed(3); });
        var hs2 = [heroParts.h, heroParts.sub, heroParts.id, heroParts.logos, heroParts.cta, heroParts.pill].filter(Boolean);
        hs2.forEach(function (n, i) { var u = easeOut(seg(t, 1160 + i * 180 * 0.5, 1650 + i * 90)); n.style.opacity = u.toFixed(3); n.style.translate = '0 ' + (8 * (1 - u)).toFixed(1) + 'px'; });
      }
      if (t < dur) requestAnimationFrame(frame); else finish(false);
    }
    function finish(skipped) {
      travelling = null; arrived = performance.now();
      var end = function () {
        [night, dusk, nGrade, wash, glow, up, shade, haze, plinth].forEach(function (n) { n.style.opacity = ''; });
        [heroParts.h, heroParts.sub, heroParts.id, heroParts.logos, heroParts.cta, heroParts.pill].filter(Boolean).forEach(function (n) { n.style.opacity = ''; n.style.translate = ''; });
        clearStyle(P); resetSheets();
        document.removeEventListener('keydown', onKey, true); lock(false); focusHeading(); if (done) done();
      };
      if (skipped) { crossfade(to, end); return; }
      setMode(to); rest(); end();
    }
    requestAnimationFrame(frame);
  }

  function go(to, animate) {
    if (to === mode || travelling) return;
    if (to === 'projects') { try { sessionStorage.setItem('w05-from', 'landing'); } catch (e) {} history.pushState({ w05: 'projects' }, '', '/projects'); }
    else history.pushState({ w05: 'landing' }, '', '/');
    move(to, animate);
  }
  function move(to, animate) {
    if (!animate || still()) { lock(true); crossfade(to, function () { lock(false); arrived = performance.now(); focusHeading(); }); return; }
    travel(to);
  }
  window.addEventListener('popstate', function () {
    if (!W05.on) return;
    var to = /\/projects\/?$/.test(location.pathname) ? 'projects' : 'landing';
    if (location.hash && location.hash.charAt(1) === '/') return; /* hash routes belong to the router */
    if (to !== mode) move(to, true);
  });

  /* ---------------------------------------------------------------- scroll and swipe: the same journey as the CTA
     One controller: a deliberate downward wheel / trackpad scroll, an upward swipe, or PageDown / ArrowDown on the Landing
     calls go('projects', true) - exactly what View Projects calls - so the camera path, sculpture, light, history entry
     (/projects) and final state are identical whichever way the visitor moves. Deliberate means: wheel distance is summed
     over a short window (lines and pages normalised to px) and must pass 90px; a swipe must travel 60px and outrun 40px
     of sideways drift. Small trackpad touches never trigger it, and a gesture already under way while a journey runs is
     swallowed (one journey at a time; the page never scrolls under the camera). On desktop Projects, the same deliberate
     upward wheel at the top of the page - and only when the Orbit has not used the wheel itself - travels back; it needs
     a fresh gesture (200ms of wheel silence after arriving), so a trackpad's momentum cannot bounce the visitor back.
     Touch has no reverse gesture (pulling down at the top is the browser's own refresh): Back, the brand and the
     menu return to the Landing. */
  var wsum = 0, wlast = 0, wquiet = 0, ty0 = null, tx0 = 0;
  function journeyFree() { return W05.on && !travelling && !document.getElementById('vf-loading'); }
  function onWheel(e) {
    if (!W05.on) return;
    var now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (now - wlast > 200) { wsum = 0; wquiet = now; } /* a new gesture starts after 200ms of wheel silence */
    wlast = now; /* timed during a journey too, so its momentum is recognised as the same gesture on arrival */
    if (travelling) { e.preventDefault(); return; }
    if (mode === 'landing') {
      e.preventDefault(); /* the Landing is one scene: the wheel moves the camera, never the page */
      if (dy <= 0 || !journeyFree()) { wsum = 0; return; }
      wsum += dy; if (wsum >= 90) { wsum = 0; go('projects', true); }
    } else if (mode === 'projects') {
      /* the tail of the gesture that started the journey (trackpad momentum) is swallowed: the page starts at the top
         and is released to the visitor at their next, separate scroll */
      if (wquiet < arrived) { e.preventDefault(); wsum = 0; return; }
      if (narrow) return;
      if (dy >= 0 || e.defaultPrevented || window.scrollY > 0 || !journeyFree() || now - arrived < 600 || wquiet < arrived) { wsum = 0; return; }
      wsum += dy; if (wsum <= -90) { wsum = 0; e.preventDefault(); go('landing', true); }
    }
  }
  var tstart = 0;
  function onTouchStart(e) { tstart = performance.now(); ty0 = e.touches.length === 1 ? e.touches[0].clientY : null; tx0 = ty0 === null ? 0 : e.touches[0].clientX; }
  function onTouchMove(e) {
    if (!W05.on) return;
    if (travelling || (mode === 'projects' && tstart < arrived)) { e.preventDefault(); return; } /* a swipe begun before arrival never scrolls the gallery */
    if (mode !== 'landing' || ty0 === null || !journeyFree()) return;
    var t = e.touches[0], dy = ty0 - t.clientY, dx = Math.abs(t.clientX - tx0);
    if (Math.abs(dy) > dx) e.preventDefault(); /* the Landing is one scene: a vertical drag never scrolls or flings the page */
    if (dy > 60 && dy > dx + 40) { ty0 = null; go('projects', true); }
  }
  function onScrollKey(e) {
    if (mode !== 'landing' || !journeyFree() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'PageDown' && e.key !== 'ArrowDown') return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); go('projects', true);
  }
  var arrived = 0;

  /* ---------------------------------------------------------------- mount */
  W05.active = function (theme, k) { return theme === 'dark' && k === 'landing'; };
  W05.range = function () { return (window.innerWidth < 1170 || window.innerHeight < 731) ? 'm' : 'd'; };
  W05.isProjects = function () { return /\/projects\/?$/.test(location.pathname); };
  W05.mount = function (c, opt) {
    host = c.el; root = host.querySelector('.root'); if (!root) return;
    isD = opt.RG !== 'm'; ver = opt.ver || '';
    var W = window.innerWidth; narrow = !(W >= 1024 && W > window.innerHeight); phone = W < 600;
    M = window.W05_META; if (!M) return;
    W05.on = true;
    mode = opt.projects ? 'projects' : 'landing';
    buildWorld(mode === 'projects');
    buildHero(); buildProjects();
    setMode(mode);
    var relayout = function () { if (travelling) return; layoutHero(); lcLift(); rest(); galleryPlinths(); };
    relayout();
    window.addEventListener('resize', function () { clearTimeout(relayout.t); relayout.t = setTimeout(relayout, 120); });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onScrollKey);
    try { document.fonts.ready.then(relayout); } catch (e) {}
    setTimeout(relayout, 450); setTimeout(relayout, 1600); /* after vf2Fit and the board's own placement */
    try { new MutationObserver(function () { clearTimeout(relayout.m); relayout.m = setTimeout(galleryPlinths, 80); }).observe(root, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) {}
    /* the night world arrives after the Landing has painted */
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1800); }; idle(loadNight);
    if (mode === 'projects') { try { var y = sessionStorage.getItem('w05-y'); if (y != null) { sessionStorage.removeItem('w05-y'); setTimeout(function () { window.scrollTo(0, +y); }, 60); } } catch (e) {} }
    /* leaving Projects for a case study: remember where the visitor was, so "← Projects" restores it */
    root.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"], a[href^="./#/"]'); if (a && mode === 'projects') { try { sessionStorage.setItem('w05-y', String(window.scrollY)); sessionStorage.setItem('w05-ret', '1'); } catch (x) {} } }, true);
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
