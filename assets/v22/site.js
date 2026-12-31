// Opening: the greeting, a beat, then the hook word by word, slowing down at the end. The first title is the usual one; the other two take a turn now and then.
(function () {
  var T = [['I make complicated software|*clear, secure and comfortable.*', 'I’m a ~product designer~. My projects include loan applications, specimen kits and a guide to Texas legislation.', [3, 6], 8.35],
    ['I design complex systems|that keep people *safe and at ease.*', 'I’m a ~product designer~. I work on software where security and accuracy matter, and make it clear for the people who use it.', [3, 6, 9], 10.2],
    ['Safety and ease of use|*belong in the same design.*', 'I’m a ~product designer~. I work with engineering and business teams to make complex products easier to understand.', [3, 7], 10.8]];
  var box = document.querySelector('.title'), h1 = box.querySelector('h1'), sub = box.querySelector('p'), face = box.querySelector('.face'), at = 0;
  // Visits run usual, usual, second, usual, usual, third. Coming back from a case study keeps the title already seen; a reload counts as a new visit.
  try {
    var nav = performance.getEntriesByType('navigation')[0], kept = sessionStorage.getItem('opening');
    if (kept !== null && !(nav && nav.type === 'reload')) at = +kept;
    else { var n = +localStorage.getItem('openings') || 0; at = [0, 0, 1, 0, 0, 2][n % 6]; localStorage.setItem('openings', (n + 1) % 6); sessionStorage.setItem('opening', at); }
  } catch (e) {} if (!T[at]) at = 0;
  function put(p, w, i, ms) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.setProperty('--d', ms + 'ms'); if (i) p.appendChild(document.createTextNode(' ')); p.appendChild(s); }
  function draw() {
    var t = 250, lines = T[at][0].replace(/\*/g, '').split('|'), total = lines.join(' ').split(' ').length, key = T[at][0].slice(T[at][0].indexOf('*')).split(' ').length, slow = [190, 270, 380, 520], n = 0;
    function line(full) { var l = document.createElement('span'); l.className = 'ln' + (full ? ' s' : ''); if (h1.firstChild) h1.appendChild(document.createTextNode(' ')); h1.appendChild(l); return l; }
    face.style.setProperty('--d', '100ms'); h1.textContent = ''; h1.style.setProperty('--fit', T[at][3] + 'vw'); var hi = line();
    'Hi, I’m ରକି Rocky.'.split(' ').forEach(function (w, i) { put(hi, w, i, t + i * 150); if (i === 2) { hi.lastChild.className = 'w od'; hi.lastChild.lang = 'or'; } }); t += 1200;
    lines.forEach(function (text) { var l = line(/\.\*?$/.test(lines[0])); text.split(' ').forEach(function (w, i) { var left = total - n; if (n++) t += left <= 4 ? slow[4 - left] : 125; put(l, w, i, t); if (left <= key) l.lastChild.className = 'w k1'; if (T[at][2].indexOf(n) >= 0) { var br = document.createElement('br'); br.className = 'pb'; l.appendChild(br); } }); });
    sub.innerHTML = T[at][1].replace(/~([^~]+)~/, '<span class="k2">$1</span>'); sub.style.setProperty('--d', t + 450 + 'ms'); if (window.pairUp) window.pairUp(box); [].forEach.call(box.querySelectorAll('.go'), function (g, i) { g.style.setProperty('--d', t + 750 + i * 150 + 'ms'); });
    box.classList.remove('play', 'wait'); void box.offsetWidth; box.classList.add('play');
  }
  box.classList.add('wait'); var done = false, once = function () { if (!done) { done = true; draw(); } }; if (document.fonts && document.fonts.load) document.fonts.load('500 40px Besley').then(once, once); setTimeout(once, 1200);
})();
// The cards rise in one after another the first time they come into view.
(function () {
  var grid = document.querySelector('.bento'); [].forEach.call(grid.children, function (c, i) { c.style.setProperty('--d', i * .07 + 's'); });
  if (!('IntersectionObserver' in window)) grid.classList.add('seen'); else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { grid.classList.add('seen'); io.disconnect(); } }, { threshold: .05 }); io.observe(grid.parentNode); }
})();
document.querySelectorAll('.ba input').forEach(function (i) {
  var set = function () { i.parentNode.style.setProperty('--p', i.value + '%'); }; i.addEventListener('input', set); set();
});
// The device settles first, then the cutouts drift in around it. Movement follows the scroll but trails it a little, so a mouse wheel's jumps never show.
(function () {
  if (!window.motionOn) return;
  var rank = { strip: 0, shape: 1, obj: 2 }, works = [].map.call(document.querySelectorAll('.work'), function (w) {
    var all = [].slice.call(w.querySelectorAll('.ly')).sort(function (a, b) { return rank[a.dataset.k] - rank[b.dataset.k] || parseFloat(b.style.top) - parseFloat(a.style.top); });
    return { el: w, piece: w.querySelector('.piece'), dev: w.querySelector('.dev'), p: 0, ly: all.map(function (e, i) {
      var c = parseFloat(e.style.left) + parseFloat(e.style.width) / 2, k = e.dataset.k, side = Math.abs(c - 50) < 6 ? (i % 2 ? 1 : -1) : c < 50 ? -1 : 1;
      return { el: e, x: k === 'shape' ? 0 : side * .13, y: k === 'shape' ? .12 : 0, from: .3 + .26 * i / Math.max(1, all.length - 1) };
    }) };
  }), running = false, then = 0;
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); }
  function draw(w) {
    var size = w.piece.offsetWidth, d = 1 - ease(w.p / .5), rest = w.p > .9995;
    w.dev.style.translate = d > .0002 ? '0 ' + (d * size * .12).toFixed(2) + 'px' : 'none';
    w.ly.forEach(function (l) { var t = ease((w.p - l.from) / .42), u = 1 - t; l.el.style.transform = u > .0002 ? 'translate3d(' + (l.x * size * u).toFixed(2) + 'px,' + (l.y * size * u).toFixed(2) + 'px,0)' : 'none'; l.el.style.opacity = t > .999 ? 1 : t.toFixed(3); l.el.style.willChange = rest ? 'auto' : 'transform, opacity'; });
  }
  function frame(now) {
    var h = innerHeight, on = window.motionOn(), k = 1 - Math.exp(-Math.min(50, now - then || 16) / 170), more = false; then = now;
    works.forEach(function (w) {
      var top = w.el.getBoundingClientRect().top, to = on ? Math.max(0, Math.min(1, (h - top) / (h * .96))) : 1; if (to === w.p && w.drawn) return;
      if (!on || top > h * 1.2 || top < -h * 1.6) w.p = to; else w.p += (to - w.p) * k;
      if (Math.abs(to - w.p) < .0005) w.p = to; else more = true;
      w.drawn = true; draw(w);
    });
    running = more; if (more) requestAnimationFrame(frame);
  }
  function ask() { if (!running) { running = true; then = 0; requestAnimationFrame(frame); } }
  var bar = document.querySelector('header'); function solid() { bar.classList.toggle('on', scrollY > 8); } solid(); addEventListener('scroll', solid, { passive: true });
  ask(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', function () { works.forEach(function (w) { w.drawn = false; }); ask(); });
})();
