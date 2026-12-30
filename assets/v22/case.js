document.querySelectorAll('.ba input').forEach(function (i) {
  var set = function () { i.parentNode.style.setProperty('--p', i.value + '%'); }; i.addEventListener('input', set); set();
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
