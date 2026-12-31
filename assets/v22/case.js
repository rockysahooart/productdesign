document.querySelectorAll('.ba input').forEach(function (i) {
  var set = function () { i.parentNode.style.setProperty('--p', i.value + '%'); }; i.addEventListener('input', set); set();
});
// Before and After: show one whole side. The line glides there, and dragging still works.
document.querySelectorAll('.sides').forEach(function (s) {
  var i = s.closest('figure').querySelector('.ba input'), bs = [].slice.call(s.querySelectorAll('button')), n = 0;
  function mark() { bs.forEach(function (b) { b.setAttribute('aria-pressed', String(+i.value === +b.dataset.side)); }); }
  function to(v) { i.value = v; i.dispatchEvent(new Event('input')); }
  bs.forEach(function (b) { b.onclick = function () { var me = ++n, a = +i.value, z = +b.dataset.side, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return to(z); (function f(t) { if (me !== n) return; var u = Math.max(0, Math.min(1, (t - t0) / 700)); to(a + (z - a) * (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)); if (u < 1) requestAnimationFrame(f); })(t0); }; });
  i.addEventListener('pointerdown', function () { n++; }); i.addEventListener('input', mark); mark();
});
// On a phone, a desktop screenshot can be opened large and moved around with a finger.
(function () {
  if (!matchMedia('(max-width: 720px)').matches || !window.HTMLDialogElement) return; var d;
  [].forEach.call(document.querySelectorAll('.scr > img, .two > img, .stack img, .ba, .cmp'), function (e) {
    var pic = e.matches('img') ? e : [].slice.call(e.querySelectorAll('img')).pop(); var at = e.closest('.scr') || e; if (!pic || at.dataset.big || !/img\/cases\/(?!kit-3d)/.test(pic.getAttribute('src')) || (pic.getAttribute('width') / pic.getAttribute('height') < 1.25 && !/kit-sheet/.test(pic.getAttribute('src'))) || e.closest('.phone')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'big'; b.textContent = 'Enlarge'; if (pic.alt) b.setAttribute('aria-label', 'Enlarge: ' + pic.alt);
    b.onclick = function () {
      if (!d) { d = document.createElement('dialog'); d.className = 'large'; d.innerHTML = '<div class="pan" tabindex="0"><img alt=""></div><button type="button">Close</button>'; d.querySelector('button').onclick = function () { d.close(); }; document.body.appendChild(d); }
      var i = d.querySelector('img'); i.src = pic.getAttribute('src'); i.alt = pic.alt; i.width = pic.getAttribute('width'); i.height = pic.getAttribute('height'); i.style.width = Math.round(Math.min(innerHeight * .78 * i.width / i.height, i.width * .75)) + 'px'; d.setAttribute('aria-label', pic.alt || 'Larger picture'); d.showModal(); d.querySelector('.pan').scrollTo(0, 0); };
    at.dataset.big = 1; at.insertAdjacentElement('afterend', b);
  });
})();
