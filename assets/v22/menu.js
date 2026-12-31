// Phones: no line of text holds a single word. The last two words of every paragraph and heading stay together (a pair too long for a narrow line is left alone).
(function () {
  var narrow = matchMedia('(max-width: 700px)'), NB = '\u00a0';
  function join(list) {
    var seen = false;
    for (var i = list.length - 1; i >= 0; i--) for (var t = list[i].data, j = t.length - 1; j >= 0; j--) {
      if (!/\s/.test(t[j])) { seen = true; continue; } if (!seen) continue; if (t[j] === NB) return;
      var tail = t.slice(j + 1) + list.slice(i + 1).map(function (q) { return q.data; }).join(''), head = t.slice(0, j).split(/\s/).pop();
      if ((head + tail).trim().length < 27) list[i].data = t.slice(0, j) + NB + t.slice(j + 1); return;
    }
  }
  window.pairUp = function (box) {
    if (!narrow.matches) return;
    [].forEach.call((box || document).querySelectorAll('p, h1, h2, h3, li, dt, dd, figcaption, summary'), function (e) {
      if (e.closest('.title') && e.tagName === 'H1' || e.querySelector('p, li, dd, ul, ol, dl')) return;
      var w = document.createTreeWalker(e, 4), n, runs = [], last; while ((n = w.nextNode())) { for (var q = n.parentNode; q !== e && getComputedStyle(q).display === 'inline';) q = q.parentNode; if (!runs.length || q !== last) runs.push([]); last = q; runs[runs.length - 1].push(n); }
      runs.forEach(join);
    });
  };
  function single(e) {   // does any line of this heading hold just one word?
    var w = document.createTreeWalker(e, 4), n, rows = [], y = -99, r = document.createRange(); while ((n = w.nextNode())) for (var re = /[^\s\u00a0]+/g, m; (m = re.exec(n.data));) { r.setStart(n, m.index); r.setEnd(n, re.lastIndex); var c = r.getClientRects()[0]; if (!c) continue; var at = (c.top + c.bottom) / 2; if (Math.abs(at - y) < 9) rows[rows.length - 1]++; else rows.push(1); y = at; } return rows.length > 1 && rows.indexOf(1) >= 0;
  }
  function heads() {
    [].forEach.call(document.querySelectorAll('main h2, main h3, footer h2'), function (e) {
      e.style.fontSize = e.style.textWrap = ''; if (!narrow.matches || !single(e)) return; e.style.textWrap = 'wrap'; if (!single(e)) return; var f = parseFloat(getComputedStyle(e).fontSize);
      for (var k = .96; k > .74; k -= .04) { e.style.fontSize = f * k + 'px'; e.style.textWrap = ''; if (!single(e)) return; e.style.textWrap = 'wrap'; if (!single(e)) return; } e.style.fontSize = e.style.textWrap = '';
    });
  }
  addEventListener('DOMContentLoaded', function () { window.pairUp(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(heads); }); var was = innerWidth; addEventListener('resize', function () { if (innerWidth !== was) { was = innerWidth; heads(); } });
})();
// Phones: one button in the bar opens a menu that fills the screen. Without this script the plain links stay where they were.
(function () {
  var root = document.documentElement, bar = document.querySelector('header'); if (!bar) return;
  var small = matchMedia('(max-width: 700px), (max-width: 1000px) and (max-height: 500px)'), open = false, rest = [];
  var b = document.createElement('button'); b.type = 'button'; b.className = 'burger'; b.setAttribute('aria-controls', 'menu'); b.innerHTML = '<i></i><i></i><i></i>'; bar.appendChild(b);
  var m = document.createElement('div'); m.id = 'menu'; m.innerHTML = '<nav aria-label="Main"><a href="/#work">Projects</a><a class="glow" href="/#outside">Outside of work</a><a href="/Sarthak-Sahoo-Product-Designer.pdf">Résumé</a></nav>'; bar.insertAdjacentElement('afterend', m); root.classList.add('menued');
  function set(v, back) {
    if (v === open && b.hasAttribute('aria-expanded')) return; open = v; root.classList.toggle('menu-open', v); b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    if (v) rest = [].filter.call(document.body.children, function (e) { return e !== bar && e !== m && !e.inert && e.tagName !== 'SCRIPT'; }); rest.forEach(function (e) { e.inert = v; }); if (!v) { rest = []; if (back) b.focus({ preventScroll: true }); }
  }
  set(false); b.addEventListener('click', function () { set(!open); });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', function (e) {   // the rooms listen for keys too, so nothing gets past the open menu
    if (!open) return; if (e.key === 'Escape') { e.preventDefault(); set(false, true); } else if (e.key === 'Tab') { var f = [].slice.call(bar.querySelectorAll('.me, .burger')).concat([].slice.call(m.querySelectorAll('a'))), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } e.stopPropagation();
  }, true);
  ['wheel', 'touchmove'].forEach(function (k) { m.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });
  small.addEventListener('change', function () { if (!small.matches) set(false); }); addEventListener('pagehide', function () { set(false); });
})();
