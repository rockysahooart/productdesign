// Help: a short tour that points at each control in turn and says what it does. Plays by itself, can be paused, and works with a keyboard.
(function () {
  var btn = document.getElementById('help'); if (!btn) return;
  var body = document.body, music = body.classList.contains('room'), $ = function (s) { return document.querySelector(s); };
  var small = matchMedia('(max-width: 700px), (max-height: 500px)'), touch = matchMedia('(pointer: coarse)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  function seen(e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.visibility !== 'hidden' && c.display !== 'none'; }
  function steps() {
    var t = small.matches || touch.matches, tap = t ? 'Tap' : 'Click', S;
    var walk = t ? ['walk', 'Walk around', 'Drag with one finger to look around, up and down too. Tap the floor to walk there.'] : ['walk', 'Walk around', 'Scroll to walk, and drag to look around. The arrow keys work too.'];
    if (body.classList.contains('digging')) S = [['#arrows', 'Flip through the crate', 'Each arrow moves you one record along.'], ['#dig', 'Pull a record out', 'See its cover up close, or leave the crate.'], ['#rec', 'The record you are on', 'The link opens it on Spotify.']];
    else if (body.classList.contains('near')) S = [['zoom', 'Move closer', 'Spread two fingers to move closer to the picture, and pinch to move back.'], [small.matches ? '#dock' : '#tour', 'Move between pictures', small.matches ? 'Previous and Next change the picture. Step back returns you to the room.' : 'Previous and Next take you along the wall. Step back returns you to the room.'], [small.matches ? '#reset2' : '#reset', 'Lost your place?', 'Reset view takes you back to where you came in.']];
    else if (music && body.dataset.where === 'vin') S = [walk, ['#prime', 'My records', 'Flip through the crate one record at a time.'], ['#ways', 'Other spots', 'See the records on the wall, or go back to my apartment.']];
    else if (music) S = [walk, [seen($('#prime')) ? '#prime' : '#unlock', 'The vault', 'My records are in here, sorted by playlist.'], ['#whole', 'See the whole room', 'Step back to where you came in.'], ['#yt', 'My computer', tap + ' it to open my YouTube.'], ['#ways', 'Go to a spot', tap + ' a name and you walk straight there.'], ['#reset', 'Lost your place?', 'Reset view takes you back to where you came in.'], ['#plan', 'Floor plan', 'The red arrow is you. Click a room to go back to the gallery.']];
    else S = [walk, ['tap', 'Look at a picture', tap + ' any picture to stand in front of it.'], ['#rooms', 'Choose a room', 'Go straight to any of the four rooms, or back outside.'], ['#mmid', 'Choose a room', 'Tap here for the list of four rooms.'],
      [small.matches ? '#reset2' : '#reset', 'Lost your place?', 'Reset view takes you back to where you came in.'],
      ['#tour', 'Move between pictures', 'Previous and Next take you from one picture to the next.'], ['#mnext', 'Move between pictures', 'Previous and Next take you from one picture to the next.'],
      [small.matches ? '#toapt2' : '#toapt', 'My apartment', 'This is where I keep my music and records.'], ['#plan', 'Floor plan', 'The red arrow is you. Click a room to walk there.'], ['#night', 'Night mode', 'Turn on the lights above the pictures.']];
    if (seen(fold)) S.push(['#fold', 'Clear the screen', 'The arrow hides these controls. Tap it again to bring them back.']);
    S.push(['#aslist', 'Prefer to read?', 'View as a list puts everything on one plain page.']);
    return S.filter(function (s) { return !/^#/.test(s[0]) || seen($(s[0])); });
  }
  /* phones: an arrow that folds the controls away, so nothing stands in front of the room */
  var dock = document.getElementById('dock'), fold = document.createElement('button'); fold.type = 'button'; fold.id = 'fold'; fold.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
  function folded(on) { body.classList.toggle('folded', on); fold.setAttribute('aria-expanded', !on); fold.setAttribute('aria-label', on ? 'Show controls' : 'Hide controls'); }
  if (dock) { dock.appendChild(fold); folded(false); fold.onclick = function () { body.classList.remove('hint'); folded(!body.classList.contains('folded')); }; }
  var ui, ring, card, S, at, clock, playing;
  function make() {
    ui = document.createElement('div'); ui.id = 'guide'; ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-modal', 'true'); ui.setAttribute('aria-label', 'Help');
    ui.innerHTML = '<div class="ring"><i></i></div><div class="card"><button type="button" class="x" aria-label="Close help"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="say" aria-live="polite"><h2></h2><p></p></div><div class="row"><span></span><button type="button" class="pl"></button><button type="button" class="bk">Back</button><button type="button" class="nx"></button></div></div>';
    $('main').appendChild(ui); ring = ui.querySelector('.ring'); card = ui.querySelector('.card');
    ui.querySelector('.x').onclick = close; ui.querySelector('.bk').onclick = function () { play(false); show(at - 1); };
    ui.querySelector('.nx').onclick = function () { play(false); at + 1 < S.length ? show(at + 1) : close(); }; ui.querySelector('.pl').onclick = function () { play(!playing); };
  }
  function play(on) { playing = on && at < S.length - 1; ui.classList.toggle('playing', playing); var b = ui.querySelector('.pl'); b.textContent = playing ? 'Pause' : 'Play'; b.style.visibility = at < S.length - 1 ? '' : 'hidden'; clearTimeout(clock); if (playing) clock = setTimeout(function () { show(at + 1); play(true); }, 5200); }
  function place() {
    var W = innerWidth, H = innerHeight, s = S[at], n = /^#/.test(s[0]) ? $(s[0]) : null, r, pad = 8;
    if (n && s[0] === '#ways' && !small.matches) n = n.parentNode;
    if (n) r = n.getBoundingClientRect(); else { var q = Math.min(150, H * .24); r = { left: W / 2 - q / 2, top: H * .4 - q / 2, width: q, height: q }; pad = 0; }
    var x = Math.max(6, r.left - pad), y = Math.max(6, r.top - pad), w = Math.min(W - 6 - x, r.width + r.left - x + pad), h = Math.min(H - 6 - y, r.height + r.top - y + pad);
    ring.style.cssText = 'transform:translate(' + x + 'px,' + y + 'px);width:' + w + 'px;height:' + h + 'px'; ring.className = 'ring' + (n ? '' : ' ' + s[0]) + (small.matches || touch.matches ? ' hand' : '');
    var cw = card.offsetWidth, ch = card.offsetHeight, g = 14, cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, cx = cl(x + w / 2 - cw / 2, 12, W - cw - 12), cy = cl(y + h / 2 - ch / 2, 12, H - ch - 12);
    var P = [[x + w + g, cy], [cx, y - g - ch], [cx, y + h + g], [x - g - cw, cy]]; if (w > 400 || !n) P.push(P.shift());
    var o = P.filter(function (p) { return p[0] >= 11 && p[1] >= 11 && p[0] + cw <= W - 11 && p[1] + ch <= H - 11; })[0] || [cx, y > H / 2 ? 12 : H - ch - 12];
    card.style.transform = 'translate(' + Math.round(o[0]) + 'px,' + Math.round(o[1]) + 'px)';
  }
  function show(i) {
    at = Math.max(0, Math.min(S.length - 1, i)); card.querySelector('h2').textContent = S[at][1]; card.querySelector('p').textContent = S[at][2]; card.querySelector('.row span').textContent = (at + 1) + ' of ' + S.length;
    card.querySelector('.bk').disabled = !at; card.querySelector('.nx').textContent = at + 1 < S.length ? 'Next' : 'Done'; var say = card.querySelector('.say'); say.style.animation = 'none'; say.offsetWidth; say.style.animation = ''; place();
  }
  function open() { if (!ui) make(); folded(false); S = steps(); at = 0; body.classList.remove('hint'); body.classList.add('guiding'); ui.classList.add('now0'); show(0); ui.offsetWidth; ui.classList.remove('now0'); ui.classList.add('on'); play(!still.matches); card.querySelector('.nx').focus({ preventScroll: true }); }
  function close() { clearTimeout(clock); ui.classList.remove('on'); body.classList.remove('guiding'); btn.focus({ preventScroll: true }); }
  var flat = function () { return !body.classList.contains('list') && !body.classList.contains('no3d'); };   // Safari: no page zoom from quick taps or pinches on the controls
  ['dblclick', 'gesturestart'].forEach(function (n) { document.addEventListener(n, function (e) { if (flat()) e.preventDefault(); }, { passive: false }); });
  btn.onclick = open; addEventListener('resize', function () { if (ui && ui.classList.contains('on')) { S = steps(); show(at); } });
  addEventListener('keydown', function (e) {   // while Help is open the keys belong to it, not to walking
    if (!ui || !ui.classList.contains('on')) return; e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); play(false); show(at + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Tab') { var B = [].filter.call(card.querySelectorAll('button'), function (b) { return !b.disabled && b.style.visibility !== 'hidden'; }), k = B.indexOf(document.activeElement); e.preventDefault(); B[(k + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); }
  }, true);
})();
