// Shared motion for version 22. Real screens only; the picture underneath is always the finished design, and every sequence comes to rest on it.
(function () {
  var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)'), off = false, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  try { off = localStorage.getItem('still22') === '1'; } catch (e) {}
  var live = function () { return !off && !reduce.matches; }, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, GLIDE = 'cubic-bezier(.6,0,.2,1)';
  function see(els, at, inn, out) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= Math.min(at, .98)) inn(e.target); else if (!e.isIntersecting && out) out(e.target); }); }, { threshold: [0, at] }); els.forEach(function (e) { io.observe(e); }); }
  // Screens: a new one replaces the old in place, the way the prototypes do. Nothing slides. Desktop ones can also ease in closer.
  var reels = all('.reel').map(function (el) { return { el: el, im: [].slice.call(el.children), run: 0 }; });
  function clear(r) { r.run++; r.at = null; var fg = r.el.querySelector('.finger'); if (fg) fg.remove(); r.el.classList.remove('busy', 'ran'); r.el.getAnimations().forEach(function (a) { a.cancel(); }); r.im.forEach(function (i) { i.classList.remove('on'); i.getAnimations().forEach(function (a) { a.cancel(); }); }); }
  // One tap: travel on a slight arc, settle, press (darker and tighter), let go. The time a move takes grows with its distance, like a thumb.
  function finger(r) { var f = r.el.querySelector('.finger'); if (!f) { f = document.createElement('span'); f.className = 'finger'; f.innerHTML = '<i></i>'; r.el.appendChild(f); } return f; }
  async function tap(r, p, ok, carry) {
    var f = finger(r), d = f.firstChild, W = r.el.clientWidth, H = r.el.clientHeight, to = { x: W * p[0] / 100, y: H * p[1] / 100 }, from = r.at || { x: Math.min(W * .9, to.x + W * .16), y: Math.min(H * .97, to.y + H * .2) }, dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy), ms = Math.min(950, 380 + 620 * len / H * 1.3), K = [];
    for (var n = 0; n <= 24; n++) { var u = n / 24, e = u * u * u * (10 + u * (6 * u - 15)), bow = Math.sin(Math.PI * e) * len * .07 * (dx > 0 ? 1 : -1); K.push({ transform: 'translate(' + (from.x + dx * e - (len ? dy / len : 0) * bow) + 'px,' + (from.y + dy * e + (len ? dx / len : 0) * bow) + 'px)' }); }
    if (!r.at) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out', fill: 'both' });
    await f.animate(K, { duration: ms, easing: 'linear', fill: 'both' }).finished.catch(function () {}); if (!ok()) return; r.at = to; await wait(150); if (!ok()) return;
    var lit = r.el.classList.contains('dark'), UP = { transform: 'scale(1)', backgroundColor: lit ? 'rgb(255 255 255 / .34)' : 'rgb(60 60 64 / .42)' }, DOWN = { transform: 'scale(.62)', backgroundColor: 'rgb(14 14 18 / .92)' };
    await d.animate([UP, DOWN], { duration: 170, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'both' }).finished.catch(function () {}); if (!ok()) return; await wait(90);
    if (carry && ok()) { var cx = W * carry[0] / 100, cy = H * carry[1] / 100, C = []; for (n = 0; n <= 20; n++) { u = n / 20; e = u * u * u * (10 + u * (6 * u - 15)); C.push({ transform: 'translate(' + (to.x + (cx - to.x) * e + Math.sin(Math.PI * e) * W * .012) + 'px,' + (to.y + (cy - to.y) * e) + 'px)' }); } await f.animate(C, { duration: 900, easing: 'linear', fill: 'both' }).finished.catch(function () {}); if (!ok()) return; r.at = { x: cx, y: cy }; await wait(120); }
    d.animate([DOWN, UP], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }); await wait(60);
  }
  function lift(r) { var f = r.el.querySelector('.finger'); if (f && r.at) f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'both' }); r.at = null; }
  async function play(r) {
    if (!live() || r.el.classList.contains('busy') || r.el.classList.contains('ran')) return;
    var me = ++r.run, lead = r.el.classList.contains('lead'), back = r.el.classList.contains('back'), ok = function () { return me === r.run && live(); }, last = null; r.el.classList.add('busy');
    r.im.forEach(function (i) { i.loading = 'eager'; }); await Promise.all(r.im.map(function (i) { return i.decode().catch(function () {}); }));
    var go = function (e, k, ms, ez) { return e.animate(k, { duration: ms, easing: ez || GLIDE, fill: 'both' }).finished.catch(function () {}); }, FADE = [{ opacity: 0 }, { opacity: 1 }];
    if (r.el.classList.contains('pack')) {
      r.im[0].classList.add('on'); r.im[6].classList.add('on'); r.el.classList.add('ran'); await wait(700);
      for (var q = 1; q < 6 && ok(); q += 2) {
        var part = r.im[q], next = r.im[q + 1], f = part.dataset.f.split(',').map(Number); part.style.zIndex = q + 1; part.classList.add('on'); go(part, FADE, 650, 'ease-out');
        await go(part, [{ transform: 'translate(' + f[0] + '%,' + f[1] + '%) scale(' + f[2] + ')' }, { transform: 'none' }], 1500, 'cubic-bezier(.45,.05,.25,1)'); if (!ok()) return;
        if (q < 5) { next.style.zIndex = q + 2; next.classList.add('on'); await go(next, FADE, 350, 'linear'); if (!ok()) return; part.classList.remove('on'); await wait(150); }
      }
      if (!ok()) return; await go(r.el, [{ opacity: 1 }, { opacity: 0 }], 450, 'linear'); if (!ok()) return;
      r.im.forEach(function (i) { i.classList.remove('on'); }); r.el.getAnimations().forEach(function (a) { a.cancel(); }); r.el.classList.remove('busy'); return;
    }
    if (!lead && !back) await wait(1300);
    for (var n = 0; n < r.im.length && ok(); n++) {
      var i = r.im[n], t = i.dataset.t; i.style.zIndex = n + 1; i.classList.add('on'); if (lead && !n) r.el.classList.add('ran');
      if (t === 'cut' && n) lift(r);   // time passes on its own here, so the cursor steps away
      if (t === 'cut' && !(lead && !n)) await go(i, FADE, 500, 'ease-in-out');
      if (t === 'tap' || t === 'drag') { i.classList.remove('on'); await tap(r, i.dataset.p.split(',').map(Number), ok, t === 'drag' && i.dataset.q.split(',').map(Number)); if (!ok()) return; i.classList.add('on'); await go(i, FADE, 130, 'ease-out'); }
      if (t === 'swap') await go(i, FADE, 260, 'ease-out');
      if (t === 'zoom') {   // the camera eases closer or back over the same screen, and the cursor stays over the same spot
        var z = i.dataset.z.split(',').map(Number), fz = r.at && r.el.querySelector('.finger'), W = r.el.clientWidth, H = r.el.clientHeight;
        if (fz) { var a = r.at, b2 = { x: Math.max(-.12 * W, Math.min(1.12 * W, (a.x - z[0] * W) / z[2])), y: Math.max(-.12 * H, Math.min(1.12 * H, (a.y - z[1] * H) / z[2])) }; go(fz, [{ transform: 'translate(' + a.x + 'px,' + a.y + 'px)' }, { transform: 'translate(' + b2.x + 'px,' + b2.y + 'px)' }], 1100); r.at = b2; }
        await go(i, [{ transform: 'translate(' + z[0] * 100 + '%,' + z[1] * 100 + '%) scale(' + z[2] + ')' }, { transform: 'none' }], 1100);
      }
      if (!ok()) return; if (last) last.classList.remove('on'); last = i; await wait(+i.dataset.h);
    }
    if (!ok()) return; if (r.el.dataset.p1) { lift(r); r.el.classList.add('ran'); r.el.classList.remove('busy'); return; }   // a device rests on its finished task
    if (r.el.dataset.end) { await tap(r, r.el.dataset.end.split(',').map(Number), ok); if (!ok()) return; }
    var quick = !!r.el.dataset.end; if (r.at && !quick) { lift(r); await wait(500); } if (last) await go(last, [{ opacity: 1 }, { opacity: 0 }], quick ? 130 : 700, 'ease-in-out'); if (quick) { await wait(500); lift(r); } if (!ok()) return; r.im.forEach(function (i) { i.classList.remove('on'); }); r.el.classList.add('ran'); r.el.classList.remove('busy');
  }
  // Before and after: the line crosses once, then waits in the middle. Touching it stops the show.
  var bas = all('.ba').map(function (el) { return { el: el, inp: el.querySelector('input'), done: false, run: 0 }; });
  function put(b, v) { b.inp.value = v; b.el.style.setProperty('--p', v + '%'); }
  function stop(b) { b.el.classList.remove('away'); b.done = b.held = true; b.run++; reels.forEach(function (r) { if (r.el.classList.contains('back') && r.el.parentNode === b.el.parentNode && r.el.classList.contains('busy')) clear(r); }); }
  bas.forEach(function (b) { ['pointerdown', 'keydown', 'input'].forEach(function (e) { b.inp.addEventListener(e, function () { stop(b); }); }); });
  function glide(b, me, from, to, ms) { return new Promise(function (res) { var t0 = performance.now(); (function f(t) { if (me !== b.run) return res(); var u = Math.max(0, Math.min(1, (t - t0) / ms)); u = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; put(b, from + (to - from) * u); u < 1 ? requestAnimationFrame(f) : res(); })(t0); }); }
  async function sweep(b) {
    if (b.done || !live()) return; b.done = true; var me = ++b.run, r = reels.filter(function (x) { return x.el.classList.contains('back') && x.el.parentNode === b.el.parentNode; })[0];
    await wait(1100); if (me !== b.run) return; await glide(b, me, 0, 100, 2400); if (me !== b.run) return;
    if (r) { await wait(600); if (me === b.run) { b.el.classList.add('away'); await play(r); b.el.classList.remove('away'); } } else await wait(1300);
    if (me === b.run) await glide(b, me, 100, 50, 1500);
  }
  function begin() { if (!live()) return; root.classList.add('mo'); bas.forEach(function (b) { if (!b.done) put(b, 0); }); }
  function still() { root.classList.remove('mo'); reels.forEach(clear); bas.forEach(function (b) { if (!b.done || b.run) { b.run++; if (+b.inp.value === 0 || +b.inp.value === 100) put(b, 50); } }); }
  all('.minis').forEach(function (m) { [].forEach.call(m.children, function (s, i) { s.style.setProperty('--d', (i ? .3 + i * .1 : 0) + 's'); }); });
  var figs = all('.sc figure, .next img'); figs.forEach(function (f) { f.classList.add('fig'); }); begin();
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { near.unobserve(e.target); [].forEach.call(e.target.querySelectorAll('img'), function (i) { i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); } }); }, { rootMargin: '120% 0px' }); all('.sc, .work').forEach(function (e) { near.observe(e); });
  see(figs, .18, function (f) { f.classList.add('seen'); }); see(all('.minis'), .3, function (m) { m.classList.add('seen'); });
  see(reels.map(function (r) { return r.el; }), .6, function (el) { reels.forEach(function (r) { if (r.el === el && !el.classList.contains('back')) play(r); }); }, function (el) { reels.forEach(function (r) { if (r.el === el) clear(r); }); });
  see(bas.map(function (b) { return b.el; }), .5, function (el) { bas.forEach(function (b) { if (b.el === el) sweep(b); }); }, function (el) { bas.forEach(function (b) { if (b.el === el && b.done && !b.held && live() && el.parentNode.querySelector('.reel.back')) { b.run++; b.done = false; put(b, 0); } }); });
  reduce.addEventListener('change', function () { live() ? begin() : still(); });
  if (!reduce.matches) { var b = document.createElement('button'), name = function () { b.textContent = off ? 'Play motion' : 'Pause motion'; }; b.className = 'motion'; name(); b.onclick = function () { off = !off; try { localStorage.setItem('still22', off ? '1' : '0'); } catch (e) {} name(); off ? still() : begin(); dispatchEvent(new Event('scroll')); }; document.querySelector('footer .made').before(b); }
  window.motionOn = live;
})();
