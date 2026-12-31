// Secure design system: every slide asks the visitor to do something, then shows what happens. The state lives in one class, "done",
// so the same page reads as a finished story when this file doesn't run.
(function () {
  var S = [].slice.call(document.querySelectorAll('.slide')), calm = matchMedia('(prefers-reduced-motion: reduce)');
  function all(s, q) { return [].slice.call(s.querySelectorAll(q)); }
  function kind(k) { return S.filter(function (s) { return s.dataset.kind === k; }); }
  function say(s, t) { var o = s.querySelector('.out'); if (o) o.textContent = t; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  // 1. Two circles become one.
  function pair(p, v) { p.style.setProperty('--v', v); p.classList.toggle('one', v > .97); }
  kind('join').forEach(function (s) {
    var r = s.querySelector('input'), p = s.querySelector('.circs');
    function set() { var v = r.value / 100; pair(p, v); r.setAttribute('aria-valuetext', v > .97 ? 'Together' : v > .3 ? 'Overlapping' : 'Apart'); }
    r.addEventListener('input', set); set();
  });

  // Questions: any answer plays the scene, and the sentence under it says why.
  kind('quiz').forEach(function (s) {
    var B = all(s, '[data-a]'), n = s.querySelector('.ct u'), t;
    B.forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        B.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        s.classList.remove('done', 'right', 'wrong'); void s.offsetWidth;
        s.classList.add('done', b.dataset.a === 'yes' ? 'right' : 'wrong'); say(s, b.dataset.say);
        if (n) { clearInterval(t); var i = calm.matches ? 40 : 1; n.textContent = i; t = setInterval(function () { if (i >= 40) return clearInterval(t); n.textContent = ++i; }, 28); }
      });
    });
  });

  // 4. Sort four actions.
  var ACT = [['Move a dentist visit to 2:30', 'fast', 'You can move it back.'], ['Send $900 to a new number', 'slow', 'You can’t get it back.'], ['Post Monday’s lunch menu', 'fast', 'You can take it down.'], ['Share 800 student records', 'slow', 'You can’t get the copies back.']];
  kind('sort').forEach(function (s) {
    var c = s.querySelector('.crd'), again = s.querySelector('.again'), P = all(s, '[data-p]'), i = 0;
    function show() { var end = i >= ACT.length; c.textContent = end ? 'All four sorted' : ACT[i][0]; c.classList.toggle('end', end); again.hidden = !end; P.forEach(function (p) { p.disabled = end; }); c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
    P.forEach(function (p) { p.addEventListener('click', function () {
      var a = ACT[i]; if (!a) return; var ok = a[1] === p.dataset.p;
      s.querySelector('[data-p=' + a[1] + '] .heap').appendChild(el('span', '', a[0]));
      say(s, (ok ? 'Right. ' : 'Look again. ') + a[2].replace(/\.$/, '') + (a[1] === 'fast' ? ', so keep it fast.' : ', so slow down.')); i++; show(); if (i >= ACT.length) again.focus({ preventScroll: true });
    }); });
    again.addEventListener('click', function () { i = 0; all(s, '.heap').forEach(function (h) { h.textContent = ''; }); say(s, ''); show(); P[0].focus({ preventScroll: true }); }); show();
  });

  // 5. Three speeds, each with a button that works.
  kind('speed').forEach(function (s) {
    var B = all(s, '[data-v]'), V = all(s, '.v');
    all(s, '[data-flip]').forEach(function (b) { var t = b.textContent, on = false; b.addEventListener('click', function () { on = !on; b.classList.toggle('did', on); b.textContent = on ? b.dataset.flip : t; }); b.reset = function () { if (on) b.click(); }; });
    function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); V.forEach(function (v) { v.classList.toggle('on', v.classList.contains('v-' + b.dataset.v)); all(v, '[data-flip]').forEach(function (x) { x.reset(); }); }); say(s, b.dataset.say); }
    B.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); }); pick(B[0]);
  });

  // 8. The same $900, in the app built with the system.
  var ok = '<span class="tag ok"><i></i>Checked</span>', un = '<span class="tag un"><i></i>Not sure</span>', APP = {
    ask: '<b>Send $900 to a new number?</b><span>(555) 010-0142</span><div class="row"><span>You’ve never paid it</span>' + ok + '</div><div class="row"><span>Is it your daughter?</span>' + un + '</div><button type="button" class="bt f" data-go="wait">Send $900</button><small>It leaves tomorrow at 9 AM. After that, you can’t get it back.</small><button type="button" class="bt" data-go="call">Call her old number first</button><small>Nothing gets sent.</small>',
    call: '<b>Nothing was sent</b><span>You called first. She picked up, and she never texted you.</span><div class="keep">$900<small>Still in your account</small></div>',
    wait: '<b>$900 leaves tomorrow at 9 AM</b><span>You’ve never paid this number, so nothing has left yet.</span><div class="keep">$900<small>Still in your account</small></div><button type="button" class="bt f" data-go="stop">Cancel the payment</button><small>You won’t be charged.</small>',
    stop: '<b>Payment canceled</b><span>No money left your account.</span><div class="keep">$900<small>Still in your account</small></div>' };
  kind('real').forEach(function (s) {
    var scr = s.querySelector('.scr'), again = s.querySelector('.again');
    function go(k, move) { scr.innerHTML = '<div class="pg">' + APP[k] + '</div>'; again.hidden = k === 'ask'; if (move) { var b = scr.querySelector('button') || again; b.focus({ preventScroll: true }); } }
    scr.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go, true); });
    again.addEventListener('click', function () { go('ask', true); }); go('ask');
  });

  // 9. One person to 90,000. Each extra approval gives its reason.
  var SIZE = [['1 person', 'This starts tomorrow', 'You work alone, so time is your second check.', 1], ['12 people', 'The dentist has to agree', 'This file has X-rays and notes.', 12], ['200 people', 'A manager has to agree', 'It’s over your $500 limit.', 40], ['3,000 people', 'The privacy office has to agree', 'These records are about children.', 110], ['20,000 people', 'Another team has to agree', 'You can’t approve your own request.', 230], ['90,000 people', 'The on-call lead has to agree', 'It’s more than 50 accounts.', 420]];
  kind('scale').forEach(function (s) {
    var r = s.querySelector('input'), c = s.querySelector('.crowd'), w = s.querySelector('.why2'), D = [];
    for (var i = 0; i < 420; i++) { var d = el('i'), a = i * 2.39996, q = Math.sqrt(i / 420) * 48; d.style.left = 50 + q * Math.cos(a) + '%'; d.style.top = 50 + q * Math.sin(a) + '%'; c.appendChild(d); D.push(d); }
    function set() { var z = SIZE[r.value]; D.forEach(function (d, i) { d.className = i < z[3] ? 'on' : ''; d.style.transitionDelay = i < z[3] ? Math.min(i * 1.2, 420) + 'ms' : '0ms'; }); w.innerHTML = '<span>' + z[0] + '</span><b>' + z[1] + '</b><em>' + z[2] + '</em>'; r.setAttribute('aria-valuetext', z[0]); }
    r.addEventListener('input', set); set();
  });

  // 11. The visitor's own system: each yes brings the circles closer.
  kind('own').forEach(function (s) {
    var I = all(s, 'input'), p = s.querySelector('.circs'); function set() { pair(p, I.filter(function (i) { return i.checked; }).length / I.length); }
    I.forEach(function (i) { i.addEventListener('change', set); }); set();
  });
  document.documentElement.classList.add('play'); dispatchEvent(new Event('resize'));
})();
