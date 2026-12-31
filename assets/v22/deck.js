// The deck: works as a plain page without this file. With it, slides stack, the counter and arrows turn them, and the menu matches the slide under it.
(function () {
  var root = document.documentElement, main = document.querySelector('.slides'), S = [].slice.call(main.querySelectorAll('.slide')), head = document.querySelector('header'), turn = document.querySelector('.turn'),
    count = turn.querySelector('b'), prev = turn.querySelector('.up'), next = turn.querySelector('.dn'), calm = matchMedia('(prefers-reduced-motion: reduce)'), at = -1, tops = [], asked = false;
  root.classList.add('js'); if (!calm.matches) root.classList.add('mo');
  // Where each slide starts in the page. A stuck slide can't report this itself, so it is added up from the heights before it.
  function size() { var y = 0; tops = S.map(function (s) { var t = y, h = s.offsetHeight; s.style.setProperty('--top', Math.min(0, innerHeight - h) + 'px'); y += h; return t; }); look(); }
  function under(y) { for (var i = S.length - 1; i > 0; i--) if (S[i].getBoundingClientRect().top <= y) return i; return 0; }
  function look() {
    asked = false; var end = main.getBoundingClientRect().bottom, top = under(head.offsetTop + head.offsetHeight / 2), low = under(innerHeight - 40), i = under(innerHeight / 2), past = end < head.offsetTop + head.offsetHeight;
    head.classList.toggle('on', past); head.style.color = past ? '' : getComputedStyle(S[top]).color; turn.style.color = getComputedStyle(S[low]).color; turn.hidden = end < innerHeight - 4;
    S.forEach(function (s, n) { if (n <= under(innerHeight * .7)) s.classList.add('here'); });
    if (i !== at) { at = i; count.textContent = i + 1; prev.setAttribute('aria-disabled', String(!i)); }
  }
  function go(i) { if (i < 0) return; scrollTo({ top: i < S.length ? tops[i] : main.offsetHeight, behavior: calm.matches ? 'auto' : 'smooth' }); }
  function step(d) { go(at + d); } prev.onclick = function () { step(-1); }; next.onclick = function () { step(1); };
  addEventListener('keydown', function (e) { if (e.target.matches && e.target.matches('input')) return; if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || scrollY > main.offsetHeight - innerHeight + 4 && e.key === 'ArrowRight') return; if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  // Tabbing to a link on a slide that another slide covers brings that slide back into view.
  main.addEventListener('focusin', function (e) { var s = e.target.closest('.slide'), i = S.indexOf(s); if (i >= 0 && i !== at) scrollTo({ top: tops[i], behavior: 'auto' }); });
  function ask() { if (!asked) { asked = true; requestAnimationFrame(look); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', size); if (window.ResizeObserver) { var ro = new ResizeObserver(size); S.forEach(function (s) { ro.observe(s); }); } size();
})();
