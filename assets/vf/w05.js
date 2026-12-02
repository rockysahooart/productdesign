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
  var NVS = 0.40, PSN = 0.72, DUSK = 0.68, NITE = 0.62, /* the dimmed cities, as w05.css */ dGrade = null, traffic = null, goVia = false, world, cam, dusk, night, plinth, sculpt, sheets = [], hero, wash, glow, up, shade, floorG, haze, nGrade, grade, veil = null;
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
     one; only its scale and focal point change. */
  function fitNarrow(s, fx) {
    var P = heroParts, H = window.innerHeight, k = s / M.s0, Ay = isoW(A[0], A[1])[1], pt = M.plinth.top[1];
    var Ts = pt - 186 * (vfEmb ? vfEmb.f : NVS) / 0.48, Pb = pt + PSN * 132.3, span = Pb - Ts;
    var yT = P.id ? P.id.offsetTop + P.id.offsetHeight : H * 0.46, yC = P.cta ? P.cta.offsetTop : H - 86;
    if (yC < H * 0.7) { yT = yC + 52; yC = H - 16; } /* tablet: the CTA is in the copy column; the stage is below it */
    var G = H < 720 ? 48 : 60, room = yC - 18 - (yT + G);
    /* never smaller than 0.42 (a 320 x 568 phone): there the plinth's foot passes behind the CTA rather than the
       sculpture shrinking to a token */
    if (span * k > room) k = Math.max(room / span, Math.min(k, 0.42));
    var top = yT + G + Math.max(0, room - span * k) * 0.5;
    return { C: A, s: k * M.s0, f: [fx, top - (Ts - Ay) * k] };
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
    /* by transform only (was left / top / width / height: a layout and a repaint of two screen-blended pools on every
       camera frame - the costliest part of a journey frame on a phone) */
    glow.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + (sy + 10 * g).toFixed(1) + 'px) scale(' + g.toFixed(4) + ') translate(-50%,-50%)';
    up.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + (sy - 20 * g).toFixed(1) + 'px) scale(' + g.toFixed(4) + ') translate(-50%,-50%)';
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
    /* MOVING TRAFFIC (owner, 2026-12-01 addendum; tools/w05_traffic.py): the generator's own low-poly vehicles driving
       its own lanes, masked by every volume in front of their lane, so they pass behind buildings, never over them.
       It sits on the dusk city (dimmed with it) and under the night city, so it goes with the Landing light. Desktop and
       tablet only (a phone keeps the painted traffic in its raster); fetched once the Landing has painted; still under
       reduced motion, the site's pause, Save-Data or a modest device (4 cores / 4 GB or fewer); off away from the Landing. */
    if (!phone && M.traffic) {
      traffic = el('div', 'w05-traffic'); cam.insertBefore(traffic, night);
      var tb = M.traffic.box; traffic.style.left = tb[0] + 'px'; traffic.style.top = tb[1] + 'px'; traffic.style.width = tb[2] + 'px'; traffic.style.height = tb[3] + 'px';
      var lite = false; try { lite = !!(navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4); } catch (e) {}
      if (lite) traffic.classList.add('w05-lite');
      var tq = function () { fetch(BASE + 'traffic.svg' + q).then(function (r) { return r.text(); }).then(function (t) { traffic.innerHTML = t; trafficCull(); }).catch(function () {}); };
      (window.requestIdleCallback || function (f) { return setTimeout(f, 1200); })(tq);
    }
    plinth = img(BASE + 'plinth.svg' + q, 'w05-plinth', M.plinth.box, cam);
    /* RESTRAINED BASES (owner, 2026-12-01 addendum: the square bases overpowered the sculpture and the work). Plinth A
       at 80%, uniformly - width, depth and extrusion together, so the iso geometry holds - about the centre of its top
       face, where the VFINAL sculpture stands: the contact point does not move. Its ring and markers come with it. */
    plinth.style.transformOrigin = (M.plinth.top[0] - M.plinth.box[0]).toFixed(1) + 'px ' + (M.plinth.top[1] - M.plinth.box[1]).toFixed(1) + 'px';
    plinth.style.transform = 'scale(' + (narrow ? PSN : 0.8) + ')'; /* phone and tablet: 72% (addendum: the base restrained further there) */
    sculpt = el('div', 'w05-sculpt', cam);
    var sb = M.sculpture.box; sculpt.style.left = sb[0] + 'px'; sculpt.style.top = sb[1] + 'px'; sculpt.style.width = sb[2] + 'px'; sculpt.style.height = sb[3] + 'px';
    fetch(BASE + 'sculpture.svg' + q).then(function (r) { return r.text(); }).then(function (t) {
      sculpt.innerHTML = t; var s = sculpt.querySelector('svg'); if (s) { s.setAttribute('width', sb[2]); s.setAttribute('height', sb[3]); s.style.overflow = 'visible'; }
      sheets = [].slice.call(sculpt.querySelectorAll('.sheet'));
    }).catch(function () {});
    /* THE LANDING STAGE: VFINAL's own sculpture (recovered from the VFINAL Landing board by tools/w05_vfinal.py: its twelve
       sheet tracks, glaze, turn and ring, untouched) stands on Plinth A in the camera, so it belongs to the city. The
       05W sheets above (sculpture.svg) are the journey's sheets: hidden at rest, they take over from the emblem as the
       journey starts. Scale: the emblem's stack (a 180px sheet at the board's 0.4, ~102px across its diagonal) is
       sized to 48% of the 05W sculpture's width (owner, 2026-12-01 urgent addendum: smaller, for more air between the
       headline, the supporting type and the sculpture; was 62%). Presentation scale only - its geometry, forms, timing
       and easing are VFINAL's own. Its lowest sheet rests on the plinth's top face. */
    var vf0 = narrow ? NVS : 0.48, vb = el('div', 'w05-vf', cam), VS = vf0 * M.sculpture.box[2] / 102; /* phone and tablet 40% (addendum) */
    vb.style.left = M.plinth.top[0] + 'px'; vb.style.top = (M.plinth.top[1] - 60 * VS - 6) + 'px'; vb.style.transform = 'scale(' + VS.toFixed(4) + ')';
    vfEmb = { el: vb, s: VS, f: vf0 };
    if (!document.getElementById('w05-vfcss')) { var lk = document.createElement('link'); lk.id = 'w05-vfcss'; lk.rel = 'stylesheet'; lk.href = BASE + 'vfinal.css' + q; document.head.appendChild(lk); }
    fetch(BASE + 'vfinal.html' + q).then(function (r) { return r.text(); }).then(function (t) { vb.innerHTML = t; vfEdge(); vfHold(); }).catch(function () {});
    wash = el('div', 'w05-wash', world); glow = el('div', 'w05-glow', world); up = el('div', 'w05-up', world);
    shade = el('div', 'w05-shade', world); floorG = el('div', 'w05-floor', world); haze = el('div', 'w05-haze', world);
    nGrade = el('div', 'w05-night-grade', world); dGrade = el('div', 'w05-dgrade', world); grade = el('div', 'w05-grade', world);
    document.body.insertBefore(world, document.body.firstChild);
  }
  /* only the cars whose route crosses this view run (a car is a style and paint cost every frame wherever it is):
     the view in world px, from the dusk city's placement; re-run on resize from the full set */
  function trafficCull() {
    if (!traffic || !dusk) return;
    var g = traffic.querySelector('svg > g > g'); if (!g) return;
    if (!traffic.__all) traffic.__all = [].slice.call(g.querySelectorAll('use'));
    var d = dusk.getBoundingClientRect(); if (!d.width) return;
    var k = M.W / d.width, v = [-d.left * k, -d.top * k, (innerWidth - d.left) * k, (innerHeight - d.top) * k];
    traffic.__all.forEach(function (u) {
      var r = (u.getAttribute('data-r') || '').split(' ').map(Number), on = r.length === 4 && r[2] > v[0] && r[0] < v[2] && r[3] > v[1] && r[1] < v[3];
      if (on && !u.parentNode) g.appendChild(u); else if (!on && u.parentNode) u.parentNode.removeChild(u);
    });
  }
  function loadNight() { if (night && !night.src && night.dataset.src) { night.src = night.dataset.src; try { night.decode().then(function () { night.classList.add('w05-ready'); }).catch(function () {}); } catch (e) {} } }
  /* the night city is the only heavy asset a journey needs; fetched and decoded when the Landing has been idle a while
     (not on Save-Data), it no longer costs the first journey a long decode frame (83ms at 1440) */
  function nightIdle() { var sd = false; try { sd = !!(navigator.connection && navigator.connection.saveData); } catch (e) {} if (sd) return;
    var f = function () { if (!document.getElementById('vf-loading')) loadNight(); else setTimeout(nightIdle, 2000); };
    setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 4000 }); else f(); }, 2500); }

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
    var cta = el('a', 'w05-cta', hero); /* before the logos in reading order (both are placed, not flowed) */
    var logos = !narrow && root.querySelector('.vf-logos'); if (logos) { logos.classList.add('w05-logos'); hero.appendChild(logos); } cta.href = '/projects'; cta.innerHTML = 'View Projects <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 8h12M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
    /* READING ORDER (stability pass 2026-12-01: keyboard focus went Trusted by -> View Projects -> the pill -> the name ->
       pause -> theme, the header last). The hero is fixed and z-indexed, so where it sits in the DOM changes nothing on
       screen; after the board, the header (name, pause, theme) comes first, then View Projects, Trusted by, the pill. */
    host.appendChild(hero);
    var mb = root.querySelector(':scope > #mnb'), ht = root.querySelector(':scope > header.top'); /* phone: the name, then Menu (fixed: no visual change) */
    if (mb && ht && mb.compareDocumentPosition(ht) & 4) root.insertBefore(mb, ht.nextSibling);
  }
  function layoutHero() {
    var W = window.innerWidth, H = window.innerHeight, P = heroParts, c = camLanding();
    if (!P.h) return;
    /* the phone values below are inline; every other range starts from the shared rules (a rotation or resize) */
    if (!phone) { P.h.style.removeProperty('line-height'); if (P.sub) { P.sub.style.lineHeight = ''; P.sub.style.color = ''; } P.id.style.color = ''; var or0 = P.id.querySelector('.or'); if (or0) or0.style.display = ''; }
    if (!narrow) {
      var su = Math.min(W / 1440, H / 900), sh = su * (W < 1300 ? 0.95 : 1), sb = Math.max(1, su), tv = W >= 1900 && H <= 1100;
      /* the headline frame at 200 (Figma 789:8837): its first line is 113 tall around the 0.957em portrait, so the text of
         every line lands where Figma has it (219 / 313 / 407) */
      /* ultrawide (Figma 792:73, 2560x1440) is its own frame: the headline at 160 with its frame at 368, then the
         supporting line 33 below it, the identity 76 below that, the logos 28 below (all x H/1440) */
      var uk = W >= 2400 ? H / 1440 : 0;
      var mx = Math.round(Math.max(88 * su, W * 0.05, 48)), y = Math.round(uk ? 368 * uk : 200 * H / 900);
      P.h.style.setProperty('--w05-h', (uk ? 160 * uk : 92 * sh).toFixed(1) + 'px'); P.h.style.left = mx + 'px'; P.h.style.top = y + 'px';
      y += P.h.offsetHeight + (uk ? 33 * uk : 25 * sb);
      if (P.sub) { P.sub.style.left = mx + 'px'; P.sub.style.top = y + 'px'; P.sub.style.transform = 'scale(' + sb + ')'; P.sub.style.transformOrigin = '0 0'; y += P.sub.offsetHeight * sb + (uk ? 76 * uk : 44 * sb); }
      P.id.style.left = mx + 'px'; P.id.style.top = y + 'px'; P.id.style.transform = 'scale(' + sb + ')'; P.id.style.transformOrigin = '0 0'; y += P.id.offsetHeight * sb + (uk ? 28 * uk : 65 * sb);
      var kk = c.s / 0.6752, R = c.f[0] + (1352 - 1096.1) * kk, CY = c.f[1] + (647 - 564.8) * kk, safe = tv ? 96 : mx;
      P.cta.style.transform = 'scale(' + sb + ')'; P.cta.style.width = 'auto';
      if (W - R >= safe) {
        /* the CTA stands off the plinth's front-right corner, as in the frames */
        P.cta.style.transformOrigin = '100% 50%';
        P.cta.style.left = 'auto'; P.cta.style.right = Math.round(W - R) + 'px'; P.cta.style.top = Math.round(CY - 26) + 'px';
        if (uk) { P.cta.style.transformOrigin = '100% 0'; P.cta.style.top = P.id.style.top; } /* ultrawide: on the identity row (Figma 1086 / 1087) */
      } else {
        /* narrow landscape (1024 - ~1300): clamping the corner position onto the screen pushed the CTA over the plinth;
           it joins the copy column under the identity line instead, and the logos move down by its height */
        P.cta.style.transformOrigin = '0 0';
        P.cta.style.right = 'auto'; P.cta.style.left = mx + 'px'; P.cta.style.top = Math.round(y - 33 * sb) + 'px'; y += 52 * sb + 32 * sb - 33 * sb;
      }
      if (P.logos) { P.logos.style.left = mx + 'px'; P.logos.style.top = y + 'px'; P.logos.style.width = (520 * sb) + 'px'; }
      if (P.pill) { P.pill.style.transform = 'translateX(-50%) scale(' + sb + ')'; P.pill.style.transformOrigin = '50% 100%'; P.pill.style.left = '50%';
        P.pill.style.top = 'auto'; P.pill.style.bottom = Math.round(tv ? 54 : (900 - 817 - 47) * sb) + 'px'; } /* Figma: the 47px pill at 817 of 900 (36 below); it stood 20px higher */
      /* short landscape screens (e.g. 1280x800): when the copy column would run into the pill nav, the whole column
         rises together (never above 120px, clear of the header) instead of the two overlapping */
      var low = P.logos || (P.cta.style.left !== 'auto' ? P.cta : null);
      if (P.pill && low) {
        var over = rect(low).bottom - (rect(P.pill).top - 20), lift = Math.min(Math.max(over, 0), Math.round(200 * H / 900) - 120);
        if (lift > 0) [P.h, P.sub, P.id, P.logos, P.cta.style.left !== 'auto' ? P.cta : null].forEach(function (n) { if (n) n.style.top = Math.round(parseFloat(n.style.top) - lift) + 'px'; });
      }
    } else if (phone) {
      var k = Math.min(W / 390, 1.15), fs = 37 * k, x = Math.round(20 * k);
      /* Mobile 01 Landing (Figma 792:9355): the headline's three lines 41px apart at 37 (1.108; the shared 1.04 rule is
         !important, so this must be too), the supporting line and the byline in #A3A099, and no Odia line under the
         byline (the header carries the name) */
      P.h.style.setProperty('--w05-h', fs.toFixed(1) + 'px'); P.h.style.setProperty('line-height', '1.108', 'important'); P.h.style.left = x + 'px'; P.h.style.top = Math.round(150 * Math.min(1, H / 844)) + 'px';
      var yy = P.h.offsetTop + P.h.offsetHeight + 24;
      if (P.sub) { P.sub.style.left = x + 'px'; P.sub.style.top = yy + 'px'; P.sub.style.fontSize = '15px'; P.sub.style.lineHeight = '23px'; P.sub.style.color = '#A3A099'; P.sub.style.maxWidth = Math.min(300 * k, W - 2 * x) + 'px'; P.sub.style.transform = ''; yy += P.sub.offsetHeight + 12; }
      P.id.style.left = x + 'px'; P.id.style.top = yy + 'px'; P.id.style.fontSize = '12px'; P.id.style.color = '#A3A099'; P.id.style.transform = '';
      var orl = P.id.querySelector('.or'); if (orl) orl.style.display = 'none';
      var cw = W - 2 * x; P.cta.style.left = x + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = cw + 'px'; P.cta.style.top = Math.round(H - 34 - 52) + 'px'; P.cta.style.transform = '';
    } else {
      var kt = W / 820, f2 = 74 * Math.min(kt, 1.2), x2 = Math.round(48 * kt);
      /* iPad portrait 01 Landing (Figma 792:65881, 820x1180): the headline's text from 173 (frame 158), the supporting line 42 below
         it, the identity 28 below that, the CTA 34 below the Odia name (measured 2026-12-01; it stood 25-40px high) */
      P.h.style.setProperty('--w05-h', f2.toFixed(1) + 'px'); P.h.style.left = x2 + 'px'; P.h.style.top = Math.round(158 * H / 1180) + 'px'; /* the frame at 158: its first line holds the portrait */
      var y2 = P.h.offsetTop + P.h.offsetHeight + 42;
      if (P.sub) { P.sub.style.left = x2 + 'px'; P.sub.style.top = y2 + 'px'; P.sub.style.transform = ''; y2 += P.sub.offsetHeight + 28; }
      P.id.style.left = x2 + 'px'; P.id.style.top = y2 + 'px'; P.id.style.transform = ''; y2 += P.id.offsetHeight + 34;
      P.cta.style.left = x2 + 'px'; P.cta.style.right = 'auto'; P.cta.style.width = 'auto'; P.cta.style.top = y2 + 'px'; P.cta.style.transform = '';
    }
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
      filterPrune(); ctaLabels(); buildRail(); buildGrid();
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
      intro.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go('landing', true); });
    }
    [].forEach.call(root.querySelectorAll('a[href]'), function (a) { var h = a.getAttribute('href'); if (/^(\.\/)?#\/projects$|^\.\/#projects$|^#projects$/.test(h) && !a.closest('.w05-seg')) projectsLink(a); });
  }
  /* ---------------------------------------------------------------- Orbit | Grid (owner, 2026-12-01: frames 03 and 05) */
  var view = 'orbit', grid = null, rail = null;
  var SEG = '<span class="w05-seg" role="radiogroup" aria-label="View"><button type="button" role="radio" data-v="orbit" aria-checked="true">Orbit</button><button type="button" role="radio" data-v="grid" aria-checked="false" tabindex="-1">Grid</button></span>';
  function segWire(s) {
    if (!s) return;
    s.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) setView(b.dataset.v, true); });
    s.addEventListener('keydown', function (e) {
      if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
      e.preventDefault(); e.stopPropagation(); setView(view === 'orbit' ? 'grid' : 'orbit', true);
    });
  }
  function segSync() {
    [].forEach.call(document.querySelectorAll('.w05-ptitle .w05-seg button, .w05-grid .w05-seg button'), function (b) {
      var on = b.dataset.v === view; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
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
  function setView(v, user) {
    if (!grid || !isD) return;
    var was = view; view = v === 'grid' ? 'grid' : 'orbit';
    H5().setAttribute('data-w05-view', view); segSync();
    if (view === 'grid') grid.removeAttribute('inert');
    else { grid.setAttribute('inert', ''); H5().classList.remove('w05-navoff'); }
    try { sessionStorage.setItem('w05-view', view); } catch (e) {}
    if (was === view) return;
    if (mode === 'projects' && W05.isProjects()) { try { history.replaceState(history.state, '', location.pathname + (view === 'grid' ? '?view=grid' : '')); } catch (e) {} }
    if (view === 'grid') {
      /* keeping the selected project in view */
      var o = orbitIdx(), n = o.i >= 0 && o.li[o.i] && o.li[o.i].dataset.n, k = n && grid.__cards.filter(function (x) { return x.n === n; })[0];
      grid.scrollTop = 0; if (k && o.i > 3) { var r = k.li.getBoundingClientRect(); grid.scrollTop = Math.max(0, r.top - innerHeight / 2 + r.height / 2); }
    }
    if (user) { var b = document.querySelector((view === 'grid' ? '.w05-grid' : '.w05-ptitle') + ' .w05-seg button[aria-checked="true"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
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
    mode = m; H5().setAttribute('data-w05', m);
    if (m === 'projects') loadNight();
    document.title = m === 'projects' ? 'Projects · Sarthak Sahoo, Product Designer' : 'Sarthak Sahoo, Product Designer';
  }
  function rest() { at(mode === 'projects' ? camDistrict() : camLanding()); vfEdge(); }
  /* M-18 on the VFINAL sheets: the authored tracks draw each border as var(--bw) divided by the sheet's own scale, so
     --bw sets one on-screen weight for every state; it is chosen so that weight is 0.9px (0.7px on phones) through the
     board's 0.4, the stage scale and the camera */
  var vfEmb = null;
  /* one heavy animation at a time: while the Loading frame covers the page (a fresh visit), the emblem waits, paused; as
     the Loading hands off (its frame removed by app.js) the cycle starts from its first state, so every visitor sees
     VFINAL's sequence from the stack. The Loading itself is not touched. */
  function vfHold() {
    var ld = document.getElementById('vf-loading'); if (!ld || !vfEmb) return;
    var anims = function () { return vfEmb.el.getAnimations ? vfEmb.el.getAnimations({ subtree: true }) : []; };
    anims().forEach(function (a) { a.pause(); });
    var mo = new MutationObserver(function () { if (document.getElementById('vf-loading')) return; mo.disconnect();
      anims().forEach(function (a) { a.currentTime = 0; a.play(); }); });
    mo.observe(document.body, { childList: true });
  }
  function vfEdge() { if (!vfEmb || !cur) return; var e = vfEmb.el.querySelector('.emb'); if (!e) return;
    var k = cur.s / M.s0, w = phone ? 0.7 : 0.9; e.style.setProperty('--bw', (w / (0.4 * vfEmb.s * k)).toFixed(3) + 'px'); }
  /* the project navigation under the page title: "Filter" at 206 of the frame (Figma 03; board px = 2560 / 1440 per px,
     measured from the board's top; it was 88 below the column top) */
  function lcLift() {
    if (!isD) return; var lc = root.querySelector('.lc'), lab = lc && lc.querySelector('.lab'); if (!lab) return;
    root.style.setProperty('--w05-lcdy', '0px');
    var z = root.__vfz || 1, off = (rect(lab).top - rect(root).top) / z;
    root.style.setProperty('--w05-lcdy', (206 * 2560 / 1440 - off).toFixed(1) + 'px');
  }
  function lock(on) {
    if (on && !veil) { veil = el('div', 'w05-veil', document.body); veil.addEventListener('click', skip); veil.addEventListener('touchstart', skip, { passive: true }); }
    if (!on && veil) { veil.remove(); veil = null; }
    if (host) { if (on) host.setAttribute('inert', ''); else host.removeAttribute('inert'); }
  }
  function skip() { if (travelling) travelling.skip = true; }
  function onKey(e) { if (travelling && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skip(); } }
  function focusHeading() {
    /* phones: the gallery's own title (it was the first project's heading, off screen at 320) */
    var t = mode === 'projects' ? (root.querySelector('.w05-ptitle h2') || root.querySelector('.w05-gtitle h2') || root.querySelector('.vf-gal h3') || root.querySelector('h2, h3')) : heroParts.h;
    if (t) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
    var lr = document.getElementById('w05-live') || el('p', 'sr', document.body); lr.id = 'w05-live'; lr.setAttribute('aria-live', 'polite');
    lr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; lr.textContent = mode === 'projects' ? 'Projects' : 'Introduction';
  }
  /* reduced motion / skip: a 200ms crossfade to the destination at rest, no camera, no morph */
  function crossfade(to, done) {
    grade.style.transition = 'opacity .1s linear'; grade.style.opacity = '1';
    setTimeout(function () { setMode(to); window.scrollTo(0, 0); rest(); resetSheets(); grade.style.opacity = '0'; setTimeout(function () { grade.style.transition = ''; if (done) done(); }, 110); }, 100);
  }
  function resetSheets() { sheets.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; }); if (sculpt) sculpt.style.opacity = ''; if (vfEmb) { vfEmb.el.style.opacity = ''; vfEmb.el.style.visibility = ''; } }
  function boardParts() {
    var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    /* the stage fades as one layer (Plinth B rising); the artwork inside it resolves after it */
    return { stage: q('.stage'),
      art: q('.stage > .art:not([hidden]), .stage .orbs, .stage .pg, .stage .r6nav'),
      ui: [q('.pns'), q('.lc .lab, .lc .chips, .lc .r4f, .lc .idx, .lc .n9more'), q('.w05-ptitle, .w05-rail'), q('header.hd nav > a')],
      gal: q('.w05-gtitle, .mnav, .closing'), /* the header name stays (design review: it hard-cut out and back) */
      /* the narrow gallery fades by opacity only (its figures carry the board's own transforms): chapter 01's Glass
         Plinth is the square base the sheets form round, so it rises with the formation; everything else waits */
      galO: q('.vf-gal > .vf-ch:not(:first-child), .vf-gal > .vf-ch:first-child > :not(.vf-fig), .vf-gal > .vf-ch:first-child > .vf-fig > :not(.w05-cplinth)'),
      base: q('.vf-gal > .vf-ch:first-child .w05-cplinth') };
  }
  function style(list, o, ty) { list.forEach(function (e) { e.style.opacity = o; e.style.transform = ty ? 'translateY(' + ty + 'px)' : ''; }); }
  function clearStyle(p) { [].concat(p.stage, p.art, p.gal).concat.apply([], p.ui).forEach(function (e) { e.style.opacity = ''; e.style.transform = ''; e.style.transformOrigin = ''; }); p.ui.forEach(function (l) { style(l, '', 0); });
    [].concat(p.galO || [], p.base || []).forEach(function (e) { e.style.opacity = ''; e.style.filter = ''; }); }

  /* ================================================================ THE JOURNEY: one timeline, one progress value
     (owner, 2026-12-01: "scrolling should feel like directly manipulating the spatial world"; replaces the timed,
     threshold-triggered travel() and its separate return choreography).
     STATE. One journey object J and one number, J.p: 0 is the settled Landing, 1 the settled Projects. Every part of the
     scene - camera, light, the 05W sheets' release / flight / ring / merge, Plinth B, the Orbit's stage, artwork, page
     title, UI, the narrow gallery - is a pure function of p: pose(p) samples the approved forward timeline (M-01/M-02,
     storyboards C desktop and mobile) at t = p x 2360ms. Going back is the same timeline played backwards, so every
     state is reachable from either side, deterministic and reversible.
     INPUTS write to it, nothing else does:
       scrub  - wheel / trackpad (deltaY normalised to px, 1.25 viewport heights per journey) and touch drag (0.85
                heights) move a target J.pt; p follows it with light smoothing (18% per frame) so a fast flick runs
                ahead and a slow scroll creeps; when input stops, p stops. Direction can change at any moment.
                Touch release settles to the nearer end (or the end the finger was flicking toward).
       intent - View Projects, the header name, "Introduction", Back / Forward and PageDown / ArrowDown animate p from
                wherever it is to 0 or 1 (forward at the timeline's own speed, back 1.43x as the old return did).
     ROUTE. /projects or / is committed once, when p settles at 1 or 0 - never per scroll event; Back / Forward set the
     goal without adding an entry. BOUNDARY. The wheel is owned only on the Landing, during a journey, and at the very
     top of desktop Projects for a fresh upward gesture (a gesture that ended a journey is swallowed on arrival, so
     trackpad momentum never scrolls the page or bounces back). Everywhere else - the gallery, the Orbit page below its
     top, case studies, About - scrolling is the browser's own. Touch reverses from the top of the phone gallery with a
     deliberate pull (overscroll is contained there, so it is never the browser's refresh). VFINAL. The Landing stage's
     emblem is paused at its current state the moment a journey opens and resumes from there once the Landing is fully
     settled again; reduced motion (or the site's pause) keeps the non-cinematic crossfade. */
  /* THE GEOMETRIC SEQUENCE (owner, 2026-12-01 critical addendum; replaces the 2360ms timeline whose last sheets merged
     onto the artwork while it was already resolving). One timeline, ms:
       0-420      DEPARTURE   the copy leaves; VFINAL's emblem hands its stack to the journey sheets (same place, size)
       420-700                the stack lifts and fans
       430-1700   CAMERA      square A -> square B, dusk -> night, Plinth B and its ring rise (1250-1650)
       700-1700   FORMATION   all twelve sheets arc to evenly spaced places around the square base, each turning in the
                              ground plane to face round the ring, and decelerate to a stop
       1700-2700  HOLD        the completed radial arrangement stands still (nothing moves)
       2700-3300  REVEAL      the sheets give way as the artwork resolves (2700-3000), then the title and description,
                              the index, the page title and rail, the navigation (from 2820, 80ms apart)
     A click (View Projects, Projects in any navigation, Back / Forward) plays it in real time, hold included; scroll and
     touch scrub the same p, and a forward scrub cannot pass the hold until the formation has stood for 700ms. */
  var DUR = 3300, BACK = DUR / 2000, LAND = 1700 / DUR, HOLD = 2700 / DUR, J = null, arrived = 0, raf = 0;
  function vfPause(on) { if (!vfEmb || document.getElementById('vf-loading')) return;
    (vfEmb.el.getAnimations ? vfEmb.el.getAnimations({ subtree: true }) : []).forEach(function (a) { if (on) a.pause(); else a.play(); }); }
  function jOpen() {
    if (J) return J;
    var from = mode; loadNight(); vfPause(true);
    if (view === 'grid') setView('orbit'); /* the journey leaves from (and arrives at) the Orbit */
    /* measure the destination while still hidden: the board is laid out in every mode */
    H5().setAttribute('data-w05', 'travel'); window.scrollTo(0, 0);
    var P = boardParts(); clearStyle(P);
    var cL = camLanding(), cD = camDistrict();
    var tf = (function () { var k = cD.s / M.s0, p = isoW(cD.C[0], cD.C[1]); return { k: k, tx: cD.f[0] - p[0] * k, ty: cD.f[1] - p[1] * k }; })();
    var orbs = [].filter.call(root.querySelectorAll('.stage .orbs .orb, .stage > .art:not([hidden])'), function (e) { var r = rect(e); return r.width > 4 && r.height > 4; });
    if (!orbs.length) { var g0 = root.querySelector('.vf-gal .vf-fig'); if (g0) orbs = [g0]; }
    var targets = orbs.map(function (e) { var r = rect(e); return screenToWorld(r.left + r.width / 2, r.top + r.height / 2, tf); });
    /* the Orbit ring in world px of the district camera (desktop): its centre and its two iso semi-axes */
    var ring = null, rc = root.querySelector('.stage .ringsv circle'), rr = rc && rect(rc);
    if (rr && rr.width > 20) ring = { c: screenToWorld(rr.left + rr.width / 2, rr.top + rr.height / 2, tf), rx: rr.width / 2 / tf.k, ry: rr.height / 2 / tf.k };
    var sb = M.sculpture.box, sbc = [sb[0] + sb[2] / 2, sb[1] + sb[3] / 2];
    var homes = sheets.map(function (s) { var b = s.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }); /* the sculpture's viewBox is in world px */
    /* the active slab: the Orbit's front artwork (or the first gallery figure) */
    var act = root.querySelector('.stage > .art:not([hidden])'), ar = act && rect(act);
    var front = (ar && ar.width > 4) ? screenToWorld(ar.left + ar.width / 2, ar.top + ar.height / 2, tf) : (targets[0] || sbc);
    /* the narrow gallery's figure is fixed on the screen, not in the city: the sheets converge on its screen position
       through the moving camera (storyboard M06: at 80% of the path they are already gathering into chapter 01's figure) */
    var gf = !ring && root.querySelector('.vf-gal .vf-fig .art'), gr = gf && rect(gf), frontScr = gr && gr.width ? [gr.left + gr.width / 2, gr.top + gr.height / 2] : null;
    /* the narrow gallery's square base is chapter 01's compact Glass Plinth: the sheets form their ring around its top
       face, fixed on the screen like the figure */
    var gp = !ring && root.querySelector('.vf-gal .vf-fig .w05-cplinth'), gpr = gp && rect(gp), sring = null;
    if (!ring && (gpr && gpr.width || frontScr)) { var cx = gpr && gpr.width ? gpr.left + gpr.width / 2 : frontScr[0], cy = gpr && gpr.width ? gpr.top + gpr.height * 0.62 : frontScr[1];
      /* on the ground round the plinth's footing, wide enough that the front of the ring clears the base */
      var rx = Math.min(window.innerWidth * 0.385, 200); /* was 0.46W / 230: the outer sheets ran 15px off a 390 screen */ sring = { c: [cx, cy], rx: rx, ry: rx * 0.5774 }; }
    /* THE ORBIT IS ANCHORED TO SQUARE B: the board's stage (Plinth B, ring, nodes, artwork) is laid out where it rests
       under the district camera and is carried by the same camera, moved and scaled about its resting point */
    var pB = isoW(cD.C[0], cD.C[1]), anch = [];
    P.stage.forEach(function (e) { var r = rect(e), z = e.offsetWidth ? r.width / e.offsetWidth : 1; if (!r.width) return;
      e.style.transformOrigin = ((cD.f[0] - r.left) / z).toFixed(1) + 'px ' + ((cD.f[1] - r.top) / z).toFixed(1) + 'px'; anch.push({ e: e, z: z }); });
    J = travelling = { from: from, p: from === 'projects' ? 1 : 0, pt: null, goal: null, P: P, cL: cL, cD: cD, tf: tf, ring: ring, homes: homes,
      sbc: sbc, front: front, frontScr: frontScr, sring: sring, anch: anch, pB: pB, skip: false, last: 0, landAt: 0, touch: false };
    /* phone: the stack's start is held where it stood on screen under the Landing camera (pose), so the city pans away
       beneath the lifting sheets instead of carrying them off the left edge (design review 2026-12-01: all twelve went
       off screen at p 0.25-0.40, to -157px, and flew back in) */
    if (sring) { var t0 = at(cL); J.tL = { tx: t0.tx, ty: t0.ty, k: t0.k }; }
    J.pt = J.p; pose(J.p);
    return J;
  }
  /* an in-plane rotation of a sheet lying in the iso ground plane: M R M^-1 with M the iso projection, so a sheet turns
     about its own centre on the ground instead of spinning flat on the screen */
  function isoRot(th) { var c = Math.cos(th), s = Math.sin(th); return [c, s * KY / KX, -s * KX / KY, c]; } /* CSS matrix(a, b, c, d) */
  function pose(p) {
    var t = p * DUR, P = J.P, ring = J.ring, front = J.front;
    var tn = at(mix(J.cL, J.cD, ease(seg(t, 430, 1700))));
    var d = [tn.tx + J.pB[0] * tn.k - J.cD.f[0], tn.ty + J.pB[1] * tn.k - J.cD.f[1]], sk = tn.k / J.tf.k;
    J.anch.forEach(function (a) { a.e.style.transform = 'translate(' + (d[0] / a.z).toFixed(1) + 'px,' + (d[1] / a.z).toFixed(1) + 'px) scale(' + sk.toFixed(4) + ')'; });
    /* DEPARTURE: the copy exits 120-420 (stagger 40, up 12px, ease-in) */
    [heroParts.h, heroParts.sub, heroParts.id, heroParts.logos, heroParts.cta, heroParts.pill].filter(Boolean).forEach(function (n, i) {
      var u = seg(t, 120 + i * 40, 420 + i * 40); n.style.opacity = (1 - u).toFixed(3); n.style.translate = '0 ' + (-12 * u * u).toFixed(1) + 'px';
      n.style.visibility = u >= 1 ? 'hidden' : ''; }); /* gone: out of rendering (the headline's shimmer repainted every frame under 0 opacity) */
    /* VFINAL's emblem (paused where it was) hands its stack to the journey sheets in the same place */
    var hv = seg(t, 120, 420); if (vfEmb) { vfEmb.el.style.opacity = (1 - hv).toFixed(3); vfEmb.el.style.visibility = hv >= 1 ? 'hidden' : ''; } /* handed over: out of rendering (its layers held ~90 MB) */ if (sculpt) sculpt.style.opacity = hv.toFixed(3);
    /* light: dusk -> night with the camera, complete when the formation lands */
    var l = seg(t, 700, 1700);
    night.style.opacity = (l * NITE).toFixed(3); dusk.style.opacity = (DUSK * (1 - l * 0.85)).toFixed(3); if (traffic) traffic.style.opacity = (1 - l).toFixed(3); nGrade.style.opacity = l.toFixed(3); dGrade.style.opacity = l.toFixed(3);
    var w = 1 - seg(t, 600, 1300); wash.style.opacity = (0.08 * w).toFixed(3); glow.style.opacity = (0.14 * w).toFixed(3); up.style.opacity = (0.26 * w).toFixed(3);
    shade.style.opacity = (1 - l).toFixed(3); haze.style.opacity = (1 - l).toFixed(3);
    plinth.style.opacity = (1 - seg(t, 1100, 1700) * 0.6).toFixed(3);
    /* FORMATION: release 420-700 (the stack lifts and fans), then 700-1700 every sheet arcs over the blocks to its own
       place on the ring round the square base - evenly spaced, 30deg apart - shrinking to its ring size and turning in
       the ground plane by its place's angle; the cubic in-out ease brings each to a dead stop at 1700. They hold until
       the artwork resolves (2700-2950). */
    var rel = easeOut(seg(t, 420, 700)), fly = ease(seg(t, 700, 1700)), gone = seg(t, 2700, 2950);
    var sr = J.sring, rc = null, rx = 0, ry = 0, rs = ring ? 0.46 : 0.5;
    if (ring) { rc = ring.c; rx = ring.rx; ry = ring.ry; }
    else if (sr) { rc = screenToWorld(sr.c[0], sr.c[1], tn); rx = sr.rx / tn.k; ry = sr.ry / tn.k; }
    /* the journey sheets were drawn for VFINAL at 62% of the sculpture's width; they start at the emblem's present
       presentation scale (48%, phone and tablet 40%), about the plinth's top face, so the hand-over does not jump */
    var n = sheets.length, f0 = vfEmb ? vfEmb.f / 0.62 : 1, pt = M.plinth.top;
    sheets.forEach(function (s, i) {
      var h = J.homes[i] || J.sbc, a = Math.PI / 2 + (i / n) * Math.PI * 2, hs = [pt[0] + (h[0] - pt[0]) * f0, pt[1] + (h[1] - pt[1]) * f0];
      var r0 = [hs[0] + (i - (n - 1) / 2) * 5 * f0 * rel, hs[1] - (i * 7 + 10) * f0 * rel];
      if (sr && J.tL) r0 = screenToWorld(J.tL.tx + r0[0] * J.tL.k, J.tL.ty + r0[1] * J.tL.k, tn);
      var rp = rc ? [rc[0] + Math.cos(a) * rx, rc[1] + Math.sin(a) * ry] : front;
      var mid = [(r0[0] + rp[0]) / 2, Math.min(r0[1], rp[1]) - 160], u = fly, v = 1 - u;
      var x = v * v * r0[0] + 2 * v * u * mid[0] + u * u * rp[0], y = v * v * r0[1] + 2 * v * u * mid[1] + u * u * rp[1];
      var sc = f0 + (rs - f0) * u, m = isoRot((a - Math.PI / 2) * u);
      s.style.transform = 'translate(' + (x - h[0]).toFixed(1) + 'px,' + (y - h[1]).toFixed(1) + 'px) matrix(' + (m[0] * sc).toFixed(4) + ',' + (m[1] * sc).toFixed(4) + ',' + (m[2] * sc).toFixed(4) + ',' + (m[3] * sc).toFixed(4) + ',0,0)';
      s.style.opacity = (1 - gone).toFixed(3);
    });
    /* Plinth B and its ring rise under the arriving sheets; the work is revealed only after the hold */
    var pb = easeOut(seg(t, 1250, 1650)); P.stage.forEach(function (e) { e.style.opacity = pb.toFixed(3); });
    style(P.art, easeOut(seg(t, 2700, 3000)).toFixed(3), 0);
    P.ui.forEach(function (l2, i) { var u = easeOut(seg(t, 2820 + i * 80, 3120 + i * 80)); style(l2, u.toFixed(3), (8 * (1 - u)).toFixed(1)); });
    var gu = easeOut(seg(t, 2700, 3200)); style(P.gal, gu.toFixed(3), (8 * (1 - gu)).toFixed(1));
    /* filter: opacity(), not opacity: the board's own artwork entrance animates opacity, and an animation outranks an inline style */
    P.galO.forEach(function (e) { e.style.filter = gu > 0.999 ? '' : 'opacity(' + gu.toFixed(3) + ')'; }); P.base.forEach(function (e) { e.style.opacity = pb.toFixed(3); });
  }
  function jClose(end) {
    var to = end ? 'projects' : 'landing', P = J.P, pop = J.pop, user = J.goal !== null;
    [night, dusk, nGrade, dGrade, wash, glow, up, shade, haze, plinth].concat(traffic ? [traffic] : []).forEach(function (n) { n.style.opacity = ''; });
    [heroParts.h, heroParts.sub, heroParts.id, heroParts.logos, heroParts.cta, heroParts.pill].filter(Boolean).forEach(function (n) { n.style.opacity = ''; n.style.translate = ''; n.style.visibility = ''; });
    clearStyle(P); resetSheets(); J = travelling = null; arrived = performance.now();
    document.removeEventListener('keydown', onKey, true); lock(false);
    setMode(to); rest();
    /* the route is committed once, at the settled state (Back / Forward already moved it) */
    /* a journey that W05.projectsNav started stands in for the Landing it passed through: Back returns to the case study
       or About the visitor chose Projects on (design review 2026-12-01; was Landing, then a second Back) */
    if (!pop) { if (end && !W05.isProjects()) { try { sessionStorage.setItem('w05-from', 'landing'); } catch (e) {} history[goVia ? 'replaceState' : 'pushState']({ w05: 'projects' }, '', '/projects'); goVia = false; }
      else if (!end && location.pathname !== '/') history.pushState({ w05: 'landing' }, '', '/'); }
    if (!end) vfPause(false); /* VFINAL resumes only on the fully settled Landing */
    if (user) focusHeading();
  }
  function tick(now) {
    raf = 0; if (!J) return;
    var dt = Math.min(64, now - (J.last || now)); J.last = now;
    if (J.skip && J.goal !== null) J.p = J.goal;
    else if (J.goal !== null) { var sp = dt / DUR * (J.goal ? 1 : BACK); J.p = J.goal ? Math.min(1, J.p + sp) : Math.max(0, J.p - sp); }
    else {
      /* the dwell: forward input cannot carry p past the hold until the landed formation has stood for 700ms */
      if (J.p >= LAND - 1e-4) { if (!J.landAt) J.landAt = now; } else if (J.p < LAND - 0.02) J.landAt = 0;
      var tg = J.pt; if (tg > HOLD && J.p <= HOLD && !(J.landAt && now - J.landAt >= 700)) tg = HOLD;
      /* touch follows the finger exactly; wheel / trackpad steps are joined over ~3 frames, no more */
      var dp = tg - J.p; J.p = (J.touch || Math.abs(dp) < 0.0006) ? tg : J.p + dp * 0.45;
    }
    pose(J.p);
    if ((J.goal !== null && J.p === J.goal) || (J.goal === null && (J.p === 0 || J.p === 1) && J.pt === J.p)) { jClose(J.p); return; }
    if (J.goal !== null || J.p !== J.pt) raf = requestAnimationFrame(tick); else J.last = 0; /* held: no loop while nothing moves */
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  /* intent: animate to an end from wherever the journey is */
  function jGo(end, pop) {
    if (still()) { /* reduced motion / pause: the non-cinematic crossfade */
      if (J) jClose(J.p >= 0.5 ? 1 : 0);
      if ((end ? 'projects' : 'landing') === mode) return;
      if (!pop) history.pushState({ w05: end ? 'projects' : 'landing' }, '', end ? '/projects' : '/');
      lock(true); crossfade(end ? 'projects' : 'landing', function () { lock(false); arrived = performance.now(); focusHeading(); }); return;
    }
    if (!J && (end ? 'projects' : 'landing') === mode) return;
    jOpen(); J.goal = end; J.pop = !!pop; J.skip = false;
    lock(true); document.addEventListener('keydown', onKey, true); kick();
  }
  /* A SCRUB SETTLES (design review 2026-12-01: one wheel notch left the Landing at 0.09, dimmed, its pause control gone,
     its invisible links still live, for as long as the visitor waited). The wheel follows the hand as before; after
     600ms without wheel input the journey goes on to the nearer end, as a released touch already does (the hold's dwell
     still applies on the way). While a journey is open the page beneath is inert: nothing faded can be clicked or
     tabbed to. */
  function scrubTo(pt, touch) { if (!J) return; J.goal = null; J.touch = !!touch; J.pt = Math.max(0, Math.min(1, pt)); if (host) host.setAttribute('inert', '');
    clearTimeout(scrubTo.t); if (!touch) scrubTo.t = setTimeout(function () { if (J && J.goal === null && J.p > 0 && J.p < 1) jGo(J.p >= 0.5 ? 1 : 0); }, 600); kick(); }
  function go(to, animate) { if (animate === false && to !== mode) { jGo(to === 'projects' ? 1 : 0); return; } jGo(to === 'projects' ? 1 : 0); }
  window.addEventListener('popstate', function () {
    if (!W05.on) return;
    if (location.hash && location.hash.charAt(1) === '/') return; /* hash routes belong to the router */
    var end = W05.isProjects() ? 1 : 0;
    if (J || (end ? 'projects' : 'landing') !== mode) jGo(end, true);
  });

  /* ---------------------------------------------------------------- the inputs (see THE JOURNEY above) */
  var wacc = 0, wstep = false, wlast = 0, wquiet = 0, ty0 = null, tx0 = 0, tp0 = 0, tv = 0, tlast = 0, tyl = 0, tstart = 0, tOwn = false;
  function free() { return W05.on && !document.getElementById('vf-loading'); }
  function onWheel(e) {
    if (!W05.on) return;
    var now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (now - wlast > 200) wquiet = now; /* a new gesture starts after 200ms of wheel silence */
    wlast = now;
    if (!free()) { if (mode === 'landing') e.preventDefault(); return; }
    var D = innerHeight * 1.25;
    if (now - wquiet < 1 || wquiet === now) { wacc = 0; wstep = false; }
    if (J) { e.preventDefault(); if (J.goal !== null) return; scrubTo(J.pt + dy / D); return; }
    if (mode === 'projects' && isD) {
      /* THE ORBIT SCROLLS THROUGH THE WORK (Figma 03 scroll rail: "scroll / ↓ ↑ / drag advance"). One gesture, one
         project: a wheel or trackpad gesture past 24px steps to the next or previous project (the board's own selection,
         so its FLIP and timing are unchanged) and the rest of that gesture, momentum included, is spent. Upward from the
         first project the same gesture is the journey back to the Landing, as before. The Grid scrolls natively. */
      if (view === 'grid' || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (wquiet < arrived) { e.preventDefault(); return; }
      e.preventDefault();
      if (wstep) return;
      if (dy < 0 && orbitIdx().i <= 0) { if (now - arrived < 400) return; if (still()) { wstep = true; jGo(0); return; } jOpen(); scrubTo(1 + dy / D); return; }
      wacc += dy; if (Math.abs(wacc) >= 24) { wstep = true; orbitStep(wacc > 0 ? 1 : -1); }
      return;
    }
    if (still()) { if (mode === 'landing') { e.preventDefault(); if (dy > 40) jGo(1); } return; }
    if (mode === 'landing') { e.preventDefault(); if (dy > 0) { jOpen(); scrubTo(dy / D); } return; }
    if (mode === 'projects') {
      /* the tail of the gesture that ended a journey is swallowed: the page starts at the top and is the visitor's again
         at their next, separate scroll */
      if (wquiet < arrived) { e.preventDefault(); return; }
      if (narrow || dy >= 0 || e.defaultPrevented || window.scrollY > 0 || now - arrived < 400) return;
      e.preventDefault(); jOpen(); scrubTo(1 + dy / D);
    }
  }
  function onTouchStart(e) {
    tstart = performance.now(); tOwn = false;
    if (e.touches.length !== 1) { ty0 = null; return; }
    ty0 = tyl = e.touches[0].clientY; tx0 = e.touches[0].clientX; tv = 0; tlast = tstart; tp0 = J ? J.pt : (mode === 'projects' ? 1 : 0);
    if (J && J.goal === null) tOwn = true; /* catching a journey mid-way with the finger */
  }
  function onTouchMove(e) {
    if (!W05.on || ty0 === null) return;
    if (J && J.goal !== null) { e.preventDefault(); return; } /* an animating journey is not scrolled under */
    if (mode === 'projects' && !J && tstart < arrived) { e.preventDefault(); return; } /* a swipe begun before arrival never flings the gallery */
    var t = e.touches[0], dy = ty0 - t.clientY, dx = Math.abs(t.clientX - tx0), now = performance.now(), Dt = innerHeight * 0.85;
    if (now > tlast) { tv = 0.7 * tv + 0.3 * ((tyl - t.clientY) / (now - tlast)); tlast = now; tyl = t.clientY; }
    if (!tOwn) {
      if (Math.abs(dy) < 8 || Math.abs(dy) < dx) { if (mode === 'landing' && Math.abs(dy) > dx) e.preventDefault(); return; }
      if (!free() || still()) { if (mode === 'landing') { e.preventDefault(); if (dy > 60 && free()) { ty0 = null; jGo(1); } } return; }
      if (mode === 'landing' && dy > 0) tOwn = true;
      else if (mode === 'projects' && narrow && window.scrollY <= 0 && dy < 0) tOwn = true; /* a deliberate pull at the top of the gallery */
      else { if (mode === 'landing') e.preventDefault(); return; }
      jOpen(); tp0 = J.p;
    }
    e.preventDefault(); scrubTo(tp0 + dy / Dt, true);
  }
  function onTouchEnd() {
    if (!tOwn || !J || J.goal !== null) { tOwn = false; return; }
    tOwn = false;
    /* touch settles: a flick decides by its direction, a slow release by the nearer end */
    if (performance.now() - tlast > 250) tv = 0; /* a finger that rested (250ms) before lifting has no flick */
    var end = Math.abs(tv) > 0.25 ? (tv > 0 ? 1 : 0) : (J.p >= 0.5 ? 1 : 0); /* a flick: faster than 250px/s */
    jGo(end);
  }
  function onScrollKey(e) {
    if (!free() || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (mode === 'projects' && isD && view === 'orbit' && !J && (!t || t === document.body || t === document.documentElement)) {
      if (e.key === 'PageDown' || e.key === 'ArrowDown') { e.preventDefault(); orbitStep(1); return; }
      if (e.key === 'PageUp' || e.key === 'ArrowUp') { e.preventDefault(); if (!orbitStep(-1)) jGo(0); return; }
    }
    if ((mode === 'landing' || J) && (e.key === 'PageDown' || e.key === 'ArrowDown')) { e.preventDefault(); jGo(1); }
    else if (J && (e.key === 'PageUp' || e.key === 'ArrowUp')) { e.preventDefault(); jGo(0); }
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
  W05.progress = function () { return J ? J.p : (mode === 'projects' ? 1 : 0); }; /* read-only, for tests and tooling */
  /* tooling: hold the journey at progress p (0-1) for frame-by-frame inspection; any input or intent resumes it */
  W05.poseAt = function (p) { if (!W05.on || still()) return false; jOpen(); J.goal = null; J.p = J.pt = p; J.landAt = 1; pose(p); return true; };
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
    var relayout = function () { if (travelling) return; layoutHero(); lcLift(); rest(); galleryPlinths(); if (mode === 'landing') trafficCull(); };
    relayout();
    window.addEventListener('resize', function () { clearTimeout(relayout.t); relayout.t = setTimeout(relayout, 120); });
    if (mode === 'landing') nightIdle();
    /* Projects chosen on About or a case study (W05.projectsNav): the Landing paints, then the same journey plays */
    var goP = null; try { goP = sessionStorage.getItem('w05-go'); sessionStorage.removeItem('w05-go'); } catch (e) {}
    if (goP === 'projects' && mode === 'landing') {
      goVia = true;
      var goNow = function () { setTimeout(function () { if (mode === 'landing' && !J) go('projects', true); }, 350); };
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
    /* the night world arrives after the Landing has painted */
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1800); }; idle(loadNight);
    /* the view: ?view=grid, or the Grid the visitor left for a case study (handoff M-16: back to the origin view) */
    if (mode === 'projects' && grid) { var gv = /[?&]view=grid\b/.test(location.search), gr = null;
      try { if (sessionStorage.getItem('w05-gret') === '1' && sessionStorage.getItem('w05-view') === 'grid') { gv = true; gr = +sessionStorage.getItem('w05-gy') || 0; } sessionStorage.removeItem('w05-gret'); } catch (e) {}
      if (gv) { setView('grid'); if (gr) setTimeout(function () { grid.scrollTop = gr; }, 60); } else setView('orbit'); }
    if (mode === 'projects') { try { var y = sessionStorage.getItem('w05-y'); if (y != null) { sessionStorage.removeItem('w05-y'); setTimeout(function () { window.scrollTo(0, +y); }, 60); } } catch (e) {} }
    /* leaving Projects for a case study: remember where the visitor was, so "← Projects" restores it */
    root.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"], a[href^="./#/"]'); if (a && mode === 'projects') { try { sessionStorage.setItem('w05-y', String(window.scrollY)); sessionStorage.setItem('w05-ret', '1'); } catch (x) {} } }, true);
  };
  /* THE NAME GOES HOME (owner, 2026-12-01). The header name, "Sarthak Sahoo / ସାର୍ଥକ ସାହୁ", leads to the Landing from every
     page. Where the boards made it a #top or ./ link it becomes a link to /; where they set it as plain text (the phone
     Landing / Projects signature, the phone About) its contents are wrapped in one. On the 05W Landing and Projects it
     goes home in place, through the same journey as Back (no reload, nothing restarts); from About and the case
     studies - hash routes the router loads - it is a full load flagged as the site's own, so the theme holds and the
     Loading does not replay. Keyboard and touch work as for any link. */
  W05.home = function (c) {
    var host = c && c.el; if (!host) return;
    [].forEach.call(host.querySelectorAll('header a.idn, header a.id, header .sigw, header span.idn'), function (e) {
      var a = e.tagName === 'A' ? e : e.closest('a');
      if (!a) {
        var box = e.tagName === 'SPAN' && e.parentNode && e.parentNode.tagName === 'DIV' ? e.parentNode : e;
        a = document.createElement('a'); a.className = 'w05-home';
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
      }
      if (a.__w05home) return; a.__w05home = true;
      a.setAttribute('href', '/'); a.setAttribute('aria-label', 'Sarthak Sahoo, home');
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
        if (W05.on && mode) { ev.preventDefault(); ev.stopImmediatePropagation(); if (mode !== 'landing') go('landing', true); else window.scrollTo(0, 0); return; }
        try { sessionStorage.setItem('vf-internal', '1'); } catch (x) {}
      }, true);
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
