/* VFINAL shell: picks the approved board for this route, range and theme, and mounts it (assets/vf/dc.js).
   ROUTES  '' / in-page anchors -> Landing (first visit per tab: Loading over it, then the hand-off)
           #/about -> About · #/carry #/optiflow #/specimen #/audit #/sbl #/craigslist -> the continuous case study
   RANGES  < 1024 mobile board · 1024-2303 desktop board · >= 2304 ultrawide board (02, RANGES r2b). Case pages are one
           fluid board at every width. Crossing a range boundary reloads into the other board (no board mounts twice).
   THEME   light on every fresh visit; dark only through the toggle, persisted in localStorage['pf-theme'] (R1). The
           light boards are the approved light design, so a switch reloads into them, keeping the scroll position. */
(function () {
  'use strict';
  /* the deploy's content hash (tools/bust.py writes it as ?v= on this script); boards are fetched with it, so a new deploy
     is never served from an old cache */
  var VER = (/[?&]v=(\w+)/.exec((document.currentScript && document.currentScript.src) || '') || [])[1] || '';
  var CASES = { carry: 'Carry', optiflow: 'OptiFlow', specimen: 'Specimen', audit: 'Audit', sbl: 'SBL', craigslist: 'Craigslist', encryption: 'Encryption' };
  /* MOBILE TITLES (owner, 2026-12-01, mobile only; five corrected by the owner to what each case study states; Figma
     873:207617 section 07, card P). Plain-language "How I" titles for phones and tablets: the phone Projects list and the
     case-study h1 below 1024px. <title> and metadata are unchanged. (Owner, 2026-12-19, "less like an ad": the desktop h1s, which read as pitches ("How I Centralized…", "…for Safer Handling"), now carry these same titles in the boards.) Keyed by the boards' project id
     (data-n): [the route of its case study (none for the two external projects), the title]. */
  var MTITLE = {
    '08': ['sbl', 'How I Made a Complicated Loan Tool Easier for Bankers to Use'],
    '01': ['craigslist', 'How I Redesigned Car Shopping in Craigslist\u2019s iPhone App'],
    '03': ['encryption', 'How I Made Data Encryption Easier to Understand'],
    '02': ['carry', 'How I Designed a Way for Patients to Prepare for and Remember Doctor Visits'],
    '05': ['specimen', 'How I Redesigned a Kit to Protect Cancer Test Samples'],
    '10': [null, 'How I Designed a Marketplace for Music Students and Teachers'],
    '06': ['audit', 'How I Audited a Healthcare Portal and Wrote Clearer Rules for It'],
    '04': ['optiflow', 'How I Designed a Way to Check AI-Generated Billing Information'],
    '11': ['texcivic', 'How I Designed a Public Guide to Texas Legislation']
  };
  /* PHONES AND TABLETS for About and the case studies: below 1024px, the width at which their boards change (About's
     phone board; the case studies are fluid). Decided once, at load, like the board itself. */
  var MOB = window.innerWidth < 1024;
  /* VFINAL2 (owner, 2026-11-22: the full VFINAL2 design; design-handoff/12-vfinal2-source-manifest.md). Its board
     names put the range before the theme: VF2-2-Landing-uw-light-r29, VF2-1-Loading-m-light-r5, VF2-4-About-light. */
  var SHELL = {
    loading: { d: ['VF2-1-Loading', 'r4'], uw: ['VF2-1-Loading-uw', 'r4'], m: ['VF2-1-Loading-m', 'r5'] },
    /* ultrawide-first (owner, 2026-11-23): the approved ultrawide Landing is the Landing at every desktop width,
       fitted by vf2Fit; its text keeps readable screen sizes through --vfz (tools/vfinal_build.py) */
    landing: { d: ['VF2-2-Landing-uw', 'r29'], uw: ['VF2-2-Landing-uw', 'r29'], m: ['VF2-2-Landing-m', 'r32'] },
    about: { d: ['VF2-4-About', ''], uw: ['VF2-4-About-uw', ''], m: ['VF2-4-About-m', 'r6'] },
    /* PROJECTS (owner, 2026-11-24): the grid of every public project, built from the About board (tools/vfinal_build.py) */
    projects: { d: ['VF2-5-Projects', ''], uw: ['VF2-5-Projects', ''], m: ['VF2-5-Projects-m', ''] }
  };
  var TITLE = 'Sarthak Sahoo, Product Designer';
  var theme = document.documentElement.getAttribute('data-vf-theme') === 'light' ? 'light' : 'dark';
  /* ONE COMPOSITION FROM 1024 UP (owner, 2026-11-23; replaces the 2304 ultrawide band and its 1200px-height gate).
     The ultrawide boards were a second layout with their own type sizes and proportions; desktop and ultrawide now show
     the same desktop composition, fitted by width and height (vf2Fit), so 1440x900 and 3440x900 read at the same
     scale and extra width becomes surrounding space. The -uw boards stay in vf/boards for rollback. */
  function range() { return w05on() ? window.W05.range() : (window.innerWidth < 1024 ? 'm' : 'd'); }
  /* 05W (owner-approved 2026-12-01; assets/vf/w05.js): the dark Landing and /projects. Its Projects view needs the full
     desktop Orbit only from 1170 x 731 (content-driven: body text >= 13px); below that the board is the phone board,
     whose vertical gallery is the approved narrow Projects. The Landing composition itself is wide from 1024. */
  function w05on() { return !!window.W05 && window.W05.active(theme, route().k); }
  function route() {
    var m = /^#\/([\w-]+)/.exec(location.hash);
    if (!m) return { k: 'landing' }; /* /projects (a real path, 05W) is the Landing board in its Projects mode */
    if (m[1] === 'about') return { k: 'about' };
    if (m[1] === 'projects') return { k: 'projects' };
    if (CASES[m[1]]) return { k: 'case', s: CASES[m[1]] };
    return { k: 'landing' };
  }
  function board(k, r) {
    var q = /[?&]board=([\w-]+)/.exec(location.search);
    if (q && k !== 'loading') return q[1];
    if (k === 'case') return route().s + (theme === 'light' ? '-light' : '');
    var b = SHELL[k][r];
    return b[0] + (theme === 'light' ? '-light' : '') + (b[1] ? '-' + b[1] : '');
  }
  function load(name) {
    return fetch('vf/boards/' + name + '.html' + (VER ? '?v=' + VER : '')).then(function (r) {
      if (!r.ok) throw new Error('board ' + name + ' ' + r.status);
      return r.text();
    }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
  }

  var R = route(), RG = range(), cur = null;

  /* SITE CONTROLS (theme R1, motion R4). No board designs them, so they reuse the boards' own components:
     desktop / ultrawide - icon buttons after the header nav links, drawn like the board's Menu glyph (1.5px currentColor
     strokes, round caps), --mute at rest and --ink on hover like the links, the shared 2px --acc focus ring, a 44px
     target; icons, not words, so the board's header still fits on one line at 1024. Named by aria-label (and title).
     Mobile - text rows of the menu sheet (.mni, 56px) after About, so the header keeps the board's identity + Menu only. */
  var ICON = {
    moon: '<path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1z"/>',
    sun: '<circle cx="10" cy="10" r="3.4"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/>',
    pause: '<path d="M7 4.5v11M13 4.5v11"/>',
    play: '<path d="M6.5 4.2v11.6L16 10z" stroke-linejoin="round"/>'
  };
  function face(b, text, icon) {
    if (b.classList.contains('mni')) { b.textContent = text; return; }
    b.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">' + ICON[icon] + '</svg>';
    b.setAttribute('aria-label', text); b.title = text;
  }
  function control(host, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    var mnl = host.querySelector('ul.mnl');
    if (mnl) { b.className = 'mni ' + cls; var li = document.createElement('li'); li.appendChild(b); mnl.appendChild(li); return b; }
    var head = host.querySelector('header nav[aria-label="Primary"]');
    if (!head) return null;
    b.className = 'vf-ctl ' + cls;
    head.appendChild(b);
    return b;
  }
  /* the toggle names the theme it switches to; the light boards are separate approved boards, so it reloads into them */
  /* dark only (owner, 2026-12-15, "remove light mode too"): no toggle is built; the head script never sets light */
  function toggle(host) {
    return;
    var b = control(host, 'vf-tg');
    if (!b) return;
    face(b, theme === 'dark' ? 'Light mode' : 'Dark mode', theme === 'dark' ? 'sun' : 'moon');
    b.addEventListener('click', function () {
      try { sessionStorage.setItem('vf-theme', theme === 'dark' ? 'light' : 'dark'); sessionStorage.setItem('vf-y', String(window.scrollY)); } catch (e) {}
      internalReload();
    });
  }

  /* MOTION CONTROL (R4, WCAG 2.2.2). The Morph emblem (29.4s), the sculpture turn (30s), the Scale walkthrough (~20s)
     and the live originals loop; no board designs a control, so it is a sibling of the theme toggle with the same type.
     Paused = every CSS animation in the page and in its same-origin artifact frames holds where it is, their
     requestAnimationFrame callbacks wait at a gate (the boards' own PERF gate shape, w.__pfRaf / __pfQ / __pfPaused),
     and the Scale walkthrough gets its own pause message. Play resumes from the same frame. Persisted per visitor. */
  var still = false;
  try { still = localStorage.getItem('vf-motion') === 'paused'; } catch (e) {}
  /* SCRIPT-DRIVEN LOOPS (the case-study originals run their own modules in this page; artifact frames run theirs).
     Nothing inside them is changed: their window's scheduling is gated instead. While paused, a frame or timer
     callback that re-schedules itself from inside a frame / timer callback (a loop) is held, and setInterval ticks
     are skipped; a first call from user input still runs, so the page stays operable. Play releases the held
     callbacks, so every loop continues from where it stopped. */
  function gate(w) {
    if (!w || w.__vfGate) return;
    var g = w.__vfGate = { on: false, inR: false, inT: false, hR: [], hT: [] };
    var raf = w.requestAnimationFrame.bind(w), st = w.setTimeout.bind(w), si = w.setInterval.bind(w);
    w.requestAnimationFrame = function (cb) {
      if (g.on && g.inR) { g.hR.push(cb); return 0; }
      return raf(function (t) { var p = g.inR; g.inR = true; try { cb(t); } finally { g.inR = p; } });
    };
    w.setTimeout = function (fn, ms) {
      if (typeof fn !== 'function') return st.apply(w, arguments);
      var a = [].slice.call(arguments, 2);
      if (g.on && g.inT) { g.hT.push([fn, ms, a]); return 0; }
      return st(function () { var p = g.inT; g.inT = true; try { fn.apply(w, a); } finally { g.inT = p; } }, ms);
    };
    w.setInterval = function (fn, ms) {
      if (typeof fn !== 'function') return si.apply(w, arguments);
      var a = [].slice.call(arguments, 2);
      return si(function () { if (!g.on) fn.apply(w, a); }, ms);
    };
    g.set = function (on) {
      g.on = on;
      if (!on) { g.hR.splice(0).forEach(function (cb) { w.requestAnimationFrame(cb); }); g.hT.splice(0).forEach(function (x) { w.setTimeout.apply(w, [x[0], x[1]].concat(x[2])); }); }
    };
  }
  gate(window);
  function frames(on) {
    [].forEach.call(document.querySelectorAll('x-dc iframe'), function (f) {
      var w, d; try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }
      if (!w || !d) return;
      gate(w); w.__vfGate.set(on);
      if (!w.__pfRaf) { w.__pfRaf = w.requestAnimationFrame; w.__pfQ = [];
        w.requestAnimationFrame = function (cb) { if (w.__pfPaused) { w.__pfQ.push(cb); return 0; } return w.__pfRaf.call(w, cb); }; }
      var st = d.getElementById('vf-still');
      if (on && !st) { st = d.createElement('style'); st.id = 'vf-still'; st.textContent = '*,*::before,*::after{animation-play-state:paused!important}'; (d.head || d.documentElement).appendChild(st); }
      if (!on && st) st.parentNode.removeChild(st);
      if (on) w.__pfPaused = true;
      else if (w.__pfPaused && !d.getElementById('pf-pause')) { w.__pfPaused = false; w.__pfQ.splice(0).forEach(function (cb) { w.__pfRaf.call(w, cb); }); }
      if (f.classList.contains('sw-live')) try { w.postMessage({ scale: on ? 'pause' : 'play' }, '*'); } catch (e) {}
    });
  }
  function motion(host) {
    var b = control(host, 'vf-motion');
    if (!b) return;
    function set() {
      document.documentElement.classList.toggle('vf-still', still);
      window.__vfGate.set(still);
      face(b, still ? 'Play motion' : 'Pause motion', still ? 'play' : 'pause');
      frames(still);
    }
    b.addEventListener('click', function () { still = !still; try { localStorage.setItem('vf-motion', still ? 'paused' : 'playing'); } catch (e) {} set(); });
    set();
    /* frames are created lazily as slots come into view: hold each new one too while paused */
    new MutationObserver(function () { if (still) frames(true); }).observe(host, { childList: true, subtree: true });
    [].forEach.call(host.querySelectorAll('iframe'), function (f) { f.addEventListener('load', function () { if (still) frames(true); }); });
    host.addEventListener('load', function (e) { if (still && e.target.tagName === 'IFRAME') frames(true); }, true);
  }

  /* SLOT FOCUS. The board rings a live slot (.pf-focus) while a focus-visible control inside its artifact has focus;
     Tab can also land on the artifact frame itself (its document, no control yet), which raises no focusin inside.
     The frame window's own focus / blur complete that case with the same class, so the ring is never missing. */
  function slotRing(host) {
    function hook(f) {
      if (f.__vfRing) return; var slot = f.closest('.pf-live,.pf-prev'); if (!slot) return;
      var w; try { w = f.contentWindow; } catch (e) { return; } if (!w) return; f.__vfRing = 1;
      var on = function () { if (kb) slot.classList.add('pf-focus'); }, off = function () { slot.classList.remove('pf-focus'); };
      /* the frame's colour-scheme follows its document's, so the browser never paints an opaque backdrop behind the
         original (the board fixes this for slots 03 / 05 / 06 only; the same presentation rule, every slot) */
      var cs = function () { try { var c = getComputedStyle(f.contentDocument.documentElement).colorScheme; if (c && c !== 'normal') f.style.colorScheme = c; } catch (e) {} };
      cs(); f.addEventListener('load', cs);
      var bindW = function () { try { var ww = f.contentWindow; if (ww.__vfRing) return; ww.__vfRing = 1; ww.addEventListener('focus', on); ww.addEventListener('blur', off); } catch (e) {} };
      bindW(); f.addEventListener('load', bindW);
    }
    function scan() { [].forEach.call(host.querySelectorAll('.pf-live iframe, .pf-prev iframe'), hook); }
    scan(); new MutationObserver(scan).observe(host, { childList: true, subtree: true });
    /* and from this side: focus leaving this window for a slot frame (blur here), or returning (focusin here) */
    var kb = false;
    document.addEventListener('keydown', function () { kb = true; }, true);
    document.addEventListener('pointerdown', function () { kb = false; }, true);
    function sync() { if (!kb) return; var a = document.activeElement, cur = a && a.tagName === 'IFRAME' ? a.closest('.pf-live,.pf-prev') : null;
      [].forEach.call(host.querySelectorAll('.pf-live.pf-focus,.pf-prev.pf-focus'), function (x) { if (x !== cur && !(x.contains(a) && a.tagName === 'IFRAME')) x.classList.remove('pf-focus'); });
      if (cur) cur.classList.add('pf-focus'); }
    window.addEventListener('blur', function () { setTimeout(sync, 0); });
    document.addEventListener('focusin', sync);
  }

  /* WHEEL CENTRING (narrow desktop). The board scales the wheel by ws = min(stage w / Wd, stage h / (cb - a), max) and
     hangs it from the shared top line. Height-bound (the 1440 / 2560 boards, and wider) it fills its row exactly; at
     narrow desktop widths (1024 to ~1400) it is width-bound and left an empty floor above the pager. The spare height,
     stage h - ws x (cb - a) (--vf-wh, from the board's own G), is shared above and below the wheel; it is zero whenever
     the wheel is height-bound, so the approved boards are unchanged. Moves the camera with `translate`, never its
     transform or scale. */
  /* CASE-STUDY HEADINGS (usability pass): the ported originals mark their section titles as span.ar-h2 (OptiFlow uses
     h2.ar-h2 for the same role), so Carry, Specimen and Audit jumped from h1 to h3. They are exposed as level-2
     headings; nothing about their look, copy or order changes. */
  function headings(host) {
    [].forEach.call(host.querySelectorAll('span.ar-h2'), function (h) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2'); });
    /* and no level is skipped: a heading deeper than one below the previous (e.g. persona-card h4s straight under a
       section h2) is announced one level below it; tags and styles untouched */
    var prev = 1;
    [].forEach.call(host.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]'), function (h) {
      if (h.closest('[hidden],iframe,nav.pnav')) return;
      var lv = +(h.getAttribute('aria-level') || h.tagName.charAt(1)) || prev;
      if (lv > prev + 1) { lv = prev + 1; h.setAttribute('aria-level', String(lv)); if (!/^H[1-6]$/.test(h.tagName)) h.setAttribute('role', 'heading'); }
      prev = lv;
    });
  }

  /* PHASE NAV vs PROTOTYPES (usability pass). The originals' floating phase control (nav.pnav, fixed) may sit over an
     interactive prototype or a figure while scrolling on phones. While it would overlap one it steps aside (fades,
     no pointer events) and returns as soon as it clears; it never hides while it holds keyboard focus, and it stays in
     the page for assistive tech throughout. */
  function pnavClear(host) {
    var nav = host.querySelector('nav.pnav'); if (!nav) return;
    var SEL = '.cu-embed,.ar-demo .cu-stage,iframe,video,figure,[data-cu],.ofw,.us,.pp,.bim';
    var st = document.createElement('style');
    st.textContent = 'nav.pnav{transition:opacity .2s ease,visibility .2s}nav.pnav.vf-aside{opacity:0;visibility:hidden;pointer-events:none}@media (prefers-reduced-motion: reduce){nav.pnav{transition:none}}';
    document.head.appendChild(st);
    var q = 0;
    function chk() {
      q = 0; if (nav.contains(document.activeElement)) { nav.classList.remove('vf-aside'); return; }
      nav.classList.remove('vf-aside'); var r = nav.getBoundingClientRect(); if (!r.height) return;
      var hit = [].some.call(host.querySelectorAll(SEL), function (e) { if (nav.contains(e)) return false; var b = e.getBoundingClientRect();
        return b.width > 40 && b.height > 40 && b.left < r.right && b.right > r.left && b.top < r.bottom + 8 && b.bottom > r.top - 8; });
      if (hit) nav.classList.add('vf-aside');
    }
    function sch() { if (!q) q = requestAnimationFrame(chk); }
    addEventListener('scroll', sch, { passive: true }); addEventListener('resize', sch); nav.addEventListener('focusin', chk); chk();
  }

  /* THE CASE STUDY AS A SEQUENCE OF SLIDES (owner's briefs "Scroll-Driven Case Study Presentation System" and
     "Understand the Project Before Designing the Presentation", 2026-12-09; storyboard v2, Figma 1121:1713). Each
     reworked study is re-sequenced from its own nodes into the order its story needs - for OptiFlow, the system before
     the people, the working screen and its decisions together, the ownership boundary and the reflection where a reader
     looks for them - and each slide carries a numbered label. Nothing is reworded, added or removed except those labels;
     prototypes and diagrams move whole. A numbered rail (a column at the side where there is room for one, a menu button
     at the foot of the screen where there is not) shows where you are and jumps to any slide without playing what lies
     between; it adds no history entries, so Back leaves the study as before. It replaces the boards' five-phase control
     on reworked studies. */
  function byText(m, sel, start) { var a = m.querySelectorAll(sel); for (var i = 0; i < a.length; i++) if ((a[i].textContent || '').replace(/\s+/g, ' ').trim().indexOf(start) === 0) return a[i]; return null; }
  /* the stories block is the only thing in its section: the section goes with it, heading and all */
  function usSec(m) { var u = m.querySelector('div.us'); return u && u.parentNode.children.length === 1 && u.closest('section') || null; }
  function cutPair(dl, t) { var d = dl && byText(dl, 'dt', t); return !d ? [null] : d.parentNode !== dl ? [d.parentNode] : [d, d.nextElementSibling]; }
  /* "REDUCE THE AMOUNT OF TEXT BY 30% ON ALL CASE STUDIES" (owner, 2026-12-09). Per study, the passages that repeat
     something the page already says elsewhere - an overview list the phase control duplicates, a bridge line under a
     heading that says the same, a paragraph restating a decision shown in its own section, a glossary entry for a term
     the text defines - leave the page whole. Nothing that remains is reworded, and no artifact is touched. Each list is
     checked against the page first: if any passage is not where it was, the study is left exactly as it is. Visible
     prose outside the artifacts, before and after, is noted on each list. */
  var CUTS = {
    /* Audit: rewritten and re-sequenced in the board itself (owner, 2026-12-22, a recruiter's read: "it doesn't say what
       was done"), so only the generated overview and the FAQ's lead line still go. Was a list of 21 passages cut here. */
    audit: function (m) {
      return [m.querySelector('section.vf-jr'), byText(m, '.vf-faq p', 'Twelve answers')];
    },
    /* Specimen: about 2,050 words before, about 1,450 after */
    specimen: function (m) {
      var prp = m.querySelector('section.prp'), gl = m.querySelector('section.gloss'), did = byText(m, 'h3', 'What I did in the two weeks');
      return [m.querySelector('section.vf-jr'), did, did && did.nextElementSibling, byText(m, 'p', 'I made two changes'),
        byText(m, 'p', 'The subteam was three'), byText(m, 'p', 'Nobody was re-tooling'),
        byText(m, 'p.cs-beat', 'I found the slide count'), byText(m, 'p.cs-beat', 'I found the tissue block'), byText(m, 'p.cs-beat', 'I kept what I observed'),
        byText(m, 'p.cs-beat', 'I learned neither'), byText(m, 'p.cs-beat', 'I fitted both'), byText(m, 'p.cs-beat', 'I wrote the subteam'),
        byText(prp, 'p', 'The rejection criteria had been'), byText(prp, 'p', 'The empty base was'), byText(m, '.vf-faq p', 'Twelve answers')]
        .concat(cutPair(gl, 'Specimen kit'), cutPair(gl, 'Instruction lid'), cutPair(gl, 'Tissue block'), cutPair(gl, 'Slide holder'),
          cutPair(gl, 'Pack-out'), cutPair(gl, 'Rejection criteria'), cutPair(gl, 'Die-cut foam insert'), cutPair(gl, 'Panel A and Panel B'));
    },
    /* Carry: about 3,800 words before, about 2,800 after (the reconstructed stories restate the decisions; the hero's
       measure definitions repeat the testing figures, which carry their own) */
    carry: function (m) {
      var prp = m.querySelector('section.prp'), gl = m.querySelector('section.gloss'), li = function (t) { var e = byText(m, 'li > p', t); return e && e.parentNode; };
      return [m.querySelector('section.vf-jr'), usSec(m), m.querySelector('ul.rcv'), byText(m, 'p', 'MVP development began'),
        byText(m, 'p', 'My brief was'), byText(m, 'p.cs-beat', 'I mapped what PatientX'), byText(prp, 'p', 'I ruled out generated clinical'),
        byText(prp, 'p', 'Recording stayed outside'), byText(m, 'p.cs-beat', 'I logged the questions'), byText(m, 'p.cs-beat', 'When a recording'),
        byText(m, 'p.cs-beat', 'The team tested V3'), byText(m, 'p.cs-beat', 'I kept matched answers'), byText(m, 'p.acc__lede', 'I documented one interactive'),
        byText(m, 'p.cs-beat', 'I handed the flows'), byText(m, 'p.ts-note', 'Measured in onsite'), byText(m, '.bim__howbody p', 'Task completion'),
        byText(m, '.bim__howbody p', 'Comprehension'), byText(m, '.bim__howbody p', 'Question-building'), li('Made it something'), li('Wrote down what I'),
        byText(m, 'p', 'I measured the question row'), byText(m, '.vf-faq p', 'Twelve answers')]
        .concat(cutPair(gl, 'Carry'), cutPair(gl, 'Preparation checklist'), cutPair(gl, 'Suggested questions'), cutPair(gl, 'Transcription'),
          cutPair(gl, 'Matching'), cutPair(gl, 'Matched answer'));
    },
    /* SBL: about 810 words before, about 670 after - already the shortest study; only what repeats goes */
    sbl: function (m) {
      return [m.querySelector('section.vf-jr'), byText(m, 'p', 'The loans serve'), byText(m, 'p', 'Compounded by legacy'),
        byText(m, 'p', 'The business asked for modernization'), byText(m, '.vf-faq p', 'Twelve answers')];
    },
    /* Craigslist: about 2,350 words before, about 1,670 after. The prototype's behaviour notes go - the prototype itself
       shows them - while every disclosure stays: sample data, the map, what is not in Figma or not built, and that the
       returning-search concept is exploratory and sends nothing. */
    craigslist: function (m) {
      var more = function (e) { var s = e && e.closest('section'); return s && s.querySelector(':scope > .vf-more'); };
      var disc = byText(m, 'h3', 'Discovery journey'), filt = byText(m, 'p', 'Filtering:'), ret = byText(m, 'p', 'Returning to a car search');
      return [m.querySelector('section.vf-jr'), more(disc), filt, more(filt), more(ret), byText(m, 'p', 'Five key screens in one journey'),
        byText(m, 'p', 'Friction like this'), byText(m, '.vf-faq p', 'Twelve answers')];
    }
  };
  function trim(host) {
    var key = R.k === 'case' ? String(route().s).toLowerCase() : '', make = CUTS[key];
    var main = make && host.querySelector('main.case, main.cl'); if (!main || main.classList.contains('vf-cut-on')) return;
    var list = make(main); if (!list.every(function (n) { return n; })) return;
    if (!document.getElementById('vf-cut-css')) { var st = document.createElement('style'); st.id = 'vf-cut-css'; st.textContent = ':is(main.case,main.cl) .vf-cut{display:none!important}main.case .vf-cut-at{display:block;height:0;margin:0!important;padding:0!important;border:0!important;overflow:hidden}'; document.head.appendChild(st); }
    /* a passage the phase control jumps to stays as an empty, zero-height anchor so the jump still lands there */
    var aim = {}; [].forEach.call(main.querySelectorAll('.pnav__a[data-target]'), function (a) { aim[a.getAttribute('data-target')] = 1; });
    list.forEach(function (n) { if (n.id && aim[n.id]) { n.classList.add('vf-cut-at'); n.setAttribute('aria-hidden', 'true'); } else { n.hidden = true; n.classList.add('vf-cut'); } });
    main.classList.add('vf-cut-on');
  }
  var SLIDES = {
    optiflow: function (m) {
      var dec = byText(m, 'section.pt', 'Part 3'), mine = dec && byText(dec, 'h3', 'What is mine'), mineP = mine && mine.nextElementSibling;
      var note = dec && dec.querySelector('.ar-note'), shows = dec && byText(dec, 'p', 'What this project shows');
      var sum = m.querySelector('dl.of-sum'), gl = m.querySelector('section.gloss');
      function pair(dl, t) { var d = dl && byText(dl, 'dt', t); return !d ? [null] : d.parentNode !== dl ? [d.parentNode] : [d, d.nextElementSibling]; }
      function p(root, sel, t) { return root && byText(root, sel, t); }
      var prp = m.querySelector('section.prp');
      /* "reduce the amount of text by 30%" (owner, 2026-12-09): whole passages that repeat something said elsewhere on the
         page leave the page; nothing that remains is reworded. Measured on the visible prose outside the artifacts:
         about 1,900 words before, about 1,330 after. */
      var cut = [m.querySelector('section.vf-jr'), m.querySelector('p.of-bridge'), m.querySelector('#ph-optiflow-02'),
        m.querySelector('#ph-optiflow-03'), m.querySelector('#ph-optiflow-04'),
        p(m, 'p', 'One of the three roles worked inside'), p(m, 'p', 'I designed the human-review experience around'),
        p(prp, 'p', 'A change opens a reason step'), p(prp, 'p', 'The effect is that a correction'),
        p(m, 'p', 'The process was not research'), p(m, '.vf-bim-how p', 'Attribution'),
        p(m, '.vf-faq p', 'Twelve answers')]
        .concat(pair(sum, 'How I did it'), pair(sum, 'Who I worked with'), pair(sum, 'Who I solved it for'),
          pair(gl, 'Billing correspondence'), pair(gl, 'Tagging'), pair(gl, 'Structured feedback'), pair(gl, 'Validate'), pair(gl, 'Confidence'));
      return [
        { k: 'Overview', take: [sum], cut: cut },
        { k: 'Where it fits', take: [m.querySelector('#ph-optiflow-02'), byText(m, 'section.pt', 'Part 2')] },
        { k: 'Who it served', take: [m.querySelector('#ph-optiflow-01')] },
        { k: 'The screen', take: [dec && dec.querySelector(':scope > .pt__h'), m.querySelector('figure.ofw'), dec] },
        { k: 'Patient rights', take: [m.querySelector('section.prp')], lead: m.querySelector('section.prp > p.cs-beat') },
        { k: 'Pushback', take: [byText(m, 'section.pt', 'Part 4')] },
        { k: 'What changed', take: [byText(m, 'section.pt', 'Part 5'), m.querySelector('.vf-bim-how'), mine, mineP] },
        { k: 'Reflection', take: [shows, note], lead: shows },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    /* the other studies keep their own order (owner, 2026-12-09: "roll out"); each run of sections becomes a numbered
       slide named for what it shows, in words the slide itself uses */
    /* Audit, re-sequenced (owner, 2026-12-22): context, problem, solution, patient rights, the work, reflection, and the
       build spec last; each slide one idea and one visual, sized to the window (fitSlides). The animation is the opening. */
    audit: function (m) {
      var q = function (n) { return m.querySelector('#au-s' + n); };
      return [
        { k: 'Context', from: q(1) }, { k: 'My role', from: q(2) },
        { k: 'The problem', from: q(3) }, { k: 'The problem', from: q(4) },
        { k: 'The solution', from: q(5) }, { k: 'Patient rights', from: q(6) },
        { k: 'The work', from: q(7) }, { k: 'The work', from: q(8) }, { k: 'The work', from: q(9) }, { k: 'The work', from: q(10) },
        { k: 'Reflection', from: q(11) },
        { k: 'Build spec', from: q(12) }, { k: 'Build spec', from: q(13) }, { k: 'Build spec', from: q(14) },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    carry: function (m) {
      return [
        { k: 'What I contributed', from: m.querySelector('#ph-carry-01') },
        { k: 'Who it is for', from: m.querySelector('#ph-carry-02') },
        { k: 'The journey', from: m.querySelector('#ph-carry-03') },
        { k: 'Patient rights', from: m.querySelector('.cs-wrap > section.prp') },
        { k: 'The patient’s own screen', from: m.querySelector('#ph-carry-04') },
        { k: 'Quoted, not written', from: byText(m, '.cs-wrap > p.cs-group', 'Answering without') },
        { k: 'After testing', from: byText(m, '.cs-wrap > p.cs-beat', 'I moved the preparation checklist') },
        { k: 'Specified for build', from: byText(m, '.cs-wrap > p.cs-group', 'Specifying it for build') },
        { k: 'Reflection', from: m.querySelector('#ph-carry-05') },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    specimen: function (m) {
      return [
        { k: 'The engagement', from: m.querySelector('#ph-specimen-01') },
        { k: 'The lid', from: m.querySelector('#ph-specimen-02') },
        { k: 'Reordering the sheet', from: secBy(m, 'Design decision 01') },
        { k: 'Patient rights', from: m.querySelector('.cs-wrap > section.prp') },
        { k: 'The foam insert', from: m.querySelector('#ph-specimen-03') },
        { k: 'The kits it holds', from: m.querySelector('#ph-specimen-04') },
        { k: 'Reflection', from: m.querySelector('#ph-specimen-05') },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    sbl: function (m) {
      return [
        { k: 'The problem', from: secBy(m, 'Bankers needed to handle') },
        { k: 'My approach', from: secBy(m, 'I tidied up the console') },
        { k: 'What changed', from: secBy(m, 'Bankers now see every open item') },
        { k: 'Before and after', from: secBy(m, 'Side by side') },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    /* Encryption (owner, 2026-12-22): a slideshow stacked vertically, each slide one window tall (the board's own sheet
       sizes them; vf/boards/Encryption.html). Its order is the questions' order: what the product is and why the page
       matters, the problem, who it is for, where it fits, what I decided, the evidence, the constraints, the versions
       before, and what shipped. */
    encryption: function (m) {
      var q = function (n) { return m.querySelector('#ec-s' + n); };
      return [
        { k: 'DitchOOM and Buffer', from: q(1) }, { k: 'Why the page matters', from: q(2) }, { k: 'The ask', from: q(3) },
        { k: 'Who it is for', from: q(4) }, { k: 'Where it fits', from: q(5) }, { k: 'What could not be wrong', from: q(6) },
        { k: 'The story', from: q(7) }, { k: 'Three ways in', from: q(8) }, { k: 'First version', from: q(9) },
        { k: 'The film', from: q(10) }, { k: 'The final page', from: q(11) }, { k: 'On a phone', from: q(12) },
        { k: 'Reflection', from: q(13) },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    },
    craigslist: function (m) {
      return [
        { k: 'The brief', from: secBy(m, 'LiveFront asked me') },
        { k: 'One journey', from: secBy(m, 'I narrowed it to one journey') },
        { k: 'Research', from: secBy(m, 'Watching people shop') },
        { k: 'Three rules', from: secBy(m, 'Before designing') },
        { k: 'The redesign', from: secBy(m, 'I kept the journey people knew') },
        { k: 'Five screens', from: secBy(m, 'Five screens take a buyer') },
        { k: 'The prototype', from: secBy(m, 'I built a working prototype') },
        { k: 'Results', from: secBy(m, 'In timed tests') },
        { k: 'Questions', at: m.querySelector('section.vf-faq') }
      ];
    }
  };
  /* a top-level section of the study, found by the heading it opens with */
  function secBy(m, t) {
    var a = m.querySelectorAll('.cs-wrap > section');
    for (var i = 0; i < a.length; i++) { var h = a[i].querySelector('h2, h3, .acc__h'); if (h && h.textContent.replace(/\s+/g, ' ').trim().indexOf(t) === 0) return a[i]; }
    return null;
  }
  /* THE TITLES, READ IN ORDER (owner, 2026-12-15: "audit the titles so that they flow one after each other and tell a
     story"). One title per slide, in slide order; read down a list they are the study's argument. Each is the write-up's
     own heading for that slide, or its own opening sentence where the slide had no heading (the three constraint slides).
     Three slides had nothing to promote, and take their deck headline, already on the site: Specimen 02 and two of Audit's.
     Audit's fourteen (2026-12-22) are its own section headings, rewritten with the page. OptiFlow's overview and reflection keep their own openings (a summary list,
     a long lead). Before this, slides opened with whatever came first: a 30px heading, a 17px sentence, a 15px group
     name, or nothing. */
  var TITLES = {
    sbl: ['Bankers needed to handle more loan applications without more effort', 'I tidied up the console without changing how bankers work',
      'Bankers now see every open item, and why a step is blocked', 'Side by side, every screen bankers knew is still there'],
    craigslist: ['LiveFront asked me to rethink Craigslist’s iPhone app', 'I narrowed it to one journey: shopping for a used car',
      'Watching people shop for a car, I saw them hesitate screen after screen', 'Before designing, I set three rules for comfort, clarity and effort',
      'I kept the journey people knew and reorganized each screen', 'Five screens take a buyer from Home to a single car',
      'I built a working prototype so you can try the redesign yourself', 'In timed tests, people were quicker on every task with the new flows, and there’s more I want to test'],
    carry: ['I joined a small design team with three weeks to turn this idea into something patients could test',
      'Carry had to live inside an app patients already used, without changing it', 'I drew one complete journey, from writing questions to reading the answers back',
      'I designed Carry so patients could return to their own care conversations without giving up control of the experience.',
      'My first version covered the whole journey, but not what a patient sees when something goes wrong with a recording',
      'We tested the third version with patients, in the room and through an unmoderated tool', 'Testing moved the checklist, kept the quotations, and left some questions open',
      'I built the component set the other designers worked from', 'I handed the flows, states and component set to a first build'],
    specimen: ['I audited the kit’s printed lid and came away with two changes', 'On the instruction sheet, the costliest mistakes were the last thing anyone read',
      'I reordered the sheet so the reasons a sample gets refused read first', 'I designed the kit around the fact that every specimen belonged to a patient, not a shipping process.',
      'I gave the specimen a cavity of its own so it couldn’t travel loose', 'Both changes had to fit a box that was already being made',
      'Neither change added information; both were about where it sits'],
    audit: ['The portal is where cancer care teams order tests and read results', 'I was the supporting designer on a 13-person team',
      'Each workflow broke in its own way, for the same reasons', 'Every row needed the provider, and no two said so the same way',
      'I designed one row that all four workflows share', 'I designed provider workflows around what someone needed to act, not everything the system could expose.',
      'One required action per row, always in the same column', 'Every status named a system state, not an owner',
      'Errors were visible but did not say what to fix', 'No status may arrive as colour alone',
      'Next time I would build the check, not just write the rules', 'Some of the inconsistency started at handoff',
      'I wrote the row as a build spec engineers could test against', 'The spec was detailed enough for an AI coding tool to build from'],
    optiflow: [null, 'I followed one billing letter through the pipeline to see where a person steps in', 'Three roles depended on this step, and only one of them worked inside my screen',
      'I designed the moment a reviewer disagrees with the model', 'I treated every correction as a decision about a patient’s information, not just a fix to a model’s output.',
      'I kept a record of how each ticket moved, and why the team sent work back', 'Each correction fed a cycle that made the model more confident week by week']
  };
  /* a slide's title (see THE WRITE-UP AS A VERTICAL DECK): the write-up's own heading or sentence with exactly that text
     is set as the title, and any lead sentence or group name that stood above it moves under it, the first one as the
     subtitle. Only text that already stood just above the heading moves; nothing else is reordered. A title with no
     match on the page (three slides, each the deck's headline for it) is added as a heading. */
  function slideTitle(inr, k, t) {
    var norm = function (e) { return e.textContent.replace(/\s+/g, ' ').trim(); }, T = null;
    var seen = function (x) { var r = x.getBoundingClientRect(); return r.height > 0 || r.width > 0; };
    [].some.call(inr.querySelectorAll('h2, h3, .ar-h2, p.cs-beat'), function (e) { if (norm(e) === t) { T = e; return true; } return false; });
    if (!T) { T = document.createElement('h2'); T.textContent = t; inr.insertBefore(T, k.nextSibling); }
    else if (!/^H[1-6]$/.test(T.tagName) && !T.closest('h1, h2, h3, h4') && !T.hasAttribute('role')) { T.setAttribute('role', 'heading'); T.setAttribute('aria-level', '2'); }
    T.classList.add('vf-sl-t');
    var H = T.closest('.acc__h, .pt__h') || T, top = H; while (top.parentNode !== inr) top = top.parentNode;
    /* every block the title opens loses its own top margin, padding and rule, and anything hidden above it its margins,
       so the title sits 12px under the label; a block with something shown above the title keeps its own */
    for (var a = T; a !== inr; a = a.parentNode) {
      if (a !== T) a.classList.add('vf-sl-top');
      var shown = false; for (var p = a.previousElementSibling; p; p = p.previousElementSibling) { if (seen(p)) { shown = true; break; } p.classList.add('vf-sl-gone'); }
      if (shown && a.parentNode !== inr) break;
    }
    var lift = [], x = k.nextElementSibling;
    for (; x && x !== top; x = x.nextElementSibling) if (x.matches('p.cs-beat, p.cs-group') && seen(x)) lift.push(x);
    var at = H;
    lift.forEach(function (b) { at.parentNode.insertBefore(b, at.nextSibling); at = b; });
    var sb = lift[0] || (H.nextElementSibling && H.nextElementSibling.matches('p.cs-beat') && seen(H.nextElementSibling) ? H.nextElementSibling : null);
    if (sb && sb.matches('p.cs-beat')) { sb.classList.add('vf-sl-sub'); T.classList.add('vf-sl-t--s'); if (at === H) at = sb; }
    /* the deck's measures below the title: 16 to the lead line, 40 to what follows. The heading block's own bottom space
       and the next block's top space would add to them, so both go */
    if (H !== T) H.classList.add('vf-sl-hd');
    for (var nx = at; nx && nx !== inr; nx = nx.parentNode) {
      var sib = nx.nextElementSibling; while (sib && !seen(sib)) sib = sib.nextElementSibling;
      if (sib) {
        sib.classList.add('vf-sl-after');
        /* and anything inside it that starts where it starts, whose top margin would show through */
        var y0 = sib.getBoundingClientRect().top, ins = sib.querySelectorAll('*');
        for (var q = 0; q < ins.length && q < 300; q++) { var rq = ins[q].getBoundingClientRect(); if (rq.top - y0 > 1) continue; if (parseFloat(getComputedStyle(ins[q]).marginTop) > 0) ins[q].classList.add('vf-sl-in1'); }
        break;
      }
    }
  }
  function slides(host) {
    var key = R.k === 'case' ? String(route().s).toLowerCase() : '', make = SLIDES[key];
    var main = make && host.querySelector('main.case, main.cl'), wrap = main && main.querySelector('.cs-wrap');
    if (!wrap || main.classList.contains('vf-sl-on')) return;
    var spec = make(main);
    /* a slide given as { from } takes the study's own run of sections from that node up to the next slide or the tail
       (source note, glossary, questions): the order is the page's own, only grouped and numbered */
    if (spec.some(function (sl) { return 'from' in sl; })) {
      var kids = [].slice.call(wrap.children), stop = function (e) { return e.matches('p.cs-source, section.gloss, section.vf-faq'); }, last = -1;
      spec.forEach(function (sl, i) {
        if (!('from' in sl)) return;
        var a = sl.from ? kids.indexOf(sl.from) : -1; if (a <= last) { sl.take = [null]; return; } last = a;
        var b = a + 1; while (b < kids.length && !stop(kids[b]) && !spec.some(function (o) { return o.from === kids[b]; })) b++;
        sl.take = kids.slice(a, b);
      });
    }
    var ok = spec.every(function (sl) { return (sl.at ? true : sl.take.every(function (n) { return n; })) && (!sl.cut || sl.cut.every(function (n) { return n; })); });
    if (!ok) return; /* the page is not the one this sequence was written for: leave it exactly as it is */
    if (!document.getElementById('vf-sl-css')) {
      var st = document.createElement('style'); st.id = 'vf-sl-css';
      /* the transforms and the pill's fill are !important: the boards' .cs5 .ar > * {transform:none!important} and
         .cs5 button {background:none} otherwise left the pill off-centre and see-through on phones, and the side rail
         hanging from mid-screen (found 2026-12-15, when the write-up became the case study) */
      var PILL = 'R{left:50%;bottom:max(14px,env(safe-area-inset-bottom))}:is(main.case,main.cl)>R{transform:translateX(-50%)!important}' +
        'R>button{all:unset;cursor:pointer;display:inline-flex;gap:10px;align-items:center;padding:10px 16px;border:1px solid var(--border);border-radius:999px;background:var(--surface,#161617)!important;color:var(--ink);font-size:13px;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
        'R>button span{color:var(--ink-muted);font-variant-numeric:tabular-nums}' +
        'R ol{display:none;position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);min-width:240px;padding:10px 14px;border:1px solid var(--border);border-radius:12px;background:var(--surface,#161617);box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
        'R[data-open=true] ol{display:block}';
      st.textContent = ('M>nav.pnav{display:none}M .vf-cut{display:none!important}' +
        /* THE WRITE-UP AS A VERTICAL DECK (owner, 2026-12-15: "the full write ups are what i want, just with the new spacing
           rule to make it look like a vertical scrolling deck"). The deck's slideshow rule (b1774c8), applied to these
           slides: each is at least one screen tall with its content centred in it (an inner block, so the write-up's own
           margins still collapse), 12vh of air above and below, and a hairline where it begins; no snapping. Was 72 to
           128px of margin and no rule, so short slides ran into each other. */
        'M .vf-sl,M section.vf-faq[data-sl]{box-sizing:border-box;margin:0;padding:clamp(64px,12vh,160px) 0;border-top:1px solid var(--border)}' +
        'M .vf-sl{min-height:100svh;display:flex;flex-direction:column;justify-content:center}M .vf-sl__in{min-width:0}' +
        /* EYEBROW, TITLE, LEAD, AS ON THE DECK (same day). Each slide opens the way a deck slide does: its number and name as
           the deck's 12px label (number in the accent), one serif title, and the slide's own lead sentence under it. This
           reverses NO EYEBROWS (owner, 2026-12-11, "no tiny text above titles"), which set the name as a 20px sans title:
           the deck the owner points to carries the label, and phones have shown it since 35346f6. The titles are the
           write-up's own headings, put first; three slides that had none take their deck headline (see SLIDES). */
        'M .vf-sl__in>.vf-sl-k{display:flex;gap:10px;align-items:baseline;margin:0 0 12px;font:500 12px/1.3 Geist,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#A9A49C}' +
        'M .vf-sl__in>.vf-sl-k b{color:#F7C9A0;font-weight:500}' +
        '#vf M .vf-sl .vf-sl-t.vf-sl-t{display:block;margin:0 0 clamp(24px,3vw,40px)!important;padding:0!important;border:0!important;background:none!important;max-width:22em;font-family:var(--vf-sl-face,var(--font-display))!important;font-weight:400!important;font-size:clamp(26px,2.2vw + 8px,42px)!important;line-height:1.15!important;letter-spacing:-.005em!important;color:var(--ink)!important;text-wrap:balance}' +
        '#vf M .vf-sl .vf-sl-t.vf-sl-t--s{margin-bottom:16px!important}' +
        '#vf M .vf-sl .vf-sl-sub.vf-sl-sub{display:block;margin:0 0 clamp(24px,3vw,40px)!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;max-width:44rem;font-size:clamp(17px,.4vw + 15px,20px)!important;line-height:1.55!important;color:var(--ink)!important;opacity:.86}' +
        /* the write-up sets its lead sentences with an id rule (#vf .cs-beat), so these carry the id too */
        '#vf M .vf-sl .vf-sl-top{margin-top:0!important;padding-top:0!important;border-top:0!important}#vf M .vf-sl .vf-sl-gone{margin-top:0!important;margin-bottom:0!important}' +
        '#vf M .vf-sl .vf-sl-hd{padding-bottom:0!important;margin-bottom:0!important;border-bottom:0!important}#vf M .vf-sl .vf-sl-after{margin-top:0!important;padding-top:0!important}#vf M .vf-sl .vf-sl-in1{margin-top:0!important}' +
        /* a scroll stage (OptiFlow's pipeline) is laid flat after the titles go in, so its first figure is named here */
        '#vf M .vf-sl .vf-sl-after .vf-st__f>:first-child{margin-top:0!important}' +
        /* the constraint slide is named for its kicker ("Patient rights & protections"), so the kicker is not said twice */
        'M .vf-sl .prp__k{display:none}' +
        'M .vf-sl .pt__n{display:none}' +
        'M .vf-sl__in>section.pt,M .vf-sl__in>section.prp{margin-top:0}' +
        'M .vf-sl__in>.pt__h{margin-bottom:28px;padding-bottom:0}M .vf-sl__in>.pt__h+figure.ofw{margin-top:0}' +
        '@media (min-width:768px){M .vf-sl__in>.vf-bim-how .bim__howbody{max-width:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 40px}M .vf-sl__in>.vf-bim-how .bim__howbody p{margin:0}}' +
        'M .vf-sl__in>.vf-bim-how{margin:40px 0}' +
        'M .vf-sl-lead{font-size:clamp(22px,2.2vw,30px)!important;line-height:1.3!important;color:var(--ink)!important;max-width:30ch;margin:0 0 24px!important}' +
        '.vf-rail{position:fixed;z-index:20;font-family:var(--font-sans)}' +
        '.vf-rail ol{list-style:none;margin:0;padding:0}' +
        '.vf-rail a{all:unset;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:6px 0 6px 12px;border-left:1px solid var(--border);font-size:13px;color:var(--ink-muted);transition:color .2s,border-color .2s}' +
        '.vf-rail a b{font-weight:500;font-size:11px;letter-spacing:.06em;font-variant-numeric:tabular-nums}' +
        '.vf-rail a:hover{color:var(--ink-secondary)}' +
        '.vf-rail a[aria-current=true]{color:var(--ink);border-left-color:var(--ink)}' +
        '.vf-rail a:focus-visible,.vf-rail button:focus-visible{outline:2px solid var(--focus);outline-offset:3px;border-radius:2px}' +
        '.vf-rail>button{display:none}' +
        '@media (min-width:1640px){.vf-rail:not(.vf-rail--pill){left:max(20px,calc(50vw - 600px - 210px));top:50%;width:180px}:is(main.case,main.cl)>.vf-rail:not(.vf-rail--pill){transform:translateY(-50%)!important}}' +
        /* between 1200 and 1640 the gutter holds the numbers only; each keeps its name for assistive tech and on hover */
        '@media (min-width:1200px) and (max-width:1639px){.vf-rail:not(.vf-rail--pill){left:16px;top:50%}:is(main.case,main.cl)>.vf-rail:not(.vf-rail--pill){transform:translateY(-50%)!important}.vf-rail:not(.vf-rail--pill) a{padding-left:10px}.vf-rail:not(.vf-rail--pill) a span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}' +
        /* studies laid out edge to edge (SBL, Craigslist) have no gutter: there the rail is always the button */
        ('@media (max-width:1199px){' + PILL.replace(/R/g, '.vf-rail') + '}' + PILL.replace(/R/g, '.vf-rail.vf-rail--pill')) +
        '@media (prefers-reduced-motion: reduce){.vf-rail a{transition:none}}').replace(/M /g, ':is(main.case,main.cl).vf-sl-on ').replace(/M>/g, ':is(main.case,main.cl).vf-sl-on>');
      document.head.appendChild(st);
    }
    var rmq = null; try { rmq = matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) {}
    var tail = main.querySelector('.cs-wrap > p.cs-source') || main.querySelector('.cs-wrap > section.gloss') || main.querySelector('.cs-wrap > section.vf-faq');
    var nodes = [];
    spec.forEach(function (sl, i) {
      var n = (i < 9 ? '0' : '') + (i + 1), el;
      if (sl.at) { el = sl.at; }
      else {
        el = document.createElement('div'); el.className = 'vf-sl'; var inr = document.createElement('div'); inr.className = 'vf-sl__in'; el.appendChild(inr);
        var k = document.createElement('p'); k.className = 'vf-sl-k'; k.innerHTML = '<b></b><span></span>'; k.firstChild.textContent = n; k.lastChild.textContent = sl.k;
        inr.appendChild(k);
        sl.take.forEach(function (t) { inr.appendChild(t); });
        /* the label stands where the first section's own top margin was (the boards set it with an id, so inline) */
        for (var f = 0; f < sl.take.length; f++) { var tk = sl.take[f]; if (!tk || tk.hidden) continue; tk.style.setProperty('margin-top', '0px', 'important'); if (!tk.classList.contains('vf-cut-at')) break; }
        if (sl.lead) { sl.lead.classList.add('vf-sl-lead'); sl.lead.setAttribute('role', 'heading'); sl.lead.setAttribute('aria-level', '2'); }
        wrap.insertBefore(el, tail);
      }
      el.setAttribute('data-sl', n); nodes.push(el);
    });
    spec.forEach(function (sl) { (sl.cut || []).forEach(function (n) { n.hidden = true; n.classList.add('vf-cut'); }); });
    main.classList.add('vf-sl-on');
    /* the titles, and the decisions' heading, are set in the face of the study's own title, read off the page */
    var h1 = main.querySelector('h1'); if (h1) main.style.setProperty('--vf-sl-face', getComputedStyle(h1).fontFamily);
    /* titles go in once the slides are laid out, so what is hidden in them can be told from what is shown */
    spec.forEach(function (sl, i) { var tt = (TITLES[key] || [])[i], el = nodes[i]; if (tt && el.classList.contains('vf-sl')) slideTitle(el.firstChild, el.querySelector('.vf-sl-k'), tt); });
    /* the rail */
    var rail = document.createElement('nav'); rail.className = 'vf-rail' + (main.classList.contains('cl') ? ' vf-rail--pill' : ''); rail.setAttribute('aria-label', 'Sections of this case study');
    var btn = document.createElement('button'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><b></b>'; rail.appendChild(btn);
    var ol = document.createElement('ol'); ol.id = 'vf-rail-l'; btn.setAttribute('aria-controls', 'vf-rail-l');
    var links = spec.map(function (sl, i) {
      var li = document.createElement('li'), a = document.createElement('a'); a.href = '#'; a.setAttribute('role', 'link');
      a.innerHTML = '<b></b><span></span>'; a.firstChild.textContent = (i < 9 ? '0' : '') + (i + 1); a.lastChild.textContent = sl.k; a.title = sl.k;
      a.addEventListener('click', function (e) {
        e.preventDefault(); rail.setAttribute('data-open', 'false'); btn.setAttribute('aria-expanded', 'false');
        var t = nodes[i]; scrollTo({ top: t.getBoundingClientRect().top + pageYOffset - 24, behavior: rmq && rmq.matches ? 'auto' : 'smooth' });
        var f = t.querySelector('h2,[role=heading],h3') || t; if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
        try { f.focus({ preventScroll: true }); } catch (x) {}
      });
      li.appendChild(a); ol.appendChild(li); return a;
    });
    rail.appendChild(ol); main.appendChild(rail);
    btn.addEventListener('click', function () { var o = rail.getAttribute('data-open') !== 'true'; rail.setAttribute('data-open', String(o)); btn.setAttribute('aria-expanded', String(o)); });
    rail.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rail.getAttribute('data-open') === 'true') { rail.setAttribute('data-open', 'false'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
    var cur = -1, q = 0;
    function tick() {
      q = 0; if (!main.isConnected) { removeEventListener('scroll', sch); removeEventListener('resize', sch); rail.remove(); return; }
      var line = innerHeight * 0.35, at = 0;
      for (var i = 0; i < nodes.length; i++) if (nodes[i].getBoundingClientRect().top <= line) at = i;
      /* the header block above the overview is part of it */
      if (at === cur) return; cur = at;
      links.forEach(function (a, k) { a.setAttribute('aria-current', k === at ? 'true' : 'false'); });
      btn.firstChild.textContent = links[at].firstChild.textContent + ' / ' + (links.length < 10 ? '0' : '') + links.length;
      btn.lastChild.textContent = spec[at].k;
    }
    function sch() { if (!q) q = requestAnimationFrame(tick); }
    addEventListener('scroll', sch, { passive: true }); addEventListener('resize', sch); tick();
  }

  /* SCROLL-DRIVEN STAGES (owner's scroll-driven case study brief, Phase 3, 2026-12-09; OptiFlow first). Vertical
     navigation only inside a case study: no click-through deck. A run of real items on the page (the roles deck's
     cards, the three pushback tickets) becomes one stage. Where the stage fits the screen, it pins while the page
     scrolls past and each stretch of scroll brings the next item; a numbered step row above it shows where you are and
     jumps there, and a Skip button leaves the stage. Scrolling up reverses; nothing is queued, the step is a function
     of the scroll position. Everywhere else - phones, reduced motion, a stage taller than the screen - the same items
     simply stack at their natural height. Items stay in DOM order and stay readable by assistive tech when not
     current; focus landing in one scrolls the page to it. The deck keeps its own behaviour: its cards are switched
     through its own Previous / Next, which are no longer shown. No copy is added or changed. Spec: Figma 1114:2. */
  /* FIXED-STAGE CASE STUDIES (owner's "Fixed-Layout Scroll-Driven Case Studies" correction and "Understand the Case
     Study Before Designing It", 2026-12-10; OptiFlow excluded). The whole primary narrative is one stage pinned to the
     screen: a progress column, and in the body an eyebrow, a headline, a subtitle, supporting context and one visual,
     each in a region that never moves. Scrolling only decides which state fills those regions; the content crossfades
     in place, the area of a screenshot a state is about is outlined (never dimmed, never cropped), and scrolling up
     plays it back. Each state was written from the project's own evidence (page, FAQ, prototypes, demo) per project in
     DECKS below; nothing in it is invented, and every visual is the project's own artifact. Native scrolling throughout:
     no wheel or touch handling, no snapping. Every state is a real slide in reading order, so assistive tech reads all
     of them; focus landing in one scrolls to it. "Read as a page" lays the same states out still, one after another,
     and the full write-up the page used to be stays one control away. After the last state the stage lets go and the
     twelve questions follow in normal flow. Storyboards: Figma, page "Fixed-stage case studies".
     SECTIONS (storytelling pass, 2026-12-10, docs/case-study-storytelling-audit.md): every study uses the same seven
     section names, in the Double Diamond's order: Overview, Discover, Define, Develop, Deliver, Outcome, Reflection.
     They replaced fourteen study-specific names (The problem, Findings, Handoff…) that made two studies impossible to
     compare on the progress column. A study shows only the sections it has evidence for, and a problem is always stated
     before the decision that answers it, a deliverable before the result that measured it. */
  /* FOUR-LINE SUMMARY BEFORE THE STORY (owner, 2026-12-15, for recruiters who give the site under 30 seconds): each
     study's first screen answers the problem, my role and team, what shipped (or, where nothing shipped, what I
     delivered) and the result, with the owner's numbers kept exactly as written and every qualifier the study already
     states. PNC's (owner, 2026-12-21, replacing the pilot's submissions +55% / completion time -30% and "sole UX
     designer for about three months"): a three-month contract picking up earlier testing and first concepts; the first
     MVP, tested with 30 bankers, halved application time; about 67% less by the end of the contract, against a 70% goal. Replaced the same day's Role / Team / Time / Result list. */
  var DECKS = {};
  /* DECISIONS AND TRADE-OFFS, UP FRONT (owner, 2026-12-15, for recruiters who give the site under 30 seconds: "show
     decisions and trade-offs (edge cases, error states, validation rules, what I cut and why), plus one before/after").
     Under each study's four-line summary, a short list names the calls the study already makes, each one line drawn
     from its own state and a button to that state; the last is its before/after. Nothing here is new: [label, line,
     the start of the headline it jumps to, and the start of the text in the write-up that tells it, which See it finds
     now the write-up is the case study]. */
  var DEC = {
    sbl: [['Validation', 'Next, Submit and Start Request stay disabled until a step is complete, with the reason and a fix beside the button.', 'When a banker can’t continue', 'Bankers now see every open item'],
      ['Edge case', 'When underwriting sets a condition, the request is marked Action Required, with the condition and Respond to condition.', 'When underwriting needs more', 'Underwriting outcomes.'],
      ['What I kept, and why', 'Every screen, section and label stayed where bankers expected it, so no one had to relearn the console.', 'I kept every screen', 'I tidied up the console without changing'],
      ['Before / after', 'The same Evaluation sections, before and after the redesign.', 'Bankers were piecing', 'Side by side, every screen bankers knew']],
    craigslist: [['Error-prone taps', '“Categories” and “my searches” sat side by side and taps hit the wrong one, so saved searches got their own entry.', 'Home: I put', 'Home: search takes the lead'],
      ['Filters', 'Every active filter, price included, sits in one row with an × to remove it.', 'Results: every active', 'Results: every filter in one row'],
      ['What I cut', 'Saved-search alerts stayed an untested concept, outside the tested flows.', 'I explored helping', 'Exploratory concept.'],
      ['Before / after', 'Five screens of the current app above the same five steps in my redesign.', 'I redesigned how people shop', 'Five screens take a buyer']],
    carry: [['What I cut, and why', 'Answers written by the app: a patient can’t check a summary against the room, so every answer quotes their own recording.', 'I ruled out answers', 'A patient cannot check a generated summary'],
      ['Error states', 'If a recording fails to upload, fails to transcribe or answers nothing, the patient sees what happened, what was kept and what to do.', 'When something goes wrong', 'Upload, transcription and matching can all fail'],
      ['Consent', 'Saying no to uploading a recording is a real option, explained before the file picker opens.', 'Patients decide whether', 'Patients choose what to upload.'],
      ['Before / after', 'In the first version, patients’ questions looked like the app’s suggestions; now suggestions are opt-in, with an undo.', 'A long question is never', 'The patient’s own questions looked just like']],
    specimen: [['Constraint', 'The box was already in production, so the sheet stayed put and I changed its order.', 'I reordered the sheet', 'Both changes had to fit a box'],
      ['Error prevention', 'The reasons a lab refuses a sample became six named symbols, read before the decision they prevent.', 'I turned the rejection', 'Criteria at the foot of the page'],
      ['Validation', 'Every test needs the same tissue block, so the slide count is the one value that differs.', 'I made the slide count', 'The slide count was the only value'],
      ['Before / after', 'The original instruction sheet on the left, mine on the right.', 'I reordered the sheet', 'I reordered the sheet so the reasons']],
    audit: [['Error states', 'Every failed submission now says what went wrong, why, and how to fix it.', 'A failed submission', 'Errors were visible but did not say'],
      ['Accessibility', 'No status relies on colour alone, and every pairing is measured against WCAG AA.', 'No status relies', 'No status may arrive as colour alone'],
      ['Privacy', 'Rows show protected health information, so every status, detail and error was reviewed for privacy.', 'What a row shows', 'I designed provider workflows around what'],
      ['Before / after', 'One failed submission, worked through the old portal and then the new one.', 'One failed submission', 'The portal, rebuilt with sample patients']]
  };
  function deck(host) {
    var key = R.k === 'case' ? String(route().s).toLowerCase() : '', spec = DECKS[key], MK = spec && spec.mode ? 'vf-dk-mode:' + key : 'vf-dk-mode';
    var main = spec && host.querySelector('main.case, main.cl'); if (!main || main.querySelector('.vf-dk')) return;
    var wrap = main.querySelector('.cs-wrap'), faq = main.querySelector('section.vf-faq'); if (!wrap || !faq) return;
    var S = spec.states, n = S.length, rmq = null; try { rmq = matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) {}
    var EASE = 'cubic-bezier(.2,.7,.2,1)';
    if (!document.getElementById('vf-dk-css')) {
      var st = document.createElement('style'); st.id = 'vf-dk-css';
      st.textContent = [
        /* phones get the same stage (owner's mobile brief, 2026-12-10, which replaced the same day's "leave mobile as it
           was"): the layout adapts, the artifacts never do. Each sits whole in a fixed window at its own aspect ratio,
           scaled down, never cropped, reflowed or panned sideways. */
        'main.vf-dk-on>:not(.vf-dk):not(.cs-wrap){display:none!important}',
        'main.vf-dk-on>.cs-wrap>:not(section.vf-faq){display:none!important}',
        'main.vf-dk-on>.cs-wrap{padding-top:clamp(48px,8vh,96px)}',
        'main.vf-dk-off>.vf-dk{display:none}',
        'main>.vf-dk{grid-column:1/-1!important;max-width:none!important;margin-left:0!important;margin-right:0!important}.vf-dk{grid-column:1/-1;position:relative;width:100%;min-width:0;font-family:var(--dk-sans);color:var(--dk-ink)}',
        '.vf-dk__back{display:none}main .vf-dk-return{display:none!important}',
        '.vf-dk-return{display:none;all:unset;cursor:pointer;margin:0 0 32px;padding:10px 16px;border:1px solid var(--dk-rule);border-radius:999px;font:14px var(--dk-sans);color:var(--dk-ink)}',
        '.vf-dk__track{position:relative}',
        '.vf-dk__stage{position:sticky;top:0;height:100vh;height:100dvh;box-sizing:border-box;overflow:hidden;display:grid;grid-template-columns:132px minmax(0,1fr);column-gap:clamp(24px,3vw,48px);padding:max(28px,env(safe-area-inset-top)) clamp(16px,2.6vw,44px) max(24px,env(safe-area-inset-bottom))}',
        /* progress */
        '.vf-dk__prog{grid-column:1;align-self:center;display:flex;flex-direction:column;gap:18px;min-width:0}',
        '.vf-dk__n{margin:0;font:500 12px/1 var(--dk-sans);letter-spacing:0;font-variant-numeric:tabular-nums;color:var(--dk-muted)}.vf-dk__n b{color:var(--dk-ink);font-weight:500}',
        '.vf-dk__rail{position:relative;padding-left:14px}',
        '.vf-dk__bar{position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--dk-rule);border-radius:2px}.vf-dk__bar i{position:absolute;left:0;top:0;width:100%;height:0;background:var(--dk-ink);border-radius:2px;transition:height .25s}',
        '.vf-dk__secs{list-style:none;margin:0;padding:0;display:grid;gap:10px}',
        '.vf-dk__secs a{all:unset;cursor:pointer;display:block;font:13px/1.3 var(--dk-sans)!important;color:var(--dk-muted);transition:color .2s}.vf-dk__secs a:hover{color:var(--dk-ink)}.vf-dk__secs a[aria-current=true]{color:var(--dk-ink)}',
        '.vf-dk__ticks{display:flex;gap:3px;margin-top:5px}.vf-dk__ticks i{width:6px;height:2px;background:var(--dk-rule)}.vf-dk__ticks i.on{background:var(--dk-ink)}',
        '.vf-dk__tools{display:grid;gap:8px;justify-items:start}',
        '.vf-dk__tools>*{all:unset;cursor:pointer;font:12px/1.3 var(--dk-sans)!important;color:var(--dk-muted);border-bottom:1px solid var(--dk-rule);padding-bottom:1px}.vf-dk__tools>*:hover{color:var(--dk-ink)}',
        '.vf-dk a:focus-visible,.vf-dk button:focus-visible,.vf-dk-return:focus-visible{outline:2px solid var(--dk-ink);outline-offset:3px;border-radius:2px}',
        /* the slides: every one the same grid in the same place */
        '.vf-dk__body{grid-column:2;position:relative;min-width:0}',
        '.vf-dk__s{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);grid-template-rows:auto var(--dk-hh) minmax(0,1fr);grid-template-areas:"k k" "h t" "v v";column-gap:clamp(24px,3vw,56px);row-gap:14px;pointer-events:none}',
        /* NO EYEBROWS (owner, 2026-12-11, "no tiny text above titles"): every state opened with a 12px tracked uppercase
           kicker, its number and section ("01  OVERVIEW"). The progress column already names the section and marks the
           place (numbers, the current one in ink), and a phone's bar shows the place; the kicker only repeated them, so it
           is kept for screen readers and no longer drawn. Its grid row collapses to nothing. The counter is untracked. */
        '.vf-dk__k{grid-area:k;position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0}',
        '.vf-dk__h{grid-area:h;margin:0;height:var(--dk-hh);overflow:hidden;font-family:var(--dk-display);font-weight:400;font-size:clamp(26px,2.5vw,44px);line-height:1.12;letter-spacing:-.005em;color:var(--dk-ink);text-wrap:balance}',
        '.vf-dk__t{grid-area:t;height:var(--dk-hh);display:flex;flex-direction:column;gap:12px;min-width:0;overflow:hidden}',
        '.vf-dk__sub{margin:0;font:16px/1.5 var(--dk-sans);color:var(--dk-ink);opacity:.86}',
        '.vf-dk__c{margin:0;font:13px/1.5 var(--dk-sans);color:var(--dk-muted);min-height:0;overflow:hidden}.vf-dk__c p{margin:0 0 6px}.vf-dk__c a{color:inherit;text-decoration:underline;text-underline-offset:2px}',
        '.vf-dk__c dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px}.vf-dk__c dt{color:var(--dk-ink)}.vf-dk__c dd{margin:0}',
        /* one stage, five pages (polish pass, 2026-12-10): each page's own li, p and colour rules reached into the stage,
           so the progress column, the lists, the display line and the context paragraphs were spaced and set differently
           per study (Audit's lists fell back to the page's own face). Doubled class to outrank the pages' .cs5 .ar li. These hold the stage's spec on every page. */
        '.vf-dk.vf-dk .vf-dk__secs li{margin:0;padding:0}.vf-dk.vf-dk .vf-dk__list li{margin:0;font:inherit;color:inherit}.vf-dk.vf-dk .vf-dk__big{margin:0}.vf-dk.vf-dk .vf-dk__c p{margin:0 0 6px}.vf-dk.vf-dk .vf-dk__c p:last-child{margin-bottom:0}',
        '.vf-dk__more{all:unset;cursor:pointer;align-self:start;font:12px/1.3 var(--dk-sans)!important;color:var(--dk-ink);border-bottom:1px solid var(--dk-rule);display:none}.vf-dk__s.is-over .vf-dk__more{display:inline-block}',
        '.vf-dk__v{grid-area:v;position:relative;overflow:hidden;min-height:0}',
        '.vf-dk__f{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .6s ' + EASE + '}',
        '.vf-dk__f>img{display:block;width:100%;height:auto;border-radius:6px;box-shadow:0 0 0 1px var(--dk-rule)}',
        '.vf-dk__v--full{position:fixed!important;inset:0;z-index:2147483000;background:var(--dk-bg);opacity:1!important;pointer-events:auto!important}.vf-dk__v--full>.vf-dk__x{position:fixed!important}.vf-dk__x{all:unset;cursor:pointer;position:absolute;top:12px;right:12px;padding:8px 14px;border:1px solid var(--dk-rule);border-radius:999px;font:13px var(--dk-sans);color:var(--dk-ink);background:var(--dk-bg)}' +
        '.vf-dk__hl{position:absolute;border:3px solid var(--dk-ink);border-radius:10px;opacity:0;transition:opacity .35s;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.35)}.vf-dk__hl.on{opacity:1}',
        '.vf-dk__k,.vf-dk__h,.vf-dk__t{opacity:0;transition:opacity .4s ' + EASE + '}',
        '.vf-dk__s.is-on .vf-dk__k,.vf-dk__s.is-on .vf-dk__h,.vf-dk__s.is-on .vf-dk__t{opacity:1;pointer-events:auto}',
        '.vf-dk__v{opacity:0;transition:opacity .45s ' + EASE + '}.vf-dk__s.is-vis .vf-dk__v{opacity:1;pointer-events:auto}',
        '.vf-dk__f .vf-sl-k,.vf-dk__f .wfx__head{display:none!important}' + '.vf-dk__row{display:flex;gap:28px;align-items:flex-start}.vf-dk__row--col{flex-direction:column}.vf-dk__row img{display:block;flex:none}' +
        '.vf-dk__list{list-style:none;margin:0;padding:8px 0;display:grid;gap:20px;color:var(--dk-ink);font:21px/1.45 var(--dk-sans)}.vf-dk__list li{display:grid;grid-template-columns:44px 1fr;padding-top:18px;border-top:1px solid var(--dk-rule)}.vf-dk__list b{font-weight:500;color:var(--dk-muted);font-variant-numeric:tabular-nums}' +
        '.vf-dk__big{font-family:var(--dk-display);font-size:64px;line-height:1.08;color:var(--dk-ink);max-width:16ch}' +
        '.vf-dk__stat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px;padding:8px 0;color:var(--dk-ink)}.vf-dk__stat b{display:block;font-family:var(--dk-display);font-weight:400;font-size:112px;line-height:1}.vf-dk__stat span{display:block;margin-top:14px;font:17px/1.4 var(--dk-sans);color:var(--dk-muted)}',
        '.vf-dk__dlg{max-width:min(560px,90vw);border:1px solid var(--dk-rule);border-radius:12px;padding:24px;background:var(--dk-bg);color:var(--dk-ink);font:15px/1.55 var(--dk-sans)}.vf-dk__dlg::backdrop{background:rgba(0,0,0,.55)}.vf-dk__dlg h3{margin:0 0 12px;font-family:var(--dk-display);font-weight:400;font-size:24px}.vf-dk__dlg p{margin:0 0 10px}.vf-dk__dlg a{color:inherit}.vf-dk__dlg dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px}.vf-dk__dlg dd{margin:0}',
        '.vf-dk__dlg--img{max-width:none;width:calc(100vw - 16px);padding:12px}.vf-dk__dlg--img img{display:block;width:100%;height:auto;border-radius:4px}.vf-dk__dlg--img p{font-size:13px;margin:10px 0 0;opacity:.8}' +
        '.vf-dk__dlg button{all:unset;cursor:pointer;margin-top:12px;padding:8px 14px;border:1px solid var(--dk-rule);border-radius:999px;font-size:13px}',
        /* tablet and phone: one column, the same regions stacked; progress becomes a bar down the right edge */
        '@media (max-width:1023px){.vf-dk__stage{grid-template-columns:minmax(0,1fr) 10px;column-gap:12px}.vf-dk__body{grid-column:1;grid-row:1}',
        '.vf-dk__prog{grid-column:2;grid-row:1;align-self:stretch;gap:0;padding-top:76px}.vf-dk__k,.vf-dk__h{padding-right:52px}.vf-dk__n,.vf-dk__secs,.vf-dk__tools{display:none}.vf-dk__rail{flex:1;padding:0}.vf-dk__bar{width:3px}',
        '.vf-dk__s{grid-template-columns:minmax(0,1fr);grid-template-rows:auto var(--dk-hh) var(--dk-th) minmax(0,1fr) auto;grid-template-areas:"k" "h" "t" "v" "m";row-gap:10px}',
        '.vf-dk__t{height:var(--dk-th)}.vf-dk__c{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.vf-dk__s .vf-dk__more{display:none}',
        '.vf-dk__mob{grid-area:m;display:flex;gap:14px;align-items:center;justify-content:space-between;opacity:0;pointer-events:none}.vf-dk__s.is-on .vf-dk__mob{opacity:1;pointer-events:auto}',
        '.vf-dk__mob>*{all:unset;cursor:pointer;font:13px/1.3 var(--dk-sans)!important;color:var(--dk-ink);border-bottom:1px solid var(--dk-rule)}',
        ':is(.vf-dk__f,.vf-dk__dlg) table.st,:is(.vf-dk__f,.vf-dk__dlg) table.st :is(thead,tbody,tr,th,td){display:block;width:auto;min-width:0}:is(.vf-dk__f,.vf-dk__dlg) table.st tr{padding:10px 0;border-bottom:1px solid var(--dk-rule)}:is(.vf-dk__f,.vf-dk__dlg) table.st :is(th,td){padding:2px 0;border:0;white-space:normal;min-width:0;max-width:none;font-size:13px;line-height:1.4}:is(.vf-dk__f,.vf-dk__dlg) table.st td:first-child{color:var(--dk-muted)}:is(.vf-dk__f,.vf-dk__dlg) table.st thead{display:none}:is(.vf-dk__f,.vf-dk__dlg) table.st td:first-child::before{content:"Before: "}:is(.vf-dk__f,.vf-dk__dlg) table.st td+td::before{content:"After: "}' +
        '.vf-dk__list{font-size:16px;gap:12px}.vf-dk__list li{grid-template-columns:32px 1fr;padding-top:12px}.vf-dk__big{font-size:38px}' +
        '.vf-dk__h{font-size:clamp(22px,5.4vw,34px)}.vf-dk__sub{font-size:15px}.vf-dk__stat b{font-size:64px}}',
        '@media (min-width:1024px){.vf-dk__mob{display:none}}',
        /* READ AS A PAGE, NOW THE ONLY READING (owner, 2026-12-15: "case studies back to scrollable pages", aimed at a
           strong first impression in a 20 second skim). The same states, in the same order, read top to bottom like a
           document: no pinned stage, no crossfade. The first state is the page's h1 and its first screen holds the
           title, the one-line summary, role, team and time, and the top of the first visual. Every other headline
           states a finding, so the headlines alone tell the story. A new section opens with a rule and a wider gap,
           never a label above the title (owner, 2026-12-11, "no tiny text above titles"). From 1024 the progress column
           becomes a contents rail that stays beside the text and marks the section in view. Replaced 2026-12-10's
           stage as the default and its 60rem measure (about 120 characters a line at 16px). */
        '.vf-dk--flat .vf-dk__track{height:auto!important}.vf-dk--flat .vf-dk__stage{position:static;height:auto;overflow:visible;display:block;max-width:1600px;margin:0 auto;padding:clamp(16px,3vw,40px) clamp(20px,4vw,56px) 0}',
        '.vf-dk--flat .vf-dk__prog{display:none}.vf-dk--flat .vf-dk__body{position:static}.vf-dk--flat .vf-dk__flatbar{display:flex}',
        '.vf-dk__flatbar{display:none;flex-wrap:wrap;gap:12px 20px;max-width:1600px;box-sizing:border-box;margin:0 auto 8px;padding:0 clamp(20px,4vw,56px)}.vf-dk__flatbar>*{all:unset;cursor:pointer;font:14px/1.4 var(--dk-sans)!important;color:var(--dk-muted);border-bottom:1px solid var(--dk-rule)}.vf-dk__flatbar>*:hover{color:var(--dk-ink)}',
        /* ONE STATE, ONE SLIDE (owner, 2026-12-15: "enough spacing between sections so that when the user scrolls, its
           obvious that it is sectioned out and reads as if its a slideshow but instead of left to right, its just
           scrolling"). Every state is at least a screen tall with its content centred in it, and 12vh of air above and
           below, so two ideas never share a screen and the gap itself says "next slide". A new section adds a rule at
           the top of its slide. Replaced a 64-112px margin between states, which zoomed out read as one long column.
           No scroll snapping (reversed on TexCivic, 2026-12-11: "scroll is too sensitive"). */
        '.vf-dk--flat .vf-dk__s{position:static;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;min-height:100svh;margin:0;padding:clamp(64px,12vh,160px) 0;pointer-events:auto}',
        '.vf-dk--flat .vf-dk__s:first-child{min-height:0;padding-top:clamp(24px,6vh,72px)}.vf-dk--flat .vf-dk__s.vf-dk__s--sec{border-top:1px solid var(--dk-rule)}',
        '.vf-dk--flat .vf-dk__s>*{opacity:1!important}.vf-dk--flat .vf-dk__s>:not(.vf-dk__v){height:auto!important;max-width:44rem}',
        '.vf-dk.vf-dk--flat .vf-dk__h{margin:0 0 16px;max-width:22em;font-size:clamp(26px,2.2vw + 8px,42px);line-height:1.15}',
        '.vf-dk.vf-dk--flat .vf-dk__s:first-child .vf-dk__h{font-size:clamp(30px,3vw + 14px,64px);line-height:1.06;max-width:18em;margin-bottom:20px}',
        '.vf-dk--flat .vf-dk__sub{font-size:clamp(17px,.4vw + 15px,20px);line-height:1.55;opacity:1}.vf-dk--flat .vf-dk__s:first-child .vf-dk__sub{font-size:clamp(18px,.6vw + 15px,23px);line-height:1.5}',
        '.vf-dk--flat .vf-dk__t{margin-bottom:clamp(24px,3vw,40px);gap:16px}.vf-dk--flat .vf-dk__c{position:static;width:auto;height:auto;clip:auto;font-size:15px;line-height:1.6}',
        /* SUMMARY AND DECISIONS, EDITORIAL (owner, 2026-12-15, later the same day: the boxed cards looked like "ai slop").
           No boxes, tints or rounded corners: the four summary facts sit two across, each under a hairline with its label
           above it (Result's label in the accent); 40px between rows, 48 between columns. The decisions are not part of
           the first slide any more: on the page they move below the first visual (CSS order, the DOM is unchanged) and
           open their own slide, a serif headline over a numbered list of rows, title, line and See it. Replaced the cards
           (12px apart, 22 padding) from earlier the same day, which replaced label-and-line rows 10px apart. */
        '.vf-dk--flat .vf-dk__s:first-child>.vf-dk__t{max-width:60rem}.vf-dk--flat .vf-dk__s:first-child .vf-dk__sub{max-width:44rem}' +
        '.vf-dk.vf-dk--flat .vf-dk__c dl.vf-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 48px;margin:24px 0 0}.vf-dk.vf-dk--flat .vf-dk__c dl.vf-sum+p{margin:32px 0 0}' +
        '.vf-dk .vf-sum__c{margin:0!important;padding:16px 0 0;border-top:1px solid var(--dk-rule);display:flex;flex-direction:column;gap:8px}' +
        '.vf-dk.vf-dk--flat .vf-sum__c dt{font:500 12px/1.3 Geist,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#A9A49C}' +
        '.vf-dk.vf-dk--flat .vf-sum__c dd{margin:0;font-size:16px;line-height:1.55;color:var(--dk-ink)}.vf-dk.vf-dk--flat .vf-sum__c--res dt{color:#F7C9A0}' +
        '.vf-dk__dec{margin:40px 0 0;padding:0;border:0}.vf-dk__dech.vf-dk__dech{margin:0 0 24px;font:400 clamp(26px,2.2vw + 8px,42px)/1.15 var(--dk-display);letter-spacing:-.005em;color:var(--dk-ink)}' +
        '.vf-dk .vf-dk__dec ul{list-style:none;margin:0;padding:0!important;counter-reset:dec;border-bottom:1px solid var(--dk-rule)}' +
        '.vf-dk.vf-dk .vf-dk__dec li{counter-increment:dec;margin:0;padding:22px 0;border-top:1px solid var(--dk-rule);display:grid;grid-template-columns:3rem minmax(0,14rem) minmax(0,1fr) auto;gap:6px 32px;align-items:baseline;font-size:16px;line-height:1.55}' +
        '.vf-dk .vf-dk__dec li::before{content:counter(dec,decimal-leading-zero);font:500 13px/1.3 Geist,system-ui,sans-serif;color:#F7C9A0}' +
        '.vf-dk__dec b{font-weight:500;font-size:17px;color:#F2EDE7}.vf-dk__dec li span{color:#D9D5CF}' +
        '.vf-dk__go{font:inherit;font-size:14px;color:#F2EDE7;background:none;border:0;padding:0;min-height:24px;white-space:nowrap;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.vf-dk__go:focus-visible{outline:2px solid #F7C9A0;outline-offset:2px}.vf-dk__go::after{content:" \\2192" / ""}' +
        /* on the page the first slide's text opens up (display:contents) so the decisions can follow the first visual */
        '.vf-dk--flat .vf-dk__s:first-child>.vf-dk__t,.vf-dk--flat .vf-dk__s:first-child .vf-dk__c{display:contents}.vf-dk--flat .vf-dk__s:first-child .vf-dk__c>*{max-width:60rem}' +
        '.vf-dk--flat .vf-dk__s:first-child .vf-dk__sub{margin-bottom:8px}.vf-dk--flat .vf-dk__s:first-child>.vf-dk__v{margin-top:clamp(32px,4vw,56px)}' +
        '.vf-dk.vf-dk--flat .vf-dk__dec{order:9;max-width:60rem;margin:clamp(128px,24vh,320px) 0 0;padding-top:clamp(64px,12vh,160px);border-top:1px solid var(--dk-rule)}' +
        /* in the write-up (THE WRITE-UP IS THE CASE STUDY): the same rows, out of the deck. The deck's variables are mapped
           to the write-up's, so the unscoped rules above still apply; the scoped ones are repeated here. The decisions are
           a slide of their own, as on the deck: a screen tall, centred, 12vh of air and a rule above. */
        '.vf-wtop{--dk-display:var(--vf-sl-face,var(--font-display));--dk-ink:var(--ink);--dk-rule:var(--border)}' +
        '.vf-wtop--sum dl.vf-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 48px;max-width:60rem;margin:clamp(24px,3vw,40px) 0 0}' +
        '.vf-wtop .vf-sum__c{margin:0;padding:16px 0 0;border-top:1px solid var(--dk-rule);display:flex;flex-direction:column;gap:8px}' +
        '#vf .vf-wtop .vf-sum__c dt{margin:0!important;font:500 12px/1.3 Geist,system-ui,sans-serif!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#A9A49C!important}' +
        '#vf .vf-wtop .vf-sum__c dd{margin:0!important;font:400 16px/1.55 Geist,system-ui,sans-serif!important;color:var(--dk-ink)!important}#vf .vf-wtop .vf-sum__c--res dt{color:#F7C9A0!important}' +
        '.vf-wtop--dec{box-sizing:border-box;min-height:100svh;display:flex;flex-direction:column;justify-content:center;margin:clamp(64px,12vh,160px) 0 0;padding:clamp(64px,12vh,160px) 0;border-top:1px solid var(--dk-rule)}' +
        '.vf-wtop .vf-dk__dec{margin:0;max-width:60rem}.vf-wtop .vf-dk__dec ul{list-style:none;margin:0;padding:0!important;counter-reset:dec;border-bottom:1px solid var(--dk-rule)}' +
        '.vf-wtop .vf-dk__dec li{counter-increment:dec;margin:0!important;padding:22px 0;border-top:1px solid var(--dk-rule);display:grid;grid-template-columns:3rem minmax(0,14rem) minmax(0,1fr) auto;gap:6px 32px;align-items:baseline;font-size:16px;line-height:1.55;list-style:none}' +
        '.vf-wtop .vf-dk__dec li::before{content:counter(dec,decimal-leading-zero);font:500 13px/1.3 Geist,system-ui,sans-serif;color:#F7C9A0}' +
        '@media (max-width:640px){.vf-wtop--sum dl.vf-sum{grid-template-columns:1fr;gap:24px}.vf-wtop .vf-dk__dec li{grid-template-columns:2.25rem minmax(0,1fr);gap:6px 12px}}' +
        '@media (max-width:640px){.vf-dk.vf-dk--flat .vf-dk__c dl.vf-sum{grid-template-columns:1fr;gap:24px}.vf-dk.vf-dk .vf-dk__dec li{grid-template-columns:2.25rem minmax(0,1fr);gap:6px 12px}.vf-dk__dec li>span,.vf-dk__dec li>.vf-dk__go{grid-column:2}.vf-dk__go{justify-self:start}}' +
        '.vf-dk.vf-dk--flat .vf-dk__c dl{gap:6px 20px}.vf-dk--flat .vf-dk__c dt{color:var(--dk-muted)}.vf-dk--flat .vf-dk__c dd{color:var(--dk-ink)}',
        '.vf-dk--flat .vf-dk__v{position:relative;opacity:1}.vf-dk--flat .vf-dk__more,.vf-dk--flat .vf-dk__mob{display:none}.vf-dk--flat .vf-dk__hl.mine{opacity:1}',
        /* the contents rail, from 1024: sticky beside the text, the section in view in ink */
        '@media (min-width:1024px){.vf-dk--flat .vf-dk__stage{display:grid;grid-template-columns:148px minmax(0,1fr);column-gap:clamp(32px,4vw,72px)}',
        '.vf-dk--flat .vf-dk__prog{display:flex;grid-column:1;align-self:start;position:sticky;top:32px;padding-top:6px}.vf-dk--flat .vf-dk__body{grid-column:2}',
        '.vf-dk--flat .vf-dk__n,.vf-dk--flat .vf-dk__ticks,.vf-dk--flat .vf-dk__tools>button:first-child{display:none}.vf-dk--flat .vf-dk__secs a{font-size:14px!important}',
        '.vf-dk--flat .vf-dk__flatbar{display:none}}',
        /* phones: an artifact scaled to the column can be opened at full size */
        '@media (max-width:767px){.vf-dk--flat .vf-dk__mob{display:flex;margin-top:12px}.vf-dk--flat .vf-dk__mob>:not(.vf-dk__fs){display:none}}',
        '@media (prefers-reduced-motion: reduce){.vf-dk *{transition:none!important}}'
      ].join('');
      document.head.appendChild(st);
    }
    /* colours and type are the study's own, read off its title and standfirst */
    var h1 = main.querySelector('h1'), lede = main.querySelector('.ar-standfirst, p.lede') || main.querySelector('p');
    var c1 = getComputedStyle(h1), c2 = getComputedStyle(lede), bg = 'rgb(10,10,11)';
    for (var pe = main; pe && pe !== document.documentElement; pe = pe.parentElement) { var b0 = getComputedStyle(pe).backgroundColor; if (b0 && b0 !== 'rgba(0, 0, 0, 0)' && b0 !== 'transparent') { bg = b0; break; } }
    if (bg === 'rgb(10,10,11)') { var bb = getComputedStyle(document.body).backgroundColor; if (bb && bb !== 'rgba(0, 0, 0, 0)') bg = bb; }
    function E(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    /* muted (polish pass, 2026-12-10): was the lede's colour, which on every page equals the headline's (and on Craigslist
       was brighter), so eyebrows, context and the idle progress links read as loud as the headline. Now the ink mixed 64%
       into the page's background: 6.8:1 on dark, above AA on light. */
    var dk = E('section', 'vf-dk'); dk.setAttribute('aria-label', 'Case study, presented in ' + n + ' slides');
    dk.style.cssText = '--dk-display:' + c1.fontFamily + ';--dk-sans:' + c2.fontFamily + ';--dk-ink:' + c1.color + ';--dk-muted:color-mix(in srgb,' + c1.color + ' 64%,' + bg + ');--dk-bg:' + bg +
      ';--dk-rule:color-mix(in srgb,' + c1.color + ' 22%,transparent)';
    var track = E('div', 'vf-dk__track'), stage = E('div', 'vf-dk__stage'), body = E('div', 'vf-dk__body');
    var flatbar = E('div', 'vf-dk__flatbar');
    /* progress: where you are, how far through, and the project's major sections, each a direct jump */
    var prog = E('nav', 'vf-dk__prog'); prog.setAttribute('aria-label', 'Case study progress');
    var cnt = E('p', 'vf-dk__n'); cnt.setAttribute('aria-live', 'polite');
    var rail = E('div', 'vf-dk__rail'), bar = E('div', 'vf-dk__bar'), fill = E('i'); bar.appendChild(fill); rail.appendChild(bar);
    var secs = E('ol', 'vf-dk__secs'), secNames = [], secFirst = {}, secLinks = {};
    S.forEach(function (s, i) { if (!(s.sec in secFirst)) { secFirst[s.sec] = i; secNames.push(s.sec); } });
    secNames.forEach(function (nm) {
      var li = E('li'), a = E('a', null, nm); a.href = '#'; a.setAttribute('role', 'link');
      var tk = E('span', 'vf-dk__ticks'); S.forEach(function (s, i) { if (s.sec === nm) { var t = E('i'); t.setAttribute('data-i', i); tk.appendChild(t); } });
      a.appendChild(tk); a.addEventListener('click', function (e) { e.preventDefault(); jump(secFirst[nm], true); });
      li.appendChild(a); secs.appendChild(li); secLinks[nm] = a;
    });
    rail.appendChild(secs);
    var tools = E('div', 'vf-dk__tools'), bFlat = E('button', null, 'Read as a page'), bSkip = E('a', null, 'Skip to questions'), bFull = E('button', null, 'Full write-up');
    bFlat.type = bFull.type = 'button'; bSkip.href = '#';
    tools.appendChild(bFlat); tools.appendChild(bSkip); tools.appendChild(bFull);
    prog.appendChild(cnt); prog.appendChild(rail); prog.appendChild(tools);
    /* the slides */
    var vo = [], arts = [], fits = [], moved = [];
    var dlg = E('dialog', 'vf-dk__dlg');
    var pre = S.map(function (s) { return s.v && s.v.node ? s.v.node(main) : null; });
    S.forEach(function (s, i) {
      vo[i] = s.same && i ? vo[i - 1] : i;
      var a = E('article', 'vf-dk__s'); a.setAttribute('role', 'group'); a.setAttribute('aria-roledescription', 'slide');
      a.setAttribute('aria-label', (i + 1) + ' of ' + n + ': ' + s.sec); if (i && S[i - 1].sec !== s.sec) a.classList.add('vf-dk__s--sec');
      var k = E('p', 'vf-dk__k'); k.appendChild(E('b', null, (i < 9 ? '0' : '') + (i + 1))); k.appendChild(document.createTextNode(s.sec));
      var h = E(i ? 'h2' : 'h1', 'vf-dk__h', s.h), t = E('div', 'vf-dk__t'), sub = E('p', 'vf-dk__sub', s.s); t.appendChild(sub);
      var c = null; if (s.c) { c = E('div', 'vf-dk__c'); c.innerHTML = s.c; t.appendChild(c); }
      var sm = c && c.querySelector('dl.vf-sum'); /* each label and line becomes one card (see SUMMARY AND DECISIONS AS CARDS) */
      if (sm) [].slice.call(sm.querySelectorAll('dt')).forEach(function (dt) { var cd = E('div', 'vf-sum__c'), dd = dt.nextElementSibling; sm.insertBefore(cd, dt); cd.appendChild(dt); if (dd && dd.tagName === 'DD') cd.appendChild(dd); if (/^Result/.test(dt.textContent)) cd.classList.add('vf-sum__c--res'); });
      if (!i && DEC[key]) { var dw = E('div', 'vf-dk__dec'); dw.appendChild(E('h2', 'vf-dk__dech', 'Decisions and trade-offs')); var ul = E('ul');
        DEC[key].forEach(function (d) { var to = -1; S.forEach(function (x, j) { if (to < 0 && x.h.indexOf(d[2]) === 0) to = j; });
          var li = E('li'), b = E('b', null, d[0]); li.appendChild(b); li.appendChild(E('span', null, d[1]));
          if (to > 0) { var go = E('button', 'vf-dk__go', 'See it'); go.type = 'button'; go.setAttribute('data-go', to); if (d[3]) go.setAttribute('data-find', d[3]); go.setAttribute('aria-label', 'See it: ' + d[0]); li.appendChild(go); }
          ul.appendChild(li); });
        dw.appendChild(ul); (c || t).appendChild(dw); }
      var more = E('button', 'vf-dk__more', 'More about this'); more.type = 'button'; t.appendChild(more);
      a.appendChild(k); a.appendChild(h); a.appendChild(t);
      var f = null;
      if (!s.same) {
        var v = E('div', 'vf-dk__v'); f = E('div', 'vf-dk__f');
        if (s.v.img) { var im = E('img'); im.src = s.v.img; im.alt = s.v.alt || ''; im.width = s.v.w; im.height = s.v.h; im.decoding = 'async'; f.appendChild(im); }
        else if (s.v.node) { var nd = pre[i]; if (nd && s.v.move) { var ph = document.createComment('vf-dk'); nd.parentNode.insertBefore(ph, nd); moved.push([nd, ph, f]); f.appendChild(nd); }
          else if (nd) { nd = nd.cloneNode(true); [].forEach.call([nd].concat([].slice.call(nd.querySelectorAll('[id]'))), function (x) { x.removeAttribute && x.removeAttribute('id'); }); f.appendChild(nd); } }
        else if (s.v.html) f.innerHTML = s.v.html;
        v.appendChild(f); a.appendChild(v);
      }
      fits[i] = f;
      var mob = E('div', 'vf-dk__mob'); a.appendChild(mob);
      /* on a phone every state has Details: the whole subtitle and context, whatever the stage had room for */
      if (true) { var md = E('button', null, 'Details'); md.type = 'button'; md.addEventListener('click', function () { open(i); }); mob.appendChild(md); }
      if (s.v) { var mi = E('button', 'vf-dk__fs', 'Full size'); mi.type = 'button'; mi.addEventListener('click', function () { if (s.v.img) inspect(s.v); else full(i, mi); }); mob.appendChild(mi); }
      var mf = E('button', null, 'Read as a page'); mf.type = 'button'; mf.addEventListener('click', function () { mode('flat'); }); mob.appendChild(mf);
      more.addEventListener('click', function () { open(i); });
      a.addEventListener('focusin', function () { if (!dk.classList.contains('vf-dk--flat') && cur !== i) jump(i, false); });
      body.appendChild(a); arts.push(a);
    });
    /* outlines live on the visual they mark, in its own pixels, so they scale with it */
    var hls = [];
    S.forEach(function (s, i) {
      (s.hl || []).forEach(function (r) {
        var f = fits[vo[i]]; if (!f) return;
        var o = E('span', 'vf-dk__hl'); o.setAttribute('data-for', i); o.style.left = (r[0] - 6) + 'px'; o.style.top = (r[1] - 6) + 'px'; o.style.width = (r[2] + 12) + 'px'; o.style.height = (r[3] + 12) + 'px';
        if (vo[i] === i) o.classList.add('mine'); f.appendChild(o); hls.push(o);
      });
    });
    /* optional inspection: the same artifact, unchanged, as large as the screen allows; pinch to look closer */
    function inspect(v) {
      dlg.innerHTML = ''; dlg.classList.add('vf-dk__dlg--img'); var im = E('img'); im.src = v.img; im.alt = v.alt || ''; im.width = v.w; im.height = v.h; dlg.appendChild(im);
      dlg.appendChild(E('p', null, v.alt || ''));
      var x = E('button', null, 'Close'); x.type = 'button'; x.addEventListener('click', function () { dlg.close(); }); dlg.appendChild(x);
      try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    }
    dlg.addEventListener('close', function () { dlg.classList.remove('vf-dk__dlg--img'); });
    function full(i, from) {
      var v = fits[i].parentNode, x = E('button', 'vf-dk__x', 'Close'); x.type = 'button'; v.classList.add('vf-dk__v--full'); v.appendChild(x); frame(i, i);
      function done() { v.classList.remove('vf-dk__v--full'); x.remove(); removeEventListener('keydown', esc); frame(i, i); try { from.focus(); } catch (e) {} }
      function esc(e) { if (e.key === 'Escape') done(); }
      x.addEventListener('click', done); addEventListener('keydown', esc); try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
      /* a phone's 1:1 view opens on the prototype's first control, not the empty corner of its frame */
      if (innerWidth < 768) setTimeout(function () { var f = fits[i], q0 = f && f.querySelector('button, a[href], input, select, textarea');
        if (q0) { var ph = q0; while (ph.parentNode && ph.parentNode !== f && ph.parentNode.getBoundingClientRect().width <= innerWidth * 1.15) ph = ph.parentNode; /* the phone, not the whole frame */
          var qr = ph.getBoundingClientRect(), fr = f.getBoundingClientRect(); v.scrollLeft = Math.max(0, qr.left - fr.left - (innerWidth - qr.width) / 2); v.scrollTop = Math.max(0, qr.top - fr.top - 64); } }, 60);
    }
    function open(i) {
      var s = S[i]; dlg.innerHTML = ''; dlg.appendChild(E('h3', null, s.h)); dlg.appendChild(E('p', null, s.s));
      if (s.c) { var d = E('div'); d.innerHTML = s.c; dlg.appendChild(d); }
      if (s.v && s.v.node && s.v.fluid && fits[i]) dlg.appendChild(fits[i].firstChild.cloneNode(true));
      var x = E('button', null, 'Close'); x.type = 'button'; x.addEventListener('click', function () { dlg.close(); }); dlg.appendChild(x);
      try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    }
    var fb1 = E('button', null, 'Full write-up'), fb2 = E('a', null, 'Skip to questions'); fb1.type = 'button'; fb2.href = '#';
    flatbar.appendChild(fb2); flatbar.appendChild(fb1);
    stage.appendChild(prog); stage.appendChild(body); track.appendChild(stage); dk.appendChild(flatbar); dk.appendChild(track); dk.appendChild(dlg);
    main.insertBefore(dk, main.firstChild);
    var ret = E('button', 'vf-dk-return', 'Back to the case study'); ret.type = 'button'; wrap.insertBefore(ret, wrap.firstChild);
    /* geometry */
    var step = 400, cur = -1, wide = true;
    function natural(f, s, boxW) {
      if (s.v.img) return [s.v.w, s.v.h];
      /* a fluid visual (a list, a table, figures in type) wraps to the window; a composition of artifacts keeps its own
         width and is scaled whole, like a screenshot */
      f.style.transform = 'none'; f.style.width = Math.round(s.v.fluid ? Math.min(boxW, s.v.w || boxW) : (s.v.w || boxW)) + 'px';
      return [Math.max(f.offsetWidth, f.scrollWidth), Math.max(f.offsetHeight, f.scrollHeight)];
    }
    function frame(i, at) {
      var f = fits[i]; if (!f) return; var s = S[i], box = f.parentNode, bw = box.clientWidth, flat = dk.classList.contains('vf-dk--flat');
      var nz = natural(f, s, bw), W = nz[0], H = nz[1]; f.style.width = W + 'px';
      var z = null;
      /* A PREVIEW, NOT A CONTROL (2026-12-15, WCAG 2.2 AA, axe target-size): on a phone a working prototype scaled to the
         column (Carry's question list, Audit's player) shrinks its buttons below 24px. There it is inert, a picture of
         itself; the Full size button beside it opens the same prototype at 1:1, panned, where its controls keep their size. */
      var fv = box.classList.contains('vf-dk__v--full');
      if (flat && fv && innerWidth < 768) { box.style.height = ''; box.style.overflow = 'auto'; f.style.transform = 'translateY(56px)'; f.inert = false; return; } /* Full size on a phone: 1:1, panned (full() opens it on its first control) */
      if (flat) { box.style.overflow = ''; var kf = Math.min(1, bw / W); box.style.height = Math.round(H * kf) + 'px'; f.style.transform = 'scale(' + kf + ')';
        f.inert = kf < 1 && innerWidth < 768 && !fv && !!f.querySelector('a[href], button, input, select, textarea, [tabindex]'); return; }
      box.style.height = ''; var bh = box.clientHeight, fl = box.classList.contains('vf-dk__v--full'); if (fl) bh -= 56; if (!bw || !bh) return;
      var r = z || [0, 0, W, H], k = Math.min(bw / r[2], bh / r[3], 1);
      var tx = bw / 2 - (r[0] + r[2] / 2) * k, ty = wide || fl ? bh / 2 - (r[1] + r[3] / 2) * k : 0; if (fl) ty += 56;
      if (z) { tx = Math.min(0, Math.max(bw - W * k, tx)); ty = Math.min(0, Math.max(bh - H * k, ty)); if (W * k < bw) tx = (bw - W * k) / 2; if (H * k < bh) ty = (bh - H * k) / 2; }
      f.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px) scale(' + k + ')';
      [].forEach.call(f.querySelectorAll('.vf-dk__hl'), function (o) { o.style.borderWidth = Math.max(2, Math.round(3 / k)) + 'px'; o.style.borderRadius = Math.round(10 / k) + 'px'; });
    }
    function fitText(a) {
      [].forEach.call(a.querySelectorAll('.vf-dk__h,.vf-dk__sub'), function (e) { e.style.fontSize = ''; });
      if (dk.classList.contains('vf-dk--flat')) return;
      var h = a.querySelector('.vf-dk__h'), t = a.querySelector('.vf-dk__t'), sub = a.querySelector('.vf-dk__sub'), c = a.querySelector('.vf-dk__c');
      var fs = parseFloat(getComputedStyle(h).fontSize); while (h.scrollHeight > h.clientHeight + 1 && fs > 18) { fs -= 1; h.style.fontSize = fs + 'px'; }
      var ss = parseFloat(getComputedStyle(sub).fontSize); while (sub.offsetHeight > t.clientHeight && ss > 13) { ss -= 0.5; sub.style.fontSize = ss + 'px'; }
      a.classList.toggle('is-over', !!c && wide && c.scrollHeight > c.clientHeight + 1);
    }
    function layout() {
      wide = innerWidth >= 1024; var vh = document.documentElement.clientHeight || innerHeight;
      dk.style.setProperty('--dk-hh', wide ? Math.round(Math.max(120, Math.min(210, vh * 0.2))) + 'px' : Math.round(Math.max(72, Math.min(130, vh * 0.12))) + 'px');
      dk.style.setProperty('--dk-th', Math.round(Math.max(96, Math.min(210, vh * 0.21))) + 'px');
      step = Math.max(320, Math.round(vh * 0.62));
      track.style.height = dk.classList.contains('vf-dk--flat') ? '' : (vh + (n - 0.5) * step) + 'px';
      arts.forEach(fitText); fits.forEach(function (f, i) { if (f) frame(i, cur >= 0 && vo[cur] === i ? cur : i); });
      cur = -1; tick();
    }
    function set(i) {
      if (i === cur) return; var pv = cur; cur = i;
      arts.forEach(function (a, j) { a.classList.toggle('is-on', j === i); a.classList.toggle('is-vis', j === vo[i]); a.toggleAttribute ? a.toggleAttribute('data-current', j === i) : 0; });
      hls.forEach(function (o) { o.classList.toggle('on', +o.getAttribute('data-for') === i); });
      if (pv < 0 || vo[pv] !== vo[i]) frame(vo[i], i);
      cnt.innerHTML = ''; cnt.appendChild(E('b', null, (i < 9 ? '0' : '') + (i + 1))); cnt.appendChild(document.createTextNode(' / ' + (n < 10 ? '0' : '') + n));
      secNames.forEach(function (nm) { secLinks[nm].setAttribute('aria-current', S[i].sec === nm ? 'true' : 'false'); });
      [].forEach.call(secs.querySelectorAll('.vf-dk__ticks i'), function (t) { t.classList.toggle('on', +t.getAttribute('data-i') <= i); });
    }
    function top0() { return track.getBoundingClientRect().top + pageYOffset; }
    function tick() {
      q = 0; if (!main.isConnected) { removeEventListener('scroll', sch); removeEventListener('resize', rs); return; }
      if (main.classList.contains('vf-dk-off')) return;
      if (dk.classList.contains('vf-dk--flat')) {
        /* the page: the state whose top has passed a third of the screen is the one being read */
        var at = 0, ln = innerHeight / 3; arts.forEach(function (a, j) { if (a.getBoundingClientRect().top <= ln) at = j; });
        secNames.forEach(function (nm) { secLinks[nm].setAttribute('aria-current', S[at].sec === nm ? 'true' : 'false'); });
        var r0 = body.getBoundingClientRect(); fill.style.height = (Math.max(0, Math.min(1, (ln - r0.top) / Math.max(1, r0.height))) * 100) + '%';
        return;
      }
      var p = (pageYOffset - top0()) / step; set(Math.max(0, Math.min(n - 1, Math.round(p))));
      fill.style.height = (Math.max(0, Math.min(1, p / (n - 1))) * 100) + '%';
    }
    dk.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.vf-dk__go'); if (!g) return; var j = +g.getAttribute('data-go'); jump(j, true);
      var hj = arts[j] && arts[j].querySelector('.vf-dk__h'); if (hj) { hj.setAttribute('tabindex', '-1'); try { hj.focus({ preventScroll: true }); } catch (x) {} } });
    function jump(i, smooth) {
      if (dk.classList.contains('vf-dk--flat')) { scrollTo({ top: arts[i].getBoundingClientRect().top + pageYOffset - 24, behavior: 'auto' }); return; }
      var y = top0() + i * step + 1, far = Math.abs(i - cur) > 2;
      scrollTo({ top: y, behavior: smooth && !far && !(rmq && rmq.matches) ? 'smooth' : 'auto' });
    }
    function skip(e) { e.preventDefault(); scrollTo({ top: faq.getBoundingClientRect().top + pageYOffset - 24, behavior: 'auto' }); var hq = faq.querySelector('h2'); if (hq) { hq.setAttribute('tabindex', '-1'); try { hq.focus({ preventScroll: true }); } catch (x) {} } }
    bSkip.addEventListener('click', skip); fb2.addEventListener('click', skip);
    function mode(m) {
      try { sessionStorage.setItem(MK, m); } catch (e) {}
      dk.classList.toggle('vf-dk--flat', m === 'flat'); main.classList.toggle('vf-dk-on', m !== 'full'); main.classList.toggle('vf-dk-off', m === 'full');
      home(m === 'full');
      layout(); dispatchEvent(new Event('resize'));
      var to = m === 'full' ? ret : m === 'flat' ? fb1 : bFlat; scrollTo({ top: (m === 'full' ? main : dk).getBoundingClientRect().top + pageYOffset - 16, behavior: 'auto' });
      try { to.focus({ preventScroll: true }); } catch (x) {}
    }
    bFlat.addEventListener('click', function () { mode('flat'); }); fb1.addEventListener('click', function () { mode('full'); });
    bFull.addEventListener('click', function () { mode('full'); }); ret.addEventListener('click', function () { mode('flat'); });
    var q = 0, rq = 0, lw = innerWidth, lh = innerHeight;
    function sch() { if (!q) q = requestAnimationFrame(tick); }
    /* a phone's address bar changes the height as you scroll: only a real resize re-lays the stage */
    function rs() { if (innerWidth === lw && Math.abs(innerHeight - lh) < 120) return; lw = innerWidth; lh = innerHeight; clearTimeout(rq); rq = setTimeout(layout, 120); }
    /* the live demos are moved, not copied, so they keep working; the full write-up gets them back in place */
    function home(back) { moved.forEach(function (x) { if (back) { if (x[1].parentNode) x[1].parentNode.insertBefore(x[0], x[1]); x[0].style.removeProperty('margin'); } else { x[2].insertBefore(x[0], x[2].firstChild); x[0].style.setProperty('margin', '0', 'important'); } }); }
    /* a study can open as a page (spec.mode): SBL reads better that way (owner, 2026-12-12). Its choice is kept under
       its own key, so switching it never changes how the other four open, and its Stage button still works */
    /* THE WRITE-UP IS THE CASE STUDY (owner, 2026-12-15: "the full write ups are what i want, just with the new spacing
       rule to make it look like a vertical scrolling deck"). Every study opens as its write-up, set as slides (THE
       WRITE-UP AS A VERTICAL DECK); the deck is still built, for its summary and decisions, but no longer offered, and
       the button back to it is gone. Was: the deck page first, the write-up one button away, the choice kept per tab. */
    var m0 = 'full';
    dk.classList.toggle('vf-dk--flat', m0 === 'flat'); main.classList.add(m0 === 'full' ? 'vf-dk-off' : 'vf-dk-on'); home(m0 === 'full');
    /* the four-line summary goes under the write-up's own standfirst, and the decisions become the slide after its first
       visual, as they were on the deck; each See it finds its place in the write-up by the text it opens with (DEC) */
    (function () {
      var mh = main.querySelector(':scope > header'), sm = arts[0] && arts[0].querySelector('dl.vf-sum'), dw = arts[0] && arts[0].querySelector('.vf-dk__dec');
      if (!mh) return;
      var at = mh.querySelector('.ar-standfirst, .lede');
      if (sm) { var w1 = E('div', 'vf-wtop vf-wtop--sum'); w1.appendChild(sm); if (at) at.parentNode.insertBefore(w1, at.nextSibling); else mh.appendChild(w1); }
      if (dw) { var w2 = E('div', 'vf-wtop vf-wtop--dec'); w2.appendChild(dw); mh.appendChild(w2); }
      main.addEventListener('click', function (e) {
        var g = e.target.closest && e.target.closest('.vf-wtop .vf-dk__go'), t = g && g.getAttribute('data-find'), best = null;
        if (!t) return;
        [].forEach.call(main.querySelectorAll('h2, h3, h4, p, li, span, figcaption, dd, div, b, strong'), function (x) {
          if (x.closest('.vf-dk, .vf-wtop')) return;
          var tx = x.textContent.replace(/\s+/g, ' ').trim(); if (tx.indexOf(t) !== 0 || !x.getBoundingClientRect().height) return;
          if (!best || tx.length < best.l) best = { e: x, l: tx.length };
        });
        if (!best) return;
        scrollTo({ top: best.e.getBoundingClientRect().top + pageYOffset - 24, behavior: 'auto' });
        if (!best.e.hasAttribute('tabindex')) best.e.setAttribute('tabindex', '-1');
        try { best.e.focus({ preventScroll: true }); } catch (x) {}
      });
    })();
    layout(); tick();
    [].forEach.call(dk.querySelectorAll('img'), function (im) { if (!im.complete) im.addEventListener('load', function () { layout(); }, { once: true }); });
    addEventListener('scroll', sch, { passive: true }); addEventListener('resize', rs);
  }

  /* SBL, as I understand it from the page, its FAQ and the linked demo (my reconstruction, fictional data): a PNC
     console where bankers originate loans against a client's investments. The backend move was already decided and
     engineering's; the open question was how bankers would work on it, and the brief was to modernize, not reinvent.
     So the story turns on restraint: keep every screen bankers know, then add the two things they lacked (one place
     listing every open item, and a reason beside every blocked control), and close the loop when underwriting answers.
     No research study or alternative directions are documented, and the slides say so rather than imply them. */
  DECKS.sbl = { mode: 'flat', states: [
    { sec: 'Overview', h: 'I redesigned the tool bankers use to set up loans backed by a client’s investments', s: 'At PNC, relationship bankers use this console to set up loans over $100k backed by a client’s investments, for underwriting to approve.',
      c: '<dl class="vf-sum"><dt>Problem</dt><dd>Bankers built each application across separate tools, so missing information surfaced late, causing errors, rework and delays.</dd><dt>Role and team</dt><dd>Three-month contract. I built on the previous designer’s testing and early ideas and got the project to the finish line, working with engineering and the business</dd><dt>Delivered</dt><dd>The application experience on PNC’s new platform: one panel listing every open item, a reason beside every blocked step, and a queue for underwriting conditions</dd><dt>Result</dt><dd>We tested the first MVP with 30 bankers and it cut application time in half. We aimed for 70% and got to about 67% by the end of my contract.</dd></dl><p><a href="assets/vf/sbl/" target="_blank" rel="noopener">Try the demo</a> (my reconstruction, fictional data)</p>',
      v: { img: 'assets/vf/cs/sbl/sbl-05-after-console.webp', w: 1440, h: 900, alt: 'After: console tabs, Pending Evaluations, Evaluations, Submitted Applications' } },
    { sec: 'Discover', h: 'Bankers were piecing each application together from disconnected tools', s: 'Separate tools, spreadsheets and a legacy platform meant missing information surfaced late, causing errors, rework and delays.', v: { img: 'assets/vf/cs/sbl/sbl-02-before-console.webp', w: 1440, h: 900, alt: 'Before: the original console tabs' } },
    { sec: 'Define', h: 'PNC chose a new platform. I designed how bankers would use it.', s: 'Engineering had chosen the system. I designed the application experience on it, and the prototypes stakeholders used to decide.',
      c: '<p>The original loan request’s first step, rebuilt in my demo.</p>', v: { img: 'assets/vf/cs/sbl/sbl-08-before-loan-request.webp', w: 1440, h: 900, alt: 'Before, in the demo: the original loan request, step 1 Customer Information' } },
    { sec: 'Define', h: 'Bankers knew this console well, so I tidied it up instead of reinventing it', s: 'The business wanted modern, not new, in a regulated process. I kept the structure and changed how it looks and behaves.',
      c: '<p>I didn’t run primary research; I worked from the existing workflows, stakeholder research, the brief and the console.</p>', v: { img: 'assets/vf/cs/sbl/sbl-03-before-evaluation.webp', w: 1440, h: 900, alt: 'Before: Evaluation, Customer Details, Auto, Manual and Total Evaluation' } },
    { sec: 'Develop', h: 'I kept every screen, section and label where bankers expected them', s: 'Moving things would make every banker relearn the console. The Evaluation screen keeps its sections, presented more clearly.', v: { img: 'assets/vf/cs/sbl/sbl-04-after-evaluation.webp', w: 1440, h: 900, alt: 'After: the same Evaluation sections, redesigned' } },
    { sec: 'Develop', h: 'I gave each application one panel that shows what’s still missing', s: 'It compares the amount requested with the most the client can borrow, and lists every open item, each linked to the field that completes it.', v: { img: 'assets/vf/cs/sbl/sbl-07-after-loan-request.webp', w: 1440, h: 900, alt: 'After, in the demo: loan request with the Application status panel and Submission readiness' }, hl: [[1068, 220, 340, 600]] },
    { sec: 'Develop', h: 'When a banker can’t continue, the screen says why', s: 'Next, Submit and Start Request stay disabled until a step is complete, with the reason and a fix beside the button.',
      c: '<p>Going back and saving a draft are never blocked.</p>', same: 1, hl: [[1030, 832, 392, 56], [32, 218, 222, 236]] },
    { sec: 'Develop', h: 'When underwriting needs more, the banker sees exactly what to do', s: 'When underwriting sets a condition, my review queue marks the request Action Required, shows the condition and offers Respond to condition.', v: { img: 'assets/vf/cs/sbl/sbl-09-after-condition.webp', w: 1440, h: 900, alt: 'After, in the demo: a request with one open condition from Credit Underwriting' }, hl: [[57, 290, 1326, 84]] },
    { sec: 'Deliver', h: 'Side by side: everything bankers knew is still there', s: 'The header, menu, tabs, evaluation and review queue all carry over. The one addition is Active Credit, for loans already made.', v: { node: function (m) { return m.querySelector('table.st'); }, w: 1200, fluid: 1 } },
    { sec: 'Outcome', h: 'We cut application time in half, then got close to our 70% goal', s: 'We tested the first MVP with 30 bankers. It cut application time in half, and by the end of my contract we were at about 67%.',
      c: '<p>Fewer tools and vendors meant each application cost less, and bankers could get through more loans a day. These are the team’s results, not just my designs.</p>',
      v: { html: '<div class="vf-dk__stat"><div><b>−50%</b><span>application time, first MVP (30 bankers)</span></div><div><b>−67%</b><span>application time by the end of my contract, roughly. The goal was 70%.</span></div></div>', w: 760, fluid: 1 } },
    { sec: 'Reflection', h: 'What I learned: keep what experts rely on, and explain why a step is blocked', s: 'The most useful thing I added wasn’t a new flow. It was a reason, shown where the banker is stuck.',
      c: '<p>Screens are sanitized, with fictional data. The demo is my reconstruction, not PNC’s production application.</p>', v: { img: 'assets/vf/cs/sbl/sbl-06-after-pending-review.webp', w: 1440, h: 900, alt: 'After: Pending Review, the post-underwriting review queue' } }
  ] };


  /* Craigslist, as I understand it from the page, its FAQ, the deck and the prototype: a paid design challenge from
     LiveFront, independent of Craigslist. I chose one journey (used-car shopping), watched about 15 people hesitate in
     it, set three rules, then reorganized each screen inside the order people already knew, and built it as a working
     prototype. The story is screen-level judgement with a named tradeoff each time, and the honesty about evidence
     (approximate counts, reported vs observed, averages not yet reconciled) is part of it. */
  DECKS.craigslist = { states: [
    { sec: 'Overview', h: 'I redesigned how people shop for used cars in Craigslist’s iPhone app', s: 'One journey, home screen to listing: finding cars nearby, comparing them, and judging whether a seller seems trustworthy.',
      c: '<dl class="vf-sum"><dt>Problem</dt><dd>Car buyers struggled to find cars nearby and to tell how near each one was.</dd><dt>Role and team</dt><dd>Research, design, the Figma file, the deck and a coded prototype, for a paid design challenge set by LiveFront (Craigslist was not a client)</dd><dt>Delivered</dt><dd>A redesigned used-car journey, home screen to listing, as a working iPhone-size prototype</dd><dt>Result</dt><dd>In timed tests with about 11 to 15 people, people were quicker on every task they did with the redesigned flows</dd></dl>',
      v: { img: 'assets/vf/cs/craigslist/before-after-deck-19.png', w: 1920, h: 1080, alt: 'From the deck I presented: five screens of the current app above the same five steps in my redesign' } },
    { sec: 'Discover', h: 'Better browsing gives buyers a reason to return, and sellers a reason to post', s: 'Sellers pay $5 a post to reach local buyers. If buyers trust the app, more come back and sellers keep posting.',
      v: { html: '<p class="vf-dk__big">Clearer browsing → more trust → buyers return → sellers post again</p>', w: 900, fluid: 1 } },
    { sec: 'Discover', h: 'I narrowed a whole marketplace to one journey: shopping for a used car', s: 'These are the questions a buyer needs answered before contacting a seller.',
      v: { html: '<ol class="vf-dk__list"><li><b>01</b><span>Can I afford it?</span></li><li><b>02</b><span>Will it fit my space?</span></li><li><b>03</b><span>Is it safe to pick up?</span></li><li><b>04</b><span>Is it still available?</span></li><li><b>05</b><span>Is it in good condition?</span></li></ol>', w: 900, fluid: 1 } },
    { sec: 'Discover', h: 'I watched about 15 people shop for cars. Finding ones nearby was the hard part.', s: 'I followed each person through the current app. Finding cars nearby, and telling how near each one was, kept coming up.',
      c: '<p>I can’t trace each issue to its session notes, so there are no counts; each is marked as reported or observed.</p>', v: { html: '<ol class="vf-dk__list"><li><b>01</b><span>On the first screen, “categories” and “my searches” sit next to the search field, and taps landed on the wrong one.</span></li><li><b>02</b><span>The cars and trucks category was hard to find in a long list of every category.</span></li><li><b>03</b><span>Setting a price meant going back through a confusing filter screen.</span></li><li><b>04</b><span>Recent searches repeated the same location on every line.</span></li><li><b>05</b><span>On a listing, the trash icon looked like it would delete someone else’s post, and the star didn’t seem to do anything.</span></li></ol>', w: 900, fluid: 1 } },
    { sec: 'Define', h: 'Before designing, I set three rules for comfort, clarity and effort', s: 'Every screen had to pass them. I worked from Apple’s iOS guidelines and kept Craigslist’s type and colours.',
      c: '<p>The guideline pages informed my decisions; they don’t prove compliance, and the accessibility items are untested.</p>', v: { html: '<ol class="vf-dk__list"><li><b>01</b><span>Touch targets comfortable enough to avoid misclicks.</span></li><li><b>02</b><span>A clear hierarchy that follows what people are trying to do.</span></li><li><b>03</b><span>Main actions that take no extra effort with smaller hands, a bigger phone, or both.</span></li></ol>', w: 900, fluid: 1 } },
    { sec: 'Develop', h: 'Home: I put nearby listings and search first', s: '“Categories” and “my searches” sat side by side and taps hit the wrong one. Saved searches got their own entry; categories moved behind “All categories”.',
      c: '<p>Tradeoff: categories are no longer visible at a glance.</p>', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/12d471814688.webp" width="430" height="932" alt="Redesign: Home in Minneapolis"></div>', w: 430 } },
    { sec: 'Develop', h: 'Browsing: I showed what buyers compare at a glance', s: 'The price sits on the photo, with mileage, seller type, time posted and area beneath. Filters and Save search have labels instead of bare icons.',
      c: '<p>Tradeoff: fewer listings fit on one screen.</p>', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/99e70b62d143.webp" width="430" height="932" alt="Redesign: Cars and trucks browsing"></div>', w: 430 } },
    { sec: 'Develop', h: 'Results: every active filter sits in one row you can see and remove', s: 'Every active filter, price included, sits in one row with an × to remove it, and Filters shows how many are on.',
      c: '<p>Tradeoff: a long row scrolls sideways.</p>', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/95c516214a6b.webp" width="430" height="581" alt="Redesign: the Price sheet set to a maximum of $10,000"><img src="assets/vf/cs/craigslist/1579b4e217c7.webp" width="430" height="932" alt="Redesign: the four results up to $10,000"></div>', w: 888 } },
    { sec: 'Develop', h: 'A listing: I grouped the facts a buyer checks before contacting a seller', s: 'Seller details sit in one grid with the description and pickup area. The trash icon looked like it deleted someone else’s post, so I proposed a labelled More menu.',
      c: '<p>I also proposed marking missing facts “Not provided”. The tests timed whole flows, not each change.</p>', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/47888859f3ab.webp" width="430" height="932" alt="Redesign: the 2016 Volkswagen Golf item details"></div>', w: 430 } },
    { sec: 'Deliver', h: 'I built the redesign as a working prototype you can try', s: 'I coded it at iPhone size from my Figma file, so people could feel how it behaves.',
      c: '<p><a href="https://rockysahooart.github.io/craigslist-livefront-prototype/" target="_blank" rel="noopener">Try the live prototype</a>. Listings are fictional; vehicle photos are AI-generated.</p>', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/proto-01-home.webp" width="430" height="932" alt="Prototype: Home"><img src="assets/vf/cs/craigslist/proto-03-results.webp" width="430" height="932" alt="Prototype: Results"><img src="assets/vf/cs/craigslist/proto-05-map.webp" width="430" height="932" alt="Prototype: Map view"><img src="assets/vf/cs/craigslist/proto-07-details.webp" width="430" height="932" alt="Prototype: Details"></div>', w: 1804 } },
    { sec: 'Deliver', h: 'I explored helping people return to a saved search, as an untested concept', s: 'Saved searches with alerts, “Continue your search” on the home screen, and price-drop alerts. Untested; notifications are simulated.', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/proto-08-save-search.webp" width="430" height="932" alt="Prototype: Save search, an exploratory concept"></div>', w: 430 } },
    { sec: 'Outcome', h: 'In timed tests, people were quicker on every task with the redesigned flows', s: 'About 11 to 15 people, separate from the research group, did the same tasks on both versions.',
      c: '<p>Next: test individual decisions with car shoppers to see which reduce hesitation.</p>',
      v: { html: '<p class="vf-dk__big">Consistently faster across the measured tasks, including used-car discovery</p>', w: 900, fluid: 1 } },
    { sec: 'Reflection', h: 'What I learned: show fewer findings I can trace', s: 'I’d rather show fewer findings I can trace than numbers I can’t stand behind.', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/craigslist/12d471814688.webp" width="430" height="932" alt="Redesign: Home in Minneapolis"><img src="assets/vf/cs/craigslist/99e70b62d143.webp" width="430" height="932" alt="Redesign: Cars and trucks browsing"><img src="assets/vf/cs/craigslist/f009f85f2577.webp" width="430" height="932" alt="Redesign: results for Volkswagen Golf"><img src="assets/vf/cs/craigslist/1579b4e217c7.webp" width="430" height="932" alt="Redesign: the four results up to $10,000"><img src="assets/vf/cs/craigslist/47888859f3ab.webp" width="430" height="932" alt="Redesign: the 2016 Volkswagen Golf item details"></div>', w: 2262 } }
  ] };


  /* Carry, as I understand it from the page, its FAQ and its live demos: one of three designers, three weeks, a patient
     tool inside PatientX that it could not change. The spine of the story is one judgement (quote the recording, never
     generate an answer) and the states that follow from taking patients' control seriously. Teammates ran the testing;
     I synthesized it. The first build never shipped. The demos are moved into the stage, not copied, so they still work. */
  function dq(i) { return function (m) { return m.querySelectorAll('section.ar-demo')[i]; }; }
  DECKS.carry = { states: [
    { sec: 'Overview', h: 'I designed how patients prepare for a follow-up visit and remember it afterward', s: 'Carry lets patients write down their questions before an appointment, then read back what was said afterward.',
      c: '<dl class="vf-sum"><dt>Problem</dt><dd>After a follow-up visit, patients lose the whole conversation, not one fact.</dd><dt>Role and team</dt><dd>Product designer, one of three designers inside a larger healthcare technology client, for 3 weeks</dd><dt>Delivered</dt><dd>The prepare-and-read-back flow and every failure state, handed to a first build. It never shipped.</dd><dt>Result</dt><dd>In usability testing, about 85–90% of patients prepared without help, and about 80–90% understood that an answer was quoted from their own recording</dd></dl>',
      v: { node: function (m) { return m.querySelector('.cs-mastimg'); }, move: 1, w: 1200 } },
    { sec: 'Discover', h: 'After a visit, patients lose the whole conversation, not one fact', s: 'Feedback described losing the conversation, not one detail. I mapped how a patient’s confidence drops after a visit.',
      v: { node: function (m) { return m.querySelector('figure.pp__flow'); }, move: 1, w: 1200 } },
    { sec: 'Discover', h: 'Carry had to fit inside an app patients already used, without changing it', s: 'PatientX already handled sign-in, appointments and navigation. I had to find where Carry could sit without changing any of it.',
      v: { node: function (m) { return m.querySelector('figure.px'); }, move: 1, w: 1200 } },
    { sec: 'Define', h: 'I drew one journey: prepare before the visit, read it back after', s: 'Patients write questions before the visit, then upload their own recording, and Carry matches parts of it to the questions. During the visit, it does nothing.',
      c: '<p>No interview study was behind this journey; I worked from the team’s premises.</p>', v: { node: function (m) { return m.querySelectorAll('figure.ar-fig.ar-wide')[1]; }, move: 1, w: 1200 } },
    { sec: 'Define', h: 'Before drawing a screen, I settled three rules', s: 'Editing happens in place and can be undone. Carry never writes answers. And Carry never records: consent to record stayed outside the app.',
      c: '<p>A HIPAA (US health-privacy) review was a gate before the first version. Try it: add a suggested question, then undo it.</p>', v: { node: dq(0), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'I ruled out answers written by the app. Every answer is a quote from the visit.', s: 'A patient can’t check a summary against the room, and a wrong answer about a result can mean months of monitoring. So every answer quotes their own recording.',
      c: '<p>Each quote links to its moment. It cost the feature that demoed best, which I raised while it was still a drawing. If nothing is quotable, the question stays unanswered.</p>', v: { node: dq(2), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'Patients decide whether to upload a recording, and saying no is a real option', s: 'Before the file picker opens, Carry explains in plain words why it needs access to the patient’s own recording.', v: { node: dq(3), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'When something goes wrong, the patient knows what happened and what to do', s: 'If a recording fails to upload, fails to transcribe or answers nothing, the patient sees what happened, what was kept and what to do next.',
      c: '<p>I walked every recovery path with engineering before drawing any of them.</p>', v: { node: dq(5), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'A long question is never cut off, or mistaken for a suggestion', s: 'In the first version, patients’ questions looked like the app’s suggestions. Now suggestions are opt-in, with an undo, and each row grows to fit its question.', v: { node: dq(1), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'Testing with patients showed their questions belonged above the checklist', s: 'Teammates moderated 11 to 15 patients onsite, plus an online study in Maze. I observed and fed what we saw into the next version.',
      c: '<p>In week two, appointment logistics still came first, and that was the wrong call.</p>', v: { node: dq(6), move: 1, w: 1200 } },
    { sec: 'Deliver', h: 'I handed the flows and every state to a first build. It never shipped.', s: 'Every failure state went to a first build. It was in testing when priorities changed above me.',
      c: '<p>I left three questions open in Jira: transcription time, excerpt timestamps and the file-access wording.</p>', v: { node: function (m) { return m.querySelector('table.ar-table'); }, move: 1, w: 1200, fluid: 1 } },
    { sec: 'Outcome', h: 'Patients prepared on their own and understood where answers came from', s: 'In usability testing, about 85–90% prepared without help, and about 80–90% understood that an answer was quoted from their own recording.',
      c: '<p>Ranges, because the exact exports are gone. A prototype evaluation, not a launch.</p>', v: { node: function (m) { return m.querySelector('.bim'); }, move: 1, w: 1200 } },
    { sec: 'Reflection', h: 'Next time I would test the assumptions first', s: 'I assumed patients want to prepare, will record their visit and will come back to read it. Next time I’d test that first.', v: { node: dq(4), move: 1, w: 1200 } }
  ] };


  /* Oncology specimen kit, as I understand it from the page, its FAQ and the project's own photographs and files: I was
     the support designer on a three-person subteam for two weeks. Two changes to one box that was already being made:
     a lid sheet reordered so the reasons a sample is refused read first, and a foam insert specified so the specimen has
     one place to sit. Both went into manufactured kits. The rejection figure belongs to the wider initiative. */
  DECKS.specimen = { states: [
    { sec: 'Overview', h: 'I helped redesign a cancer-testing kit so tissue samples arrive ready to test', s: 'Clinicians pack a patient’s tissue in this kit and ship it to the lab. If the lab rejects it, the test is lost, and tumour tissue can’t simply be collected again.',
      c: '<dl class="vf-sum"><dt>Problem</dt><dd>If the lab rejects a tissue sample, the test is lost, and the kit had every instruction on one sheet and nothing holding the sample.</dd><dt>Role and team</dt><dd>Support UX designer with two senior designers, operations and engineering partners, for two weeks</dd><dt>What shipped</dt><dd>Reordered instructions with six named rejection symbols, and a foam insert I specified, in manufactured kits</dd><dt>Result</dt><dd>About 20% faster handling on the tasks my instructions changed, internally reported</dd></dl>', v: { img: 'assets/vf/cs/specimen/aaf75c37b8c5.webp', w: 2000, h: 1040, alt: 'The kit open, photographed twice: the redesigned instructions in the lid, and the foam insert in the base' } },
    { sec: 'Overview', h: 'I was the support designer on a three-person team', s: 'One senior designer set direction; another contributed design. I pulled together the research, presented it and wrote our Jira tickets.',
      c: '<p>The lid redesign and in-box storage proposal was the one piece I owned end to end.</p>', v: { node: function (m) { return m.querySelectorAll('figure.sk-fig')[7]; }, move: 1, w: 1200 } },
    { sec: 'Discover', h: 'The kit arrived with every instruction on one sheet and nothing holding the sample', s: 'The instructions were on one sheet inside the lid, and the base below was empty.', v: { img: 'assets/vf/cs/specimen/6d12f2d2348d.webp', w: 1100, h: 1131, alt: 'The kit as it shipped: the printed preparation sheet in the inner lid, the empty base below it' } },
    { sec: 'Define', h: 'On the instruction sheet, the costliest mistakes were the last thing anyone read', s: 'The type was cramped, one requirement appeared three times, and the reasons a lab refuses a sample sat at the bottom.',
      c: '<p>These are my observations of the kit and the lab’s check-in; there were no interview transcripts.</p>', v: { node: function (m) { return m.querySelector('figure.sk-fig--flow'); }, move: 1, w: 1200 } },
    { sec: 'Define', h: 'With nothing holding it, the sample could arrive damaged', s: 'The base had no insert, tray or liner for the slide holder or tissue-block container. This chart shows what the box goes through in transit.', v: { img: 'assets/vf/cs/specimen/330503890df4.webp', w: 1800, h: 1626, alt: 'From the project file: what the box takes in transit' } },
    { sec: 'Develop', h: 'I reordered the sheet so the reasons a sample gets refused come first', s: 'The box was already in production, so the sheet stayed put and I changed its order. Original left, mine right.', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/specimen/c800188e5bcf.webp" width="1700" height="1768" alt="The original preparation sheet"><img src="assets/vf/cs/specimen/d0da7cacd4a6.webp" width="1700" height="1554" alt="The redesigned sheet"></div>', w: 3428 } },
    { sec: 'Develop', h: 'I made the slide count the one value that differs between tests', s: 'Every test needs the same tissue block but different slides, so I merged the block requirement into one cell.', v: { html: '<div class="vf-dk__row"><img src="assets/vf/cs/specimen/8caa97a68f49.webp" width="956" height="840" alt="The original table, repeating the block specification in all three tests"><img src="assets/vf/cs/specimen/477f0bf09e8d.webp" width="802" height="662" alt="The redesigned table: one block specification cell spanning the three rows"></div>', w: 1786 } },
    { sec: 'Develop', h: 'I turned the rejection rules into six named symbols', s: 'The rejection reasons were a run-on list read after the decision they should prevent. Now each has its own symbol and name.', v: { html: '<div class="vf-dk__row vf-dk__row--col"><img src="assets/vf/cs/specimen/a86bb61ef26c.webp" width="1056" height="122" alt="The original: specimen types not accepted, a run-in list at the foot of the page"><img src="assets/vf/cs/specimen/44e1a23550f9.webp" width="884" height="220" alt="The redesign: a row of six marks, each specimen type named under its own icon"></div>', w: 1056 } },
    { sec: 'Develop', h: 'I specified a foam insert so the sample has one place to sit', s: 'A one-piece foam insert fits the standard 8 × 8 × 2.5 in box, cut to each kind of sample holder.',
      c: '<p>I specified the insert; I did not engineer it.</p>', v: { img: 'assets/vf/cs/specimen/2706f079ce50.webp', w: 1900, h: 1886, alt: 'The insert I specified: dimensions, cavities, material and the three steps a clinician follows' } },
    { sec: 'Develop', h: 'The insert holds either kind of sample', s: 'One space holds up to 25 slides; the other, a tissue block container.', v: { node: function (m) { return m.querySelector('.sk-cfg'); }, move: 1, w: 640 } },
    { sec: 'Deliver', h: 'Both changes had to fit a box that was already being made', s: 'The box folds from one sheet: instructions on panel A, the lid; foam on panel B, the base. So both changes went in one ticket.', v: { img: 'assets/vf/cs/specimen/bf4343d37f39.webp', w: 1700, h: 1160, alt: 'The box flat: panel A carries the instructions, panel B the foam' } },
    { sec: 'Deliver', h: 'The instructions and the insert went into manufactured kits, and I saw them there', s: 'The instructions and graphics are my work; the insert I specified. The same two panels, with the artwork applied.', v: { img: 'assets/vf/cs/specimen/65cb44096f8a.webp', w: 1300, h: 1791, alt: 'The same two panels with the artwork applied' } },
    { sec: 'Outcome', h: 'Handling got about 20% faster on the tasks my instructions changed', s: 'Measured before and after, internally reported. The wider packaging program, not my work alone, saw about 0.5 percentage points fewer rejected samples.',
      c: '<p>A model projects $75K to $90K in labor savings per 10,000 kits from those tasks alone: modelled, not realized.</p>', v: { node: function (m) { return m.querySelector('.bim'); }, move: 1, w: 1200 } },
    { sec: 'Reflection', h: 'Neither the instructions nor the insert added information. Both changed where it sits.', s: 'I merged a repeated requirement, moved the rejection rules up, and gave each holder one place to sit.', v: { img: 'assets/vf/cs/specimen/d0da7cacd4a6.webp', w: 1700, h: 1554, alt: 'The redesigned sheet' } }
  ] };


  /* Design system audit, as I understand it from the page and its FAQ: the library passed its own check, so I audited
     the four provider workflows it is used in, found the same four problems in each, and answered them with one row
     pattern, status copy that names an owner, error rules and measured contrast, handed over as a build spec. It was
     delivered as documentation; the rework figure is a target, never measured, and the deck says so. */
  function an(sel, i) { return function (m) { return m.querySelectorAll(sel)[i || 0]; }; }
  DECKS.audit = { states: [
    { sec: 'Overview', h: 'I audited a clinical portal by the decisions people make in it', s: 'Oncologists, nurses and testing coordinators use it between patients to order tests, track samples and read results. I reviewed four workflows and rewrote what slowed them down.',
      c: '<dl class="vf-sum"><dt>Problem</dt><dd>The portal matched its design system, yet the same action looked different from row to row and no status said who had to act.</dd><dt>Role and team</dt><dd>Supporting UX designer on a 13-person team, taking overflow work off the provider pod’s two UX designers</dd><dt>What shipped</dt><dd>One shared row pattern, which engineering built into production, plus status, error and contrast rules</dd><dt>Result</dt><dd>The row pattern is in production; the 15% less rework was the spec’s target, never measured</dd></dl>', v: { node: an('section.wr'), move: 1, w: 1200 } },
    { sec: 'Discover', h: 'The components matched the design system, yet the screens still slowed providers down', s: 'One action was a button in one row and a link or menu item in others, and no status said who had to act.',
      c: '<p>My question for every screen: can a provider tell what’s happening, what needs attention and what to do next?</p>', v: { node: an('figure.au-fig'), move: 1, w: 1200 } },
    { sec: 'Discover', h: 'Three kinds of provider use the portal, mostly between other work', s: 'For the oncologist and nurse it’s a quick stop between patients; the coordinator works from its queue. Screens must read at a glance.',
      c: '<p>Composites of the roles, not people I interviewed. The nurse and coordinator are in the full write-up.</p>', v: { node: function (m) { var c = m.querySelectorAll('.ape__card')[0]; if (c) c.setAttribute('data-ape-on', '1'); return c; }, move: 1, w: 1200 } },
    { sec: 'Discover', h: 'Each workflow broke in its own way, for the same reasons', s: 'I ran each one twice on the same record, before and after. Choose one to see what broke and what I changed.', v: { node: function (m) { var w = m.querySelector('section.wfx'); return w && w.parentNode; }, move: 1, w: 1200, fluid: 1 } },
    { sec: 'Discover', h: 'Part of the inconsistency started at the handoff to engineering', s: 'The spec showed screens, components and labels, but left behaviour, approved wording, states, accessibility and acceptance criteria for engineers to guess.', v: { node: an('figure.au-fig', 3), move: 1, w: 1200 } },
    { sec: 'Define', h: 'What a row shows at a glance is also a privacy decision', s: 'Rows show protected health information, so I reviewed every status, detail and error for privacy as each state was specified.',
      v: { html: '<ol class="vf-dk__list"><li><b>01</b><span>Status copy</span></li><li><b>02</b><span>The patient and workflow context a row shows at a glance</span></li><li><b>03</b><span>Error text</span></li></ol>', w: 760, fluid: 1 } },
    { sec: 'Develop', h: 'I replaced four different rows with one shared row', s: 'Each workflow had its own row, but all asked the same thing. The Provider Action Queue now answers it everywhere.', v: { node: an('figure.au-fig', 2), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'In every row, the one required action sits in the same place', s: 'The same four problems appeared everywhere, so one fix beat four redesigns. Everything but the next step steps back.', v: { node: an('div.au-ba', 1), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'I rewrote every status to say whose move it is', s: 'The colours worked; the words didn’t. Each status now says who owns the next step and whether the provider must act.', v: { node: an('ol.au-seq'), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'A failed submission now says exactly what’s missing', s: 'A failed order holds up the patient’s test. Every error now says what went wrong, why, and how to fix it.', v: { node: an('figure.au-fig--row'), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'No status relies on colour alone', s: 'Every status has text, and warnings and errors add an icon. I measured every pairing against WCAG AA.',
      c: '<p>The submission error measured 3.95:1, passing AA only for large text. I reported it as measured.</p>', v: { node: an('table.au-tbl--tok'), move: 1, w: 1200 } },
    { sec: 'Develop', h: 'One failed submission, worked through the old portal and then the new one', s: 'Same record, same problem, so only the design changes.', v: { node: an('section.ap'), move: 1, w: 1200 } },
    { sec: 'Deliver', h: 'I handed the row over as a spec engineers could test against', s: 'Product took the behaviour and acceptance criteria; engineering took the nine row states and labels.', v: { node: an('div.au-spec'), move: 1, w: 1200 } },
    { sec: 'Deliver', h: 'The spec was detailed enough for an AI coding tool to build from', s: 'A one-line request leaves fields, states and labels to chance. One written from my spec names the fields, the approved labels, all nine states and the colour rule.', v: { node: an('figure.au-fig', 4), move: 1, w: 1200 } },
    { sec: 'Outcome', h: 'Engineering built my row pattern into production', s: 'I designed and specified the row, labels, contrast measurements, error rules and acceptance criteria; engineering built it.',
      c: '<p>I can’t show which other rules shipped, so they stay recommendations. The 15% less rework was the spec’s target, never measured.</p>', v: { node: an('.bim'), move: 1, w: 1200 } },
    { sec: 'Reflection', h: 'Next time I would build the check, not just write the rules', s: 'Every rule can be tested, but nothing catches a regression automatically. I also changed the wording before watching anyone read it.',
      v: { html: '<p class="vf-dk__big">A component set can be consistent and still leave a provider unsure whose move it is.</p>', w: 900, fluid: 1 } }
  ] };


  /* PROTOTYPES OPEN LIGHT (owner, 2026-12-17, for Carry: "make sure all prototypes are in light mode on the case study ...
     dark mode should still exist, but I want it to always be light mode upon entry, and dark mode should only be used
     upon command"; the same day, "yes, do both" for Audit's before/after player and OptiFlow's walkthrough). The page
     stays dark. Each module opens light and has its own Light / Dark switch; nothing is remembered, every visit opens
     light. Replaced: the modules followed the page into dark.
     Carry: the eight phone modules (section.ar-demo.cu: six live, two still depictions, order and source). The board's
     dark tokens apply under .cs5[data-theme="dark"] .cu (vf/boards/Carry.html, generated by tools/vfinal_build.py, so
     not edited there); the rules below restate its light values unless the module is switched (data-cu-mode="dark").
     The switch sits in the corner of the module, outside any scaled frame.
     Audit: the player (section.ap) draws its frame, steps and controls in the page's own tokens, so it went dark with
     the page; its screens were always light. The rules restate the Audit page's light values on it. The player is
     scaled to fit on narrow screens, so its switch sits on its own line above it, where it keeps its size.
     OptiFlow: the walkthrough (figure.ofw) has no dark rules at all; it already opens light and has no dark design
     to switch to, so it is left as it is. */
  var MODES = {
    carry: { sel: 'section.ar-demo.cu', css:
      '.cs5[data-theme] .cu.cu:not([data-cu-mode="dark"]){--cu-app:#F8F9FA;--cu-surface:#FCFCFD;--cu-tint:#E8F4F8;--cu-sunken:#F1F3F4;--cu-teal:#3F6970;--cu-teal-8:rgba(63,105,112,.08);--cu-teal-12:rgba(63,105,112,.12);--cu-teal-20:rgba(63,105,112,.20);--cu-on-teal:#FFFFFF;--cu-text:#1A1C1E;--cu-text-2:#43474E;--cu-text-3:#666B70;--cu-line:rgba(0,0,0,.08);--cu-line-strong:rgba(0,0,0,.16);--cu-icon-bg:rgba(0,0,0,.04);--cu-scrim:rgba(0,0,0,.32);--cu-danger:#B3261E;--cu-danger-bg:rgba(179,38,30,.08);--cu-warn:#8A5A00;--cu-warn-bg:rgba(138,90,0,.08);--cu-check-off:#767C82}' +
      /* the status bar's icons: dark glyphs on the light screen (the board swaps in light ones under the dark page) */
      '.cs5[data-theme] .cu.cu:not([data-cu-mode="dark"]) .cu-app::before{background:var(--cu-island,none) no-repeat top 9px center/108px 30px,url("assets/vf/cs/carry/i-46ed215a86.svg") no-repeat right 30px center/46px 12px}' },
    /* Audit's player is the portal, and the portal had no dark mode (owner, 2026-12-22), so it is light only: no switch.
       Was: Light / Dark like Carry's. */
    audit: { sel: 'section.ap', flow: 1, fixed: 1, css:
      '.cs5[data-theme] .ap.ap:not([data-cu-mode="dark"]){color-scheme:light;--surface:#FFFFFF;--surface-raised:#FFFFFF;--border:#D2D2D2;--border-strong:#B4B4B4;--focus:#262626;--ink:#262626;--ink-secondary:#4A4A4A;--ink-muted:#6A6A6A}' }
  };
  function cuModes(host) {
    var M = MODES[route().s.toLowerCase()]; if (!M) return;
    if (!document.getElementById('vf-cum-css')) {
      var st = document.createElement('style'); st.id = 'vf-cum-css';
      st.textContent = MODES.carry.css + MODES.audit.css +
        '.vf-cum{position:absolute;top:20px;right:0;z-index:3;display:flex;padding:3px;gap:2px;border:1px solid var(--ar-rule,rgba(255,255,255,.18));border-radius:999px;background:var(--canvas,#0D0D0E);pointer-events:auto}' +
        '.vf-cum.vf-cum button{all:unset;cursor:pointer;padding:6px 12px;min-height:20px;border-radius:999px;font:500 13px/20px var(--font-sans,sans-serif);color:var(--ink-secondary,#B5B5B5)}.vf-cum.vf-cum button:hover{color:var(--ink,#F2F2F2)}' +
        '.vf-cum.vf-cum button[aria-pressed="true"]{background:var(--ink,#F2F2F2);color:var(--canvas,#0D0D0E)}.vf-cum.vf-cum button:focus-visible{outline:2px solid var(--ink,#F2F2F2);outline-offset:2px}' +
        '.vf-dk__v--full>.vf-cum{right:96px}' + /* clears the full-screen view's Close */
        /* on its own line, right-aligned over the module: Audit's player always; Carry's below 1024, where the corner
           would sit over the module's heading or its frames */
        '.vf-cum.vf-cum--flow{position:static;grid-column:wide;width:max-content;margin:clamp(36px,3.6vw,56px) 0 12px auto;justify-self:end}' +
        /* the player's own top margin (on .ap-fit below 1024, where it scales; on .ap above, where .ap-fit is display:contents)
           moves above the switch, so the switch sits 12px over the player instead of floating 36-56px above it */
        '.cs5 #audit .vf-cum--flow+.ap-fit,.cs5 #audit .vf-cum--flow+.ap-fit>.ap,.cs5 #audit .vf-cum--flow+.ap{margin-top:0}' +
        '@media (max-width:1023px){.vf-cum{position:static;width:max-content;margin:0 0 16px auto}}';
      document.head.appendChild(st);
    }
    [].forEach.call(host.querySelectorAll(M.sel), function (s) {
      var v = M.flow ? (s.closest('.ap-fit') || s) : (s.closest('.vf-dk__v') || s);
      if (s.hasAttribute('data-cu-mode')) return;
      s.setAttribute('data-cu-mode', 'light'); if (M.fixed) return;
      var g = document.createElement('div'); g.className = 'vf-cum' + (M.flow ? ' vf-cum--flow' : ''); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Prototype colour mode');
      ['Light', 'Dark'].forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(t === 'Light'));
        b.addEventListener('click', function () {
          s.setAttribute('data-cu-mode', t.toLowerCase());
          [].forEach.call(g.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        });
        g.appendChild(b);
      });
      if (M.flow) { v.parentNode.insertBefore(g, v); return; }
      if (getComputedStyle(v).position === 'static') v.style.position = 'relative';
      v.insertBefore(g, v.firstChild);
    });
  }


  /* THE OPENING, THEN THE ROOM, THEN THE STUDY (owner, 2026-12-16: "the viewer is hit with the title and subtitle for the
     case study in its own section along with the right supporting visuals, the isometric illustration in its own
     section, and then the rest of the case study properly sectioned out"). Each case study now opens with:
       1. its own title and subtitle (moved, not rewritten) over the product visuals its Projects scene shows: the same
          live prototypes and stills (SC[n], built and played by slotBuild / slotOn, the same sources, unfiltered), at
          their scene sizes, side by side, scaled whole to the column; Specimen's is the kit the scene's
          overlay carries (OVL, cropped to the kit); Audit's is its deliverable (OPENF). On a wide screen the section fills the window under the header; phones take
          its natural height.
       2. the scene's illustration alone (sbl-NN.svg and its story layers ST[n], finished, no product), cropped to the
          scene's own box SB[n] (or the room's, ILLB), its edges square (no fade since the same day, owner), never taller than 80% of a wide window.
       3. everything after, unchanged.
     A prototype runs only while it is on screen (an IntersectionObserver: slotOn, and its document's own animations
     paused), as in the scenes. TexCivic is its own page and is not touched here. */
  var CASEN = { craigslist: '01', carry: '02', optiflow: '04', specimen: '05', audit: '06', sbl: '08' };
  var KIT = [1712, 400, 446, 800]; /* the kit in ovl-05.svg's own 2880 x 1620 space (its image sits at 1730, 420, 409 x 761) */
  /* the room's own box where SB[n] does not suit it: OptiFlow's right half is the empty floor its screens stood on */
  var ILLB = { '04': [340, 170, 1130, 970], '06': [550, 120, 1460, 1020] }; /* Audit: wider, so the edge fade clears the sheets' corners */
  /* Audit's scene has no screen apart from its room: it opens on its before / after animation, the workflow tabs, the
     player and its read-out, moved whole from the board's data-vf-open block so they keep working (owner, 2026-12-22:
     "the HTML animation ... moves right below the title"). Was a copy of the Provider Action Queue table, which read
     as unexplained. OPENF is kept for a study that opens on a copied figure; none does now. */
  var OPENF = {}, OPENM = { audit: '[data-vf-open]' };
  function opener(host) {
    var main = host.querySelector('main.case, main.cl'), key = route().s.toLowerCase(), n = main && CASEN[key]; if (!n || main.querySelector('.vf-open')) return;
    var mh = main.querySelector(':scope > header'), h1 = mh && mh.querySelector('h1'), sub = mh.querySelector('.ar-standfirst, .lede'); if (!h1) return; /* the page's own header, not the deck's copy */
    function E(t, c, p) { var e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; }
    var V = VER ? '?v=' + VER : '';
    if (!document.getElementById('vf-op-css')) { var css = E('style', '', document.head); css.id = 'vf-op-css'; css.textContent =
      '.vf-open{display:flex;flex-direction:column;justify-content:flex-start;gap:clamp(28px,4vh,48px);margin:0 0 clamp(56px,9vh,112px)}' +
      '.vf-open__tx>:last-child{margin-bottom:0}' +
      '.vf-open__v{margin:0;display:flex;justify-content:center}' +
      '.vf-open__st{position:relative;width:100%;flex:none}' +
      '.vf-open__kit{position:absolute;inset:0;background:no-repeat}' +
      '.vf-ill{margin:0 auto clamp(56px,9vh,112px);align-self:center;box-sizing:border-box;max-width:100%;position:relative;overflow:hidden;' +
        '}' + /* square edges (owner, 2026-12-16: "no faded edges"; was a 5% / 6% mask fading each side into the page) */
      '.vf-ill>i{position:absolute;background:no-repeat 0 0/100% 100%}'; }
    /* 1. the opening */
    var op = E('section', 'vf-open'); op.setAttribute('aria-labelledby', h1.id || (h1.id = key + '-title'));
    h1.parentNode.insertBefore(op, h1); var tx = E('div', 'vf-open__tx', op); tx.appendChild(h1); if (sub) tx.appendChild(sub);
    var fig = E('figure', 'vf-open__v', op), st = E('div', 'vf-open__st', fig), box, slots = [];
    var S = SC[n] || [];
    if (S.length) {
      /* side by side at one scale, centred on one line (the scene stacks OptiFlow's two, which left the tagging screen
         too small to read in a column), each at its scene size, a phone with its body */
      var H = 0, X = 24, W = 0, Y = 24; S.forEach(function (s) { var e = (PH[s.k] || s.ph) ? 0.019 * s.r[2] : 0; H = Math.max(H, s.r[3] + 2 * e); W = Math.max(W, s.r[2] + 2 * e); });
      var at = S.map(function (s) { var e = (PH[s.k] || s.ph) ? 0.019 * s.r[2] : 0, p = [X + e, 24 + (H - s.r[3] - 2 * e) / 2 + e]; X += s.r[2] + 2 * e + 64; return p; });
      /* on a phone a row wider than 2:1 stacks instead (OptiFlow's two screens side by side were 129 px tall at 390) */
      var atC = S.map(function (s) { var e = (PH[s.k] || s.ph) ? 0.019 * s.r[2] : 0, p = [24 + (W - s.r[2] - 2 * e) / 2 + e, Y + e]; Y += s.r[3] + 2 * e + 48; return p; });
      var boxR = [0, 0, X - 64 + 24, H + 48], boxC = [0, 0, W + 48, Y - 48 + 24]; box = boxR;
      S.forEach(function (s, i) { var ph = PH[s.k] || s.ph, body = ph ? E('i', 'pscn-phone', st) : null;
        var sp = E('span', 'pscn-slot' + (ph ? ' pscn-ph' : ''), st); sp.setAttribute('data-i', String(i)); sp.setAttribute('data-k', s.k); sp.setAttribute('data-t', s.t); sp.setAttribute('data-at', String(s.at || 0));
        if (s.k === 'pic' || s.k === 'sbl') { sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', s.t); sp.style.backgroundImage = 'url(' + s.src + V + ')'; }
        if (s.k === 'img') { sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', s.t); sp.style.backgroundImage = 'url(assets/vf/pcv3/set3-' + n + '.webp)'; }
        slots.push({ s: s, sp: sp, body: body, at: at[i], atC: atC[i] }); });
    } else if (OVL[n]) {
      box = KIT; var k = E('div', 'vf-open__kit', st); k.setAttribute('role', 'img'); k.setAttribute('aria-label', (SET3[n] || '').split(';')[0] || 'The redesigned kit');
      k.style.backgroundImage = 'url(assets/vf/pcv3/ovl-' + n + '.svg' + V + ')';
    } else if (OPENM[key] && main.querySelector(OPENM[key])) { var mv = main.querySelector(OPENM[key]); st.appendChild(mv); st.style.width = '100%';
    } else { var of = OPENF[key] && [].filter.call(main.querySelectorAll('figure'), function (f) { var c = f.querySelector('figcaption'); return c && c.textContent.indexOf(OPENF[key]) >= 0; })[0];
      if (of) { var cp = of.cloneNode(true); cp.setAttribute('aria-hidden', 'true'); [].forEach.call(cp.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
        var fc = cp.querySelector('figcaption'); if (fc) fc.parentNode.removeChild(fc); cp.style.margin = '0'; st.appendChild(cp); st.style.width = '100%'; } else op.removeChild(fig); }
    /* 2. the room */
    var sb = ILLB[n] || SB[n], ill = E('figure', 'vf-ill'); ill.setAttribute('role', 'img'); ill.setAttribute('aria-label', SET3[n] || '');
    op.parentNode.insertBefore(ill, op.nextSibling);
    ill.style.aspectRatio = (sb[2] - sb[0]) + ' / ' + (sb[3] - sb[1]);
    ill.style.marginLeft = ill.style.marginRight = 'auto'; /* centred: the boards' figure margins outrank a class */
    ['sbl-' + n].concat((ST[n] || []).filter(function (l) { return l[0].charAt(0) !== '~'; }).map(function (l) { return 'st-' + n + '-' + l[0]; })).forEach(function (f) {
      var L = E('i', '', ill); L.setAttribute('aria-hidden', 'true'); L.style.backgroundImage = 'url(assets/vf/pcv3/' + f + '.svg' + V + ')';
      /* the 2880 x 1620 artwork, its 1920 x 1080 composition at BX, BY, shown through the box SB[n] */
      L.style.left = (-(BX + sb[0]) / (sb[2] - sb[0]) * 100) + '%'; L.style.top = (-(BY + sb[1]) / (sb[3] - sb[1]) * 100) + '%';
      L.style.width = (2880 / (sb[2] - sb[0]) * 100) + '%'; L.style.height = (1620 / (sb[3] - sb[1]) * 100) + '%'; });
    /* the visuals' size: the column's width, or on a wide screen what the window leaves under the words */
    function lay() { /* the room: never taller than most of the window, centred (Audit's and OptiFlow's are near square) */
      ill.style.width = innerWidth >= 1024 ? Math.min(op.clientWidth, 0.8 * innerHeight * (sb[2] - sb[0]) / (sb[3] - sb[1])) + 'px' : '';
      if (!box) return; var cw = fig.clientWidth || main.clientWidth, w = cw, col = 0;
      if (slots.length) { col = innerWidth < 768 && boxR[2] / boxR[3] > 2; box = col ? boxC : boxR; }
      if (innerWidth >= 1024) { var y0 = op.getBoundingClientRect().top + scrollY; op.style.minHeight = (innerHeight - y0) + 'px';
        var avail = innerHeight - (st.getBoundingClientRect().top + scrollY) - 40; w = Math.min(cw, Math.max(280, avail) * box[2] / box[3]); } else { op.style.minHeight = '';
        if (!col) w = Math.min(cw, 0.62 * innerHeight * box[2] / box[3]); } /* a tall visual (Specimen's kit) never taller than most of a phone */
      var u = w / box[2]; st.style.width = w + 'px'; st.style.height = box[3] * u + 'px'; st.style.setProperty('--u', String(u));
      var kit = st.querySelector('.vf-open__kit'); if (kit) { kit.style.backgroundSize = 2880 * u + 'px ' + 1620 * u + 'px'; kit.style.backgroundPosition = (-box[0] * u) + 'px ' + (-box[1] * u) + 'px'; }
      slots.forEach(function (o) { var q = o.s.r, sp = o.sp, a = col ? o.atC : o.at, x = a[0] * u, y = a[1] * u;
        sp.style.left = x + 'px'; sp.style.top = y + 'px'; sp.style.width = q[2] * u + 'px'; sp.style.height = q[3] * u + 'px';
        sp.style.setProperty('--s', String(q[2] * u / 1000)); sp.style.borderRadius = o.s.rad * u + 'px';
        if (o.s.k === 'img') { sp.style.backgroundSize = 1920 * u + 'px ' + 1080 * u + 'px'; sp.style.backgroundPosition = (-q[0] * u) + 'px ' + (-q[1] * u) + 'px'; }
        if (o.body) { var bb = 0.012 * q[2] * u, m = 0.007 * q[2] * u, e = bb + m, ph = o.body.style; /* as place() draws the scenes' phones */
          ph.left = x - e + 'px'; ph.top = y - e + 'px'; ph.width = q[2] * u + 2 * e + 'px'; ph.height = q[3] * u + 2 * e + 'px'; ph.borderWidth = m + 'px'; ph.borderRadius = o.s.rad * u + e + 'px'; } }); }
    lay(); addEventListener('resize', lay); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
    /* only while it is on screen */
    if (slots.length && 'IntersectionObserver' in window) {
      var anim = function (sp, on) { [].forEach.call(sp.querySelectorAll('iframe'), function (f) { try { f.contentDocument.getAnimations().forEach(function (a) { if (on) a.play(); else a.pause(); }); } catch (e) {} }); };
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var sp = e.target; sp.__on = e.isIntersecting;
        if (sp.__on) { slotBuild(sp); anim(sp, true); } else anim(sp, false); slotOn(sp, sp.__on); }); }, { rootMargin: '120px 0px' });
      slots.forEach(function (o) { io.observe(o.sp); });
    }
  }
  /* Phones (2026-12-10, owner's mobile brief: "The case-study layout adapts to mobile. The original design artifacts do
     not."): a wide artifact used to sit in a sideways-scrolling box (SBL's state table, Craigslist's hero comparison,
     the Carry and Audit tables, OptiFlow's pipeline). Below 768px the one artifact in such a box is now laid out at its
     own width and scaled whole to the column: no panning, no crop, same proportions. Since 2026-12-16 this holds at every
     width (owner: "there shouldn't be any reason to scroll left or right on the case study"; OptiFlow's pipeline still
     panned at 768); it does nothing where the artifact already fits. It re-runs when the page width changes or the case study switches between the stage and the full write-up. */
  function fitwide(host) {
    var main = host.querySelector('main.case, main.cl'); if (!main || R.k !== 'case') return;
    var SEL = '.tw, .vf-ba-scroll, .ar-table__wrap, figure.ofd-w';
    function run() {
      var nar = true;
      [].forEach.call(main.querySelectorAll(SEL), function (w) {
        var c = w.firstElementChild;
        if (!c || w.children.length !== 1 || w.closest('.vf-dk')) return;
        if (w.__fw) { c.style.removeProperty('transform'); c.style.removeProperty('transform-origin'); c.style.removeProperty('width'); c.style.removeProperty('min-width'); c.style.removeProperty('height'); w.style.height = ''; w.style.overflowX = ''; w.__fw = 0; }
        if (!nar) return;
        var ws = getComputedStyle(w), bw = w.clientWidth - parseFloat(ws.paddingLeft) - parseFloat(ws.paddingRight), nat = Math.max(c.scrollWidth, c.offsetWidth || 0, c.getBoundingClientRect().width);
        if (!bw || nat <= bw + 1) return;
        /* a diagram with a viewBox scales itself: full column width, height from its own ratio */
        if (c.tagName.toLowerCase() === 'svg' && c.getAttribute('viewBox')) {
          c.style.setProperty('width', '100%', 'important'); c.style.setProperty('min-width', '0', 'important'); c.style.setProperty('height', 'auto', 'important'); w.__fw = 1; return;
        }
        c.style.width = nat + 'px'; nat = Math.max(nat, c.offsetWidth, c.scrollWidth);
        var k = bw / nat;
        /* important: the boards pin .ar-table to transform:none!important */
        c.style.width = nat + 'px'; c.style.setProperty('transform-origin', '0 0', 'important'); c.style.setProperty('transform', 'scale(' + k + ')', 'important');
        w.style.overflowX = 'hidden'; w.style.height = Math.ceil(c.offsetHeight * k) + 'px'; w.__fw = 1;
      });
    }
    var q = 0; function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; run(); }); }
    run();
    try { new MutationObserver(soon).observe(main, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    /* web fonts and late layout change an artifact's own width after the first fit */
    try { document.fonts.ready.then(soon); } catch (e) {}
    try { var ro = new ResizeObserver(soon); [].forEach.call(main.querySelectorAll(SEL), function (w) { if (w.firstElementChild) ro.observe(w.firstElementChild); }); } catch (e) {}
    if (fitwide.off) removeEventListener('resize', fitwide.off);
    fitwide.off = soon; addEventListener('resize', soon);
  }

  /* EACH SLIDE IS ONE WINDOW (owner, 2026-12-22: "the viewport ... needs to represent a slide ... imagine stacking a
     slideshow vertically ... responsive for all devices"). Audit's slides are written short, one idea and one visual
     each; where a slide still runs past the window (a wide table on a short laptop, the build spec on a phone), its
     visuals are scaled down together, whole and centred, until the slide fits, never below 0.6 (0.85 on a phone, so
     its text stays legible); past that the slide is allowed to run long. Measured at every width change and once fonts load. */
  var FITV = { audit: '.au-fig, .au-ba, .au-spec, section.wr, .acc__b > .ar-table__wrap, ol.au-seq' };
  function fitSlides(host) {
    var key = R.k === 'case' ? String(route().s).toLowerCase() : '', sel = FITV[key];
    var main = sel && host.querySelector('main.case'); if (!main) return;
    function run() {
      [].forEach.call(main.querySelectorAll('.vf-sl'), function (sl) {
        var inr = sl.querySelector('.vf-sl__in'); if (!inr) return;
        var vs = [].filter.call(inr.querySelectorAll(sel), function (v) { return !v.parentNode.closest(sel); });
        vs.forEach(function (v) { v.style.removeProperty('transform'); v.style.removeProperty('transform-origin'); v.style.removeProperty('margin-bottom'); });
        var cs = getComputedStyle(sl), avail = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        var total = inr.getBoundingClientRect().height, over = total - avail; if (over <= 1 || !vs.length) return;
        var V = vs.reduce(function (n, v) { return n + v.getBoundingClientRect().height; }, 0); if (!V) return;
        var k = Math.max(innerWidth < 768 ? 0.85 : 0.6, Math.min(1, (V - over) / V)); /* a phone keeps its text legible: 0.85 at most */
        vs.forEach(function (v) { var h = v.getBoundingClientRect().height, mb = parseFloat(getComputedStyle(v).marginBottom) || 0;
          v.style.setProperty('transform-origin', '50% 0', 'important'); v.style.setProperty('transform', 'scale(' + k.toFixed(3) + ')', 'important');
          v.style.setProperty('margin-bottom', (mb - h * (1 - k)).toFixed(1) + 'px', 'important'); });
      });
      /* the animation is the slide after the title (it fills one window of its own, .au-open in the board): its player
         shrinks until the caption, tabs and player fit that window, never below half size; the words keep their size.
         Above 900 only: below that the player's own fit (ap-fit) already scales it to the column. */
      var op = main.querySelector('.vf-open'), pl = op && op.querySelector('.ap');
      if (pl && innerWidth >= 900) {
        pl.style.removeProperty('transform'); pl.style.removeProperty('transform-origin'); pl.style.removeProperty('margin-bottom');
        var ao = pl.closest('.au-open') || op, pr = pl.getBoundingClientRect(), ar = ao.getBoundingClientRect(),
          room = innerHeight - (pr.top - ar.top) - (ar.bottom - pr.bottom), k2 = Math.max(0.5, Math.min(1, room / pr.height));
        if (k2 < 1) { pl.style.setProperty('transform-origin', '50% 0', 'important'); pl.style.setProperty('transform', 'scale(' + k2.toFixed(3) + ')', 'important');
          pl.style.setProperty('margin-bottom', (-pr.height * (1 - k2)).toFixed(1) + 'px', 'important'); }
      }
    }
    var q = 0, lw = innerWidth, lh = innerHeight;
    function soon() { if (q) return; q = setTimeout(function () { q = 0; run(); }, 150); }
    run(); try { document.fonts.ready.then(soon); } catch (e) {}
    setTimeout(run, 600); /* after fitwide's late passes */
    if (fitSlides.off) removeEventListener('resize', fitSlides.off);
    fitSlides.off = function () { if (innerWidth === lw && Math.abs(innerHeight - lh) < 120) return; lw = innerWidth; lh = innerHeight; soon(); };
    addEventListener('resize', fitSlides.off);
  }

  function stages(host) {
    /* Audit's roles deck too (2026-12-09): its Previous / Next was the last click-through deck in a case study */
    if (R.k !== 'case' || !/^(optiflow|audit)$/.test(String(route().s).toLowerCase())) return;
    var main = host.querySelector('main.case'); if (!main) return;
    if (!document.getElementById('vf-st-css')) {
      var st = document.createElement('style'); st.id = 'vf-st-css';
      var P = 'main.case:is(#audit,#optiflow)';
      st.textContent = (
        'P .vf-st__bar{display:none}' +
        'P .vf-st--pin .vf-st__bar,P .vf-st--flat .vf-st__bar{display:flex;align-items:center;gap:8px;margin:0 0 18px;padding:0 0 12px;border-bottom:1px solid var(--border)}' +
        'P .vf-st--flat .vf-st__bar{display:none}' +
        'P .vf-st__steps{display:flex;flex-wrap:wrap;gap:6px 22px;list-style:none;margin:0;padding:0;flex:1}' +
        'P .vf-st__go{all:unset;cursor:pointer;display:inline-flex;gap:8px;align-items:baseline;padding:4px 0;font-family:var(--font-sans);font-size:13px;color:var(--ink-muted);border-bottom:1.5px solid transparent;transition:color .24s ease,border-color .24s ease}' +
        'P .vf-st__go b{font-weight:500;font-size:11px;letter-spacing:.08em;font-variant-numeric:tabular-nums}' +
        'P .vf-st__go:hover{color:var(--ink-secondary)}' +
        'P .vf-st__go[aria-current=step]{color:var(--ink);border-bottom-color:var(--ink)}' +
        'P .vf-st__go:focus-visible,P .vf-st__skip:focus-visible{outline:2px solid var(--focus);outline-offset:3px;border-radius:2px}' +
        'P .vf-st__skip{all:unset;cursor:pointer;font-family:var(--font-sans);font-size:12px;color:var(--ink-muted);white-space:nowrap}' +
        'P .vf-st__skip:hover{color:var(--ink)}' +
        'P .vf-st--pin{position:relative}' +
        'P .vf-st--pin>.vf-st__s{position:sticky;top:var(--vf-st-top,40px)}' +
        'P .vf-st--pin .vf-st__v{display:grid}' +
        'P .vf-st--pin .vf-st__v>.vf-st__i{grid-area:1/1;align-self:start;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .24s ease-out,transform .24s ease-out}' +
        'P .vf-st--pin .vf-st__v>.vf-st__i.is-on{opacity:1;transform:none;pointer-events:auto}' +
        'P .vf-st--pin .vf-st__v>.vf-st__i:not(:first-child){margin-top:0}' +
        'P .vf-st.vf-st--pin .ape__bar{display:none}' +
        'P .vf-st.vf-st--flat .ape__bar{display:none}' +
        'P .vf-st.vf-st--flat .ape__card{display:block}' +
        'P .vf-st.vf-st--flat .ape__card+.ape__card{margin-top:var(--cs-group,28px);padding-top:var(--cs-group,28px);border-top:1px solid var(--border)}' +
        'P .vf-st.vf-st--flat .ape__card .ape__n{opacity:1;transform:none}' +
        'P .vf-st.vf-st--flat .ape__ex{opacity:1}' +
        'P .vf-st.vf-st--flat .ape__flow{transform:none!important}' +
        'P .vf-st--pin .vf-st__f{position:relative;overflow:hidden;margin:0 0 20px;border:1px solid var(--border);border-radius:10px}' +
        'P .vf-st--pin .vf-st__f>figure{position:absolute;left:0;top:0;margin:0;transform-origin:0 0;transition:transform .5s cubic-bezier(.2,.7,.2,1)}' +
        'P .vf-st--pin .vf-st__f>figure>svg{display:block}' +
        'P .vf-st__hl{display:none}' +
        'P .vf-st--pin .vf-st__hl{display:block;position:absolute;pointer-events:none;border:2px solid var(--ink);border-radius:10px;box-shadow:0 0 0 4px rgba(10,10,11,.0);transition:left .5s cubic-bezier(.2,.7,.2,1),top .5s cubic-bezier(.2,.7,.2,1),width .5s cubic-bezier(.2,.7,.2,1),height .5s cubic-bezier(.2,.7,.2,1),opacity .3s}' +
        '@media (prefers-reduced-motion: reduce){P .vf-st--pin .vf-st__v>.vf-st__i,P .vf-st__go,P .vf-st--pin .vf-st__f>figure,P .vf-st--pin .vf-st__hl{transition:none;transform:none}}').replace(/P /g, P + ' ');
      document.head.appendChild(st);
    }
    var rmq = null; try { rmq = matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) {}
    var TOP = 40, list = [];

    function make(anchor, items, labels, label, deck, vis, onset) {
      var w = document.createElement('div'); w.className = 'vf-st vf-st--flat';
      w.setAttribute('role', 'group'); w.setAttribute('aria-label', label);
      var s = document.createElement('div'); s.className = 'vf-st__s';
      var bar = document.createElement('div'); bar.className = 'vf-st__bar';
      var ol = document.createElement('ol'); ol.className = 'vf-st__steps';
      var gos = labels.map(function (t, i) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.className = 'vf-st__go';
        b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = (i < 9 ? '0' : '') + (i + 1); b.lastChild.textContent = t;
        li.appendChild(b); ol.appendChild(li); return b;
      });
      var skip = document.createElement('button'); skip.type = 'button'; skip.className = 'vf-st__skip';
      skip.textContent = 'Skip to next section ↓';
      bar.appendChild(ol); bar.appendChild(skip);
      var v = document.createElement('div'); v.className = 'vf-st__v';
      anchor.parentNode.insertBefore(w, anchor);
      s.appendChild(bar);
      var fr = null; if (vis) { fr = document.createElement('div'); fr.className = 'vf-st__f'; s.appendChild(fr); fr.appendChild(vis); }
      s.appendChild(v); w.appendChild(s);
      if (deck) { deck.classList.add('vf-st__i', 'is-on'); v.appendChild(deck); }
      else items.forEach(function (it) { it.classList.add('vf-st__i'); v.appendChild(it); });
      var o = { w: w, s: s, v: v, fr: fr, vis: vis, onset: onset, items: items, gos: gos, deck: deck, at: -1, step: 0, n: items.length };
      gos.forEach(function (b, i) { b.addEventListener('click', function () { jump(o, i); }); });
      skip.addEventListener('click', function () {
        var nx = w; while (nx && nx !== main && !nx.nextElementSibling) nx = nx.parentElement;
        nx = nx && nx !== main ? nx.nextElementSibling : null; while (nx && !nx.offsetHeight) nx = nx.nextElementSibling;
        var y = w.getBoundingClientRect().bottom + pageYOffset;
        scrollTo({ top: y - TOP, behavior: still() ? 'auto' : 'smooth' });
        var f = nx && (nx.matches('h2,h3,h4,p') ? nx : [].filter.call(nx.querySelectorAll('h2,h3,h4,p'), function (e) { return e.offsetHeight; })[0]) || nx;
        if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) {} }
      });
      /* focus arriving inside an item that is not current brings its step */
      v.addEventListener('focusin', function (e) {
        if (!w.classList.contains('vf-st--pin')) return;
        for (var i = 0; i < items.length; i++) if (items[i].contains(e.target) && i !== o.at) { jump(o, i, true); break; }
      });
      list.push(o); return o;
    }
    function still() { return !!(rmq && rmq.matches); }
    function top0(o) { return o.w.getBoundingClientRect().top + pageYOffset - TOP; }
    function jump(o, i, now) {
      if (!o.w.classList.contains('vf-st--pin')) { var el = o.items[i]; scrollTo({ top: el.getBoundingClientRect().top + pageYOffset - TOP, behavior: still() ? 'auto' : 'smooth' }); return; }
      scrollTo({ top: Math.round(top0(o) + i * o.step + 2), behavior: still() || now ? 'auto' : 'smooth' });
    }
    function set(o, i) {
      if (i === o.at) return; var was = o.at; o.at = i;
      o.gos.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (o.deck) {
        /* through the deck's own controls, so its card runs exactly as before; focus goes back where it was */
        var a = document.activeElement, nx = o.deck.querySelector('[data-ape-next]'), pv = o.deck.querySelector('[data-ape-prev]');
        var d = i - (was < 0 ? 0 : was);
        while (d > 0 && nx && !nx.disabled) { nx.click(); d--; }
        while (d < 0 && pv && !pv.disabled) { pv.click(); d++; }
        if (a && a !== document.body && a.focus) { try { a.focus({ preventScroll: true }); } catch (e) {} }
        else if (document.activeElement && o.deck.contains(document.activeElement)) document.activeElement.blur();
      } else o.items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
      if (o.onset) o.onset(i, o);
    }
    function mode(o) {
      o.w.classList.remove('vf-st--pin'); o.w.classList.add('vf-st--flat'); o.w.style.height = '';
      if (o.fr) { o.fr.style.height = ''; if (o.onset) o.onset(-1, o); }
      o.items.forEach(function (it) { it.classList.remove('is-on'); });
      if (o.deck) o.deck.classList.add('is-on');
      /* never pinned now (owner, 2026-12-15, case studies back to scrollable pages): OptiFlow's roles and tickets, and
         Audit's roles, stack at their natural height at every width, as phones and reduced motion always had them */
      if (true || innerWidth < 1024 || still()) return;
      o.w.classList.remove('vf-st--flat'); o.w.classList.add('vf-st--pin');
      if (!o.deck) o.items.forEach(function (it, k) { it.classList.toggle('is-on', k === Math.max(o.at, 0)); });
      if (o.fr) { var room = innerHeight - TOP - 24 - (o.s.offsetHeight - o.fr.offsetHeight) - 16; o.fr.style.height = Math.max(0, Math.min(room, 640)) + 'px'; if (room < 360) { o.fr.style.height = ''; o.s.style.height = '99999px'; } }
      var h = o.s.offsetHeight; o.s.style.height = '';
      if (h > innerHeight - TOP - 24) { o.w.classList.remove('vf-st--pin'); o.w.classList.add('vf-st--flat'); o.items.forEach(function (it) { it.classList.remove('is-on'); }); if (o.deck) o.deck.classList.add('is-on'); if (o.fr) { o.fr.style.height = ''; if (o.onset) o.onset(-1, o); } return; }
      if (o.onset) { var a = o.at; o.at = -1; set(o, Math.max(a, 0)); }
      o.step = Math.max(320, Math.round(innerHeight * 0.6));
      o.w.style.height = (h + (o.n - 1) * o.step + Math.round(o.step * 0.4)) + 'px';
    }
    function tick() {
      q = 0;
      if (!main.isConnected) { removeEventListener('scroll', sch); removeEventListener('resize', rs); return; }
      list.forEach(function (o) {
        if (!o.w.classList.contains('vf-st--pin')) { if (o.deck) set(o, o.at < 0 ? 0 : o.at); return; }
        var p = pageYOffset - top0(o);
        set(o, Math.max(0, Math.min(o.n - 1, Math.floor(p / o.step))));
      });
    }
    var q = 0, rq = 0;
    function sch() { if (!q) q = requestAnimationFrame(tick); }
    function rs() { clearTimeout(rq); rq = setTimeout(function () { list.forEach(mode); tick(); }, 150); }

    /* THE PIPELINE HOLDS WHILE ITS THREE PARAGRAPHS ADVANCE (storyboard v2, Figma 1121:1713). The real diagram stays in
       one frame; each paragraph frames the part of it the paragraph is about - the tagging column, the feedback channel
       along the bottom, the validation row with its measured accuracy and the 75% goal - zoomed no further than the
       diagram's own size and outlined, never dimmed. Regions are in the diagram's own units (viewBox 1280 x 1192),
       read off its labels. Phones, reduced motion and short screens: the figure and its paragraphs as before. */
    var ofd = main.querySelector('figure.ofd-w');
    var paras = ofd ? [].filter.call(ofd.parentNode.children, function (e) { return e.matches('p.ar-p') || (e.tagName === 'P' && !e.className); }) : [];
    if (ofd && paras.length === 3 && ofd.querySelector('svg[viewBox]')) {
      var VB = ofd.querySelector('svg').viewBox.baseVal, REG = [[776, 222, 130, 704], [140, 995, 1100, 145], [300, 752, 760, 176]];
      var hl = document.createElement('span'); hl.className = 'vf-st__hl'; hl.setAttribute('aria-hidden', 'true');
      make(paras[0], paras, ['The tagging step', 'The feedback channel', 'Accuracy and the goal'], 'Pipeline', null, ofd, function (i, o) {
        if (i < 0) { ofd.style.transform = ''; ofd.style.width = ''; return; }
        if (hl.parentNode !== o.fr) o.fr.appendChild(hl);
        var fw = o.fr.clientWidth, fh = o.fr.clientHeight, r = REG[i], all = i === 0;
        var k = all ? Math.min(fw / VB.width, fh / VB.height) : Math.min(fw * 0.94 / r[2], fh * 0.8 / r[3], 1.05);
        var cx = all ? VB.width / 2 : r[0] + r[2] / 2, cy = all ? VB.height / 2 : r[1] + r[3] / 2;
        var tx = Math.round(fw / 2 - cx * k), ty = Math.round(fh / 2 - cy * k);
        if (!all) { tx = Math.min(0, Math.max(fw - VB.width * k, tx)); ty = Math.min(0, Math.max(fh - VB.height * k, ty)); }
        ofd.style.width = VB.width + 'px'; ofd.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
        hl.style.left = (tx + (r[0] - 6) * k) + 'px'; hl.style.top = (ty + (r[1] - 6) * k) + 'px';
        hl.style.width = ((r[2] + 12) * k) + 'px'; hl.style.height = ((r[3] + 12) * k) + 'px';
      });
    }
    var deck = main.querySelector('.ape__deck');
    if (deck) {
      var cards = [].slice.call(deck.querySelectorAll('[data-ape-card]'));
      if (cards.length > 1) make(deck, cards, cards.map(function (c) { var n = c.querySelector('.ape__name'); return n ? n.textContent.trim() : ''; }), 'Roles', deck);
    }
    var tks = [].slice.call(main.querySelectorAll('article.tk'));
    if (tks.length > 1 && tks.every(function (t) { return t.parentNode === tks[0].parentNode; })) {
      make(tks[0], tks, tks.map(function (t) { var h = t.querySelector('.tk__t'); return h ? h.textContent.trim() : ''; }), 'Pushback');
    }
    if (!list.length) return;
    list.forEach(mode); tick();
    addEventListener('scroll', sch, { passive: true }); addEventListener('resize', rs);
    if (rmq && rmq.addEventListener) rmq.addEventListener('change', rs);
  }

  /* PROJECT CARDS OPEN THEIR PROJECT (owner, 2026-11-21). In the browser, a neighbour's card still comes forward on
     the first click (the board's own tap); the ACTIVE card - click, Enter or Space - now opens the project. In the
     project list, a desktop / ultrawide index row opens its project; on phones the list is the board's accordion. Destinations are the verified ones the
     board's "View Project" links already carry (tools/vfinal_build.py PROJ). Clicks inside a live PCV stay inside its
     own document, so a prototype's controls never navigate. */
  var DEST = { 'Craigslist Redesign': '#/craigslist', 'Carry': '#/carry', 'Cryptography Explained': '#/encryption',
    'Oncology Specimen Kit': '#/specimen', 'OptiFlow': '#/optiflow', 'Design System Audit': '#/audit',
    'AI Design Governance': './slop-audit.pdf', 'Securities-Based Lending': '#/sbl', 'Scale': 'https://github.com/rockysahooart/underground-mvp' };
  function go(t) {
    var u = DEST[t]; if (!u) return false;
    var a = document.createElement('a'); a.href = u;
    if (/^https?:/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; } else if (/\.pdf$/.test(u)) a.setAttribute('download', '');
    document.body.appendChild(a); a.click(); a.remove(); return true;
  }
  function rowTitle(el) { for (var t in DEST) { if ((el.innerText || el.textContent || '').indexOf(t) >= 0) return t; } return null; }
  function openCards(host) {
    if (R.k !== 'landing') return;
    [].forEach.call(host.querySelectorAll('.spec .hit'), function (b) { b.style.cursor = 'pointer'; });
    host.addEventListener('click', function (e) {
      var hit = e.target.closest && e.target.closest('.spec .hit');
      if (hit && hit.closest('.spec').classList.contains('front')) { if (go(hit.getAttribute('aria-label'))) { e.preventDefault(); e.stopPropagation(); } return; }
      /* desktop / ultrawide index rows open their project; the mobile list keeps the board's own accordion (owner,
         2026-11-21): a row expands in place to the project's card, and only its View Project link navigates */
      var row = e.target.closest && e.target.closest('.vix li button');
      if (row) { var t = rowTitle(row.closest('li') || row); if (t && go(t)) { e.preventDefault(); e.stopPropagation(); } }
    }, true);
    host.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var hit = document.activeElement; if (!hit || !hit.matches('.spec.front .hit')) return;
      if (go(hit.getAttribute('aria-label'))) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* PHONE GUTTER FOR PROJECT CARDS (owner, 2026-11-21). On phones the mobile board scales its wheel to the full
     width, so the widest Project Cards (PCV + Plinth: Cryptography, Specimen, OptiFlow, SBL) reached within 1px of
     the screen edges and read as cut off. One shared rule: the camera is scaled about its own origin so a full-width
     unit keeps a 16px gutter each side - k = (w - 32) / (w - 2) - for every project alike (no per-card offsets). */
  /* PHONE PROJECT GALLERY (owner, 2026-11-23; replaces the phone Orbit carousel, its filter and the All projects
     accordion). The nine projects stack in their order as chapters: the project's own display (PCV on its glass plinth,
     sized by the board's own apply() exactly as when selected, then scaled to one rhythm: the 345px column or 440px
     tall), its title, its subtitle and one CTA named for where it goes. Nothing is rebuilt: the board's elements are
     moved, not copied. Scrolling only; the CTA is the only link; interactive artifacts keep their own input. */
  var PCV3 = { '08': [492, 90, 540, 540], '01': [513, 48, 519, 624], '03': [521, 48, 511, 624], '02': [548, 48, 484, 624],
    '05': [660, 48, 372, 624], '10': [735, 48, 297, 624], '06': [492, 110, 540, 500], '04': [492, 90, 540, 540] };
  function gallery(c) {
    var host = c && c.el, comp = c && c.comp; if (!host || !comp || RG !== 'm' || R.k !== 'landing') return;
    var root = host.querySelector('.root'), st = root && root.querySelector('.stage'), sec = st && st.parentNode;
    if (!st || typeof comp.apply !== 'function') return;
    var order = [].map.call(root.querySelectorAll('.idx > li[data-n]:not([hidden])'), function (li) { return li.getAttribute('data-n'); });
    var sel0 = comp.sel, size = {};
    order.forEach(function (n) {
      var a = st.querySelector('.art[data-n="' + n + '"]'), ld = root.querySelector('.ld[data-n="' + n + '"]');
      if (!a || !ld || !ld.querySelector('a.pc[href]')) return; /* the hidden, unlaunched tenth project has no destination */
      try { comp.sel = n; comp.apply(true, 1); } catch (e) {}
      size[n] = [parseFloat(a.style.width) || a.offsetWidth, parseFloat(a.style.height) || a.offsetHeight];
    });
    try { comp.sel = sel0; comp.apply(true, 1); } catch (e) {}
    /* PROJECTS AS AN ACCORDION (owner, 2026-12-01, mobile only; Figma 873:207617 section 07, card O; replaces the stacked
       chapters). Each project is one row - its number, name and category, and a chevron - all closed at first; a row
       opens into the same chapter as before (the PCV on its glass plinth, the plain-language title, the impact line and
       the CTA). One open at a time: opening a row closes the one before it, tapping it again closes it. Native
       scrolling throughout; a row that opens stays where it was under the finger (an open row above it closes at once,
       and the page keeps its place). Rows are buttons in headings (aria-expanded / aria-controls); the panel is a
       region labelled by its row; a closed panel is display: none, so its live prototype is never built or is paused. */
    var gal = document.createElement('div'); gal.className = 'vf-gal'; gal.id = 'vf-gallery';
    var k = 0, CHEV = '<svg class="vf-av" width="12" height="7" viewBox="0 0 12 7" aria-hidden="true" focusable="false"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    order.forEach(function (n) {
      if (!size[n]) return;
      var a = st.querySelector('.art[data-n="' + n + '"]'), ld = root.querySelector('.ld[data-n="' + n + '"]'),
          h = root.querySelector('.hx[data-n="' + n + '"] h3.pt'), pc = ld.querySelector('a.pc'), href = pc.getAttribute('href') || '',
          li = root.querySelector('.idx > li[data-n="' + n + '"]'), tg = root.querySelector('.hx[data-n="' + n + '"] .tgt');
      var ch = document.createElement('article'); ch.className = 'vf-ch'; ch.setAttribute('data-n', n);
      var hd = document.createElement('h3'); hd.className = 'vf-ah';
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'vf-ab'; bt.id = 'vf-ab-' + n;
      bt.setAttribute('aria-expanded', 'false'); bt.setAttribute('aria-controls', 'vf-ap-' + n);
      bt.innerHTML = '<span class="vf-an"></span><span class="vf-at"><span class="vf-am"></span><span class="vf-ac"></span></span>' + CHEV;
      bt.querySelector('.vf-an').textContent = ('0' + (++k)).slice(-2);
      bt.querySelector('.vf-am').textContent = li ? (li.textContent || '').replace(/^\s*\d+\s*/, '').replace(/\s+/g, ' ').trim() : (h ? h.textContent : '');
      bt.querySelector('.vf-ac').textContent = tg ? tg.textContent.replace(/\s+/g, ' ').trim() : '';
      hd.appendChild(bt); ch.appendChild(hd);
      var pn = document.createElement('div'); pn.className = 'vf-ap'; pn.id = 'vf-ap-' + n; pn.setAttribute('role', 'region'); pn.setAttribute('aria-labelledby', bt.id); pn.hidden = true;
      var inr = document.createElement('div'); inr.className = 'vf-ai'; pn.appendChild(inr);
      var fig = document.createElement('div'); fig.className = 'vf-fig';
      a.style.setProperty('width', size[n][0] + 'px', 'important'); a.style.setProperty('height', size[n][1] + 'px', 'important');
      /* the board marks every artwork but its selected one hidden; in the list that only meant "not selected", and the
         board's live-slot loader treats a hidden ancestor as closed, so live PCVs stayed paused in an open row (owner,
         2026-12-02: Cryptography and Scale frozen, Craigslist never mounted). Whether it shows is the row's job now. */
      a.hidden = false;
      if (PCV3[n]) { fig.classList.add('pcv3'); if (!a.classList.contains('pcv3-art')) fig.style.backgroundImage = 'url(assets/vf/pcv3/scene-' + n + '.jpg)'; }
      fig.appendChild(a); inr.appendChild(fig);
      var q = document.createElement('p'); q.className = 'vf-aq'; q.textContent = MTITLE[n] ? MTITLE[n][1] : (h ? h.textContent.trim() : ''); inr.appendChild(q);
      var lead = ld.querySelector('p.lead'); if (lead) inr.appendChild(lead);
      pc.textContent = /^(#\/|\/texcivic\/)/.test(href) ? 'View case study' : (/\.pdf$/i.test(href) ? 'View project' : 'View experience');
      inr.appendChild(pc);
      ch.appendChild(pn);
      gal.appendChild(ch);
    });
    if (!gal.children.length) return;
    sec.insertBefore(gal, st);
    root.classList.add('vf-gallery');
    var still = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('vf-still'); } catch (e) { return false; } };
    function acc(ch, on, instant) {
      var b = ch.querySelector('.vf-ab'), p = ch.querySelector('.vf-ap'); if ((b.getAttribute('aria-expanded') === 'true') === on) return;
      b.setAttribute('aria-expanded', on ? 'true' : 'false'); ch.classList.toggle('vf-open', on); clearTimeout(p.__t);
      if (on) { var a0 = p.querySelector('.art'); if (a0 && a0.hidden) a0.hidden = false; /* the board may have re-marked it */
        p.hidden = false; fit(); if (instant || still()) p.classList.add('on'); else { void p.offsetHeight; p.classList.add('on'); } }
      else { p.classList.remove('on'); if (instant || still()) p.hidden = true; else p.__t = setTimeout(function () { if (!p.classList.contains('on')) p.hidden = true; }, 220); }
    }
    gal.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.vf-ab'); if (!b) return;
      var ch = b.closest('.vf-ch'), on = b.getAttribute('aria-expanded') !== 'true', t0 = b.getBoundingClientRect().top;
      [].forEach.call(gal.querySelectorAll('.vf-ch.vf-open'), function (o) { if (o !== ch) acc(o, false, true); });
      var t1 = b.getBoundingClientRect().top; if (Math.abs(t1 - t0) > 1) window.scrollBy(0, t1 - t0); /* the tapped row stays under the finger */
      acc(ch, on);
    });

    /* PLINTH-FIRST FIT (owner, 2026-11-24; replaces sizing by the art box, which left the wide plinths 7px from the screen
       edges, past the text, and the phone ones narrow inside it). What reads is the glass plinth, not the art box (larger
       than the art for captures, smaller for phone mock-ups whose art carries transparent padding). So each chapter is
       fitted by its plinth, read from the glass's own layout box (offsets, unaffected by the scale): the plinth fills the
       text column (up to 345px) or stands 440px tall, whichever binds; it is centred on the column by its own centre, and
       its top sits 24px into the figure. The text below starts on the column's edge. Refitted when a slot goes live (the
       glass changes shape) and on resize. */
    var PAD = 24;
    /* PCV v3 SCENES (owner, 2026-12-08; Figma 949:345 'Mobile PCV v3', recomposed from the desktop Set 3 scenes). On
       phones and tablets each project's display is a 3:2 isometric scene with the project's own artwork standing in it,
       front-facing, unfiltered and still live: the board's .art (poster, live prototype or SVG) is moved into the scene's
       slot whole, only scaled to fit, never cropped or restyled. 3:2 replaces the 440px-tall plinth figure so the row,
       the title and the impact line fit on an iPhone SE screen with the artwork (owner brief: title and subtitle visible
       without scrolling). The scene carries its own floor, so no Glass Plinth is seated under it (w05.js). Slots are
       [x, y, w, h] in the 1080 x 720 Figma frame; each matches its artwork's aspect. */
    function fit() { var cs = getComputedStyle(gal), col = gal.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      [].forEach.call(gal.querySelectorAll('.vf-ch'), function (ch) { var n = ch.getAttribute('data-n'), a = ch.querySelector('.art'), f = ch.querySelector('.vf-fig'), g = a.querySelector('.glass');
        var w = size[n][0], h = size[n][1], gl = 0, gt = 0, gw = w, gh = h;
        var ar3 = parseFloat(a.getAttribute('data-ar')) || 1.5, r3 = a.classList.contains('pcv3-art') ? [0, 0, 1080, 1080 / ar3] : PCV3[n]; if (r3) { /* a scene3 artwork is the whole scene */ var u = col / 1080, k3 = Math.min(r3[2] * u / w, r3[3] * u / h);
          a.style.setProperty('--vf-k', k3.toFixed(4));
          a.style.setProperty('--pcv-x', (r3[0] * u + (r3[2] * u - w * k3) / 2).toFixed(1) + 'px');
          a.style.setProperty('--pcv-y', (r3[1] * u + (r3[3] * u - h * k3) / 2).toFixed(1) + 'px');
          f.style.height = Math.round(col * r3[3] / 1080) + 'px'; return; }
        if (g && g.offsetWidth) { gl = g.offsetLeft; gt = g.offsetTop; gw = g.offsetWidth; gh = g.offsetHeight; }
        var k = Math.min(col / gw, 440 / gh);
        a.style.setProperty('--vf-k', k.toFixed(4));
        a.style.setProperty('--vf-tx', (-((gl + gw / 2) - w / 2) * k).toFixed(1) + 'px');
        a.style.setProperty('--vf-ty', (PAD - gt * k).toFixed(1) + 'px');
        f.style.height = Math.round(gh * k + PAD + 36) + 'px'; }); } /* 36px of air between the plinth and its title */
    fit(); window.addEventListener('resize', fit);
    /* Back to Projects: the project that was open is open again */
    try { if (BACK) { var on0 = backY()['acc:' + location.pathname]; var c0 = on0 && gal.querySelector('.vf-ch[data-n="' + on0 + '"]'); if (c0) acc(c0, true, true); } } catch (e) {}
    try { var mo = new MutationObserver(function () { fit(); });
      [].forEach.call(gal.querySelectorAll('.art'), function (a) { mo.observe(a, { attributes: true, attributeFilter: ['class'] }); }); } catch (e) {}
  }

  function phoneGutter(host) {
    var cam = host.querySelector('#vfmcam'), root = host.querySelector('#vfmroot');
    if (!cam || !root) return;
    function f() { var w = root.clientWidth; cam.style.scale = Math.min(1, (w - 32) / (w - 2)).toFixed(4); }
    f(); try { new ResizeObserver(f).observe(root); } catch (e) {}
  }

  /* READING JOURNEY (assets/vf/journeys.js): the short, first-person overview after a case study's masthead. Each
     step's button scrolls to its full section (no hash change: hashes are routes here). Nothing on the page moves. */
  function journey(host) {
    var J = window.VF_JOURNEYS && R.k === 'case' ? window.VF_JOURNEYS[route().s.toLowerCase()] : null;
    var mast = host.querySelector('header.ar-mast');
    if (!J || !mast) return;
    var rmq = false; try { rmq = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var sec = document.createElement('section'); sec.className = 'vf-jr'; sec.setAttribute('aria-labelledby', 'vf-jr-h');
    /* SECOND EDITORIAL PASS (owner, 2026-11-24): no 'The short version' label (the heading stays for screen readers) and
       no paragraphs - each restated a section below. The overview is the six first-person headlines, each leading to
       its section. */
    var h = document.createElement('h2'); h.id = 'vf-jr-h'; h.className = 'vf-jr-h vf-sr'; h.textContent = 'Overview'; sec.appendChild(h);
    var ol = document.createElement('ol'); ol.className = 'vf-jr-l';
    J.steps.forEach(function (st) {
      var li = document.createElement('li');
      var t = document.createElement('h3'); t.className = 'vf-jr-t'; t.textContent = st[0];
      var p = document.createElement('p'); p.className = 'vf-jr-p'; p.textContent = st[1];
      li.appendChild(t);
      /* a target is a selector, or 'text:' + the start of a section's heading (the section itself is the destination);
         a step with no destination of its own has no button (no two buttons go to the same place) */
      var target = !st[2] ? null : (st[2].indexOf('text:') === 0 ? (function (q) {
        var hs = host.querySelectorAll('section.acc > .acc__h, section.pt > .pt__h, .cs-wrap > section h2, section.acc h3, figure');
        for (var i = 0; i < hs.length; i++) if ((hs[i].textContent || '').replace(/\s+/g, ' ').trim().indexOf(q) === 0) return hs[i].closest('section') || hs[i];
        return null; })(st[2].slice(5)) : host.querySelector(st[2]));
      if (target) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'vf-jr-go';
        b.innerHTML = '<span></span><span aria-hidden="true">\u2193</span>'; b.firstChild.textContent = st[3];
        b.addEventListener('click', function () {
          target.scrollIntoView({ behavior: rmq ? 'auto' : 'smooth', block: 'start' });
          var f = target.querySelector('h2,h3,[role=heading]') || target; if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
          try { f.focus({ preventScroll: true }); } catch (e) {}
        });
        li.appendChild(b);
      }
      ol.appendChild(li);
    });
    sec.appendChild(ol);
    mast.parentNode.insertBefore(sec, mast.nextSibling);
  }

  /* THE WORLD, CONTINUED (owner, 2026-11-24, pass 9). The orbit's isometric ground runs on past its own plane across the
     whole Landing, as one environment: the same 54px grid, continued line for line from where the orbit's grid begins to
     fade (the two masks sum to one even ground), then fading outward over about three ring radii; on it, a skeletal city
     of streets, lots and set-back buildings, with a few slow cars (below), each part fainter, lower and (far out) softer
     the further it stands from the orbit, and none behind the header, the introduction, the index, the project copy or the controls. Background only: one static SVG
     drawn once per mount, inside .world so it moves with the exhibit; the projection is measured from the scene itself
     (three probe points), never assumed. Desktop and ultrawide; phones have the gallery; reduced motion is the same
     still picture. */
  function isoWorld(host) {
    if (RG === 'm' || R.k !== 'landing') return;
    var root = host.querySelector('.root'), world = root && root.querySelector('.stage .world'), scene = world && world.querySelector('.scene'),
        grd = scene && scene.querySelector('.grd');
    if (!grd || world.querySelector('.vf-iso')) return;
    var P = scene.offsetWidth, cell = parseFloat(getComputedStyle(grd).backgroundSize) || P / 22;
    function probe(x, y, z) { var m = document.createElement('i'); m.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:0;height:0;transform:translateZ(' + z + 'px)';
      scene.appendChild(m); var r = m.getBoundingClientRect(); scene.removeChild(m); return [r.left, r.top]; }
    var wr = world.getBoundingClientRect(), o = probe(0, 0, 0), px = probe(100, 0, 0), py = probe(0, 100, 0), pz = probe(0, 0, 100);
    var ex = [(px[0] - o[0]) / 100, (px[1] - o[1]) / 100], ey = [(py[0] - o[0]) / 100, (py[1] - o[1]) / 100], ez = [(pz[0] - o[0]) / 100, (pz[1] - o[1]) / 100];
    var rr = root.getBoundingClientRect(), L = rr.left - wr.left, T = -480, W = rr.width, H = world.offsetHeight + 960;
    var O = [o[0] - wr.left - L, o[1] - wr.top - T];
    function pt(x, y, z) { return [O[0] + x * ex[0] + y * ey[0] + z * ez[0], O[1] + x * ex[1] + y * ey[1] + z * ez[1]]; }
    function poly(a) { return a.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    /* THE GRID, MORE PRESENT (owner, 2026-11-24): the ground's lines at 1.2x their alpha (pushed back twice, owner 2026-11-24; was 2x, then 1.4x), on the orbit's own grid and on its
       continuation alike, so the spatial system reads at a glance and the two stay one surface; the grid's own fade-in and
       opacity are untouched */
    if (!grd.__vfLine) { grd.__vfLine = 1; var gb = getComputedStyle(grd).backgroundImage;
      grd.style.backgroundImage = gb.replace(/rgba\(([^,]+),([^,]+),([^,]+),\s*([\d.]+)\)/g, function (m, r, g, b, a) { return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(1, a * 1.2).toFixed(3) + ')'; }); }
    /* colours from the scene itself, so either theme reads true */
    function css(sel, prop) { var e = scene.querySelector(sel); return e ? getComputedStyle(e)[prop] : ''; }
    var line = (getComputedStyle(grd).backgroundImage.match(/rgba?\([^)]*\)/) || ['rgba(230,228,223,.11)'])[0],
        fL = css('.bx .fl', 'backgroundColor') || '#181818', fR = css('.bx .fr', 'backgroundColor') || '#111112', fT = css('.bx .tp', 'backgroundColor') || '#232322',
        edge = (line.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]*\)/, 'rgb($1,$2,$3)'));
    var C = pt(P / 2, P / 2, 0), Rr = P / 2, ky = Math.hypot(ex[0] + ey[0], ex[1] + ey[1]) / Math.SQRT2; /* the plane circle's vertical squash */
    var kx = Math.hypot(ex[0] - ey[0], ex[1] - ey[1]) / Math.SQRT2;
    /* the text columns stay clear of prisms (their rects, in this layer's coordinates, with a margin) */
    var keep = [].map.call(root.querySelectorAll('.lc, .idx, .n9more, .pns, .stage .pg, .r6nav, .stage > .art:not([hidden])'), function (e) { var r = e.getBoundingClientRect(); return r.width ? [r.left - wr.left - L - 40, r.top - wr.top - T - 40, r.right - wr.left - L + 40, r.bottom - wr.top - T + 40] : null; }).filter(Boolean);
    keep.push([-1e4, -1e4, 1e5, (root.querySelector('.lc') ? root.querySelector('.lc').getBoundingClientRect().top - wr.top - T - 24 : 140 - T)]); /* the header band */
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    /* A SKELETAL CITY (owner, 2026-11-24). The ground is laid out as a street lattice: lots of 4 x 4 cells with one-cell
       streets between them, so kerbs meet at real intersections; the orbit stands in an open plaza. Each lot is drawn as
       its kerb outline, and holds a podium, a pair or a cluster of set-back buildings (or stands empty), as hairline
       wireframes over faces barely off the ground colour; lower, fainter and softer with distance. Streets lead: two lots in
       five stand open. The orbit's plaza is the city's centre: a ring road runs round it, every avenue ends on it, and its
       own kerb frames the plinth. Visible at a glance in open space (owner, 2026-11-24): structure strongest by the orbit,
       falling away steeply (to the power 1.6-1.8) towards the edges, and veiled behind content (below). */
    var S = 5, Pc = Math.round(P / cell), N = Math.ceil(3.2 * Rr / cell / S) + 1, lots = [], blocks = [];
    function off(bb) { return bb[2] < 0 || bb[0] > W || bb[3] < 0 || bb[1] > H; }
    function hits(bb) { return bb[2] < 0 || bb[0] > W || bb[3] < 0 || bb[1] > H || keep.some(function (k) { return bb[0] < k[2] && bb[2] > k[0] && bb[1] < k[3] && bb[3] > k[1]; }); }
    function box(x, y, w, d, h) { var q = [pt(x, y, h), pt(x + w, y, h), pt(x, y + d, 0), pt(x + w, y + d, 0), pt(x, y + d, h), pt(x + w, y, 0)];
      return [Math.min.apply(0, q.map(function (v) { return v[0]; })), Math.min.apply(0, q.map(function (v) { return v[1]; })), Math.max.apply(0, q.map(function (v) { return v[0]; })), Math.max.apply(0, q.map(function (v) { return v[1]; }))]; }
    for (var ai = -N; ai <= N + Pc / S; ai++) for (var aj = -N; aj <= N + Pc / S; aj++) {
      var li = ai * S, lj = aj * S; /* lot cells li..li+3, street at li+4 */
      if (li + 4 > -1 && li < Pc + 1 && lj + 4 > -1 && lj < Pc + 1) continue; /* the plaza */
      var lx = li * cell, ly = lj * cell, ls = 4 * cell, d = Math.hypot(lx + ls / 2 - P / 2, ly + ls / 2 - P / 2) / Rr;
      if (d > 3.1) continue;
      var u = Math.max(0, Math.min(1, (d - 1.05) / 2.05)), lb = box(lx, ly, ls, ls, 0);
      if (off(lb)) continue;
      lots.push({ x: lx, y: ly, u: u });
      var r = rnd(), sb = 0.3 * cell, parts;
      /* INTENTIONAL BLOCKS (owner, 2026-11-24, spatial pass). About a lot in three stands open; the rest take one of four
         forms - a tower on a low podium, a stepped pair, a terrace of three, or a low pavilion - so heights vary within a
         block and between blocks instead of repeating flat slabs. Heights swell gently by district (a slow wave round
         the plaza) and fall with distance. No block stands behind the copy, the navigation, the controls or the featured
         display: those keep real negative space (the lots and streets still run beneath them, veiled). */
      var dist2 = 0.75 + 0.35 * Math.sin(Math.atan2(ly + 2 * cell - P / 2, lx + 2 * cell - P / 2) * 3 + 0.7);
      if (r < 0.34) parts = [];                                                                         /* open */
      else if (r < 0.56) parts = [[0, 0, 4, 4, 0.35, [[1, 1, 2, 2, 1.3 + rnd() * 1.3]]]];               /* tower on podium */
      else if (r < 0.78) parts = rnd() < 0.5 ? [[0, 0, 2, 4, 1.1 + rnd() * 0.8], [2, 0, 2, 4, 0.5 + rnd() * 0.4]] /* stepped pair */
                                             : [[0, 0, 4, 2, 1.1 + rnd() * 0.8], [0, 2, 4, 2, 0.5 + rnd() * 0.4]];
      else if (r < 0.92) parts = [[0, 0, 4, 1.25, 0.6 + rnd() * 0.3], [0, 1.4, 4, 1.25, 0.8 + rnd() * 0.4], [0, 2.8, 4, 1.2, 0.5 + rnd() * 0.3]]; /* terrace */
      else parts = [[0.5, 0.5, 3, 3, 0.3]];                                                              /* pavilion */
      parts.forEach(function (q) {
        var k = (1 - 0.5 * u) * dist2;
        var x = lx + q[0] * cell + sb, y = ly + q[1] * cell + sb, w = q[2] * cell - 2 * sb, dp = q[3] * cell - 2 * sb, h = q[4] * cell * k;
        var bb = box(x, y, w, dp, h), sub = (q[5] || []).map(function (s) { var sx = lx + s[0] * cell, sy = ly + s[1] * cell, sw = s[2] * cell, sd = s[3] * cell;
          return { x: sx, y: sy, w: sw, d: sd, h: s[4] * cell * k, u: u }; });
        sub.forEach(function (s) { var b2 = box(s.x, s.y, s.w, s.d, s.h); bb = [Math.min(bb[0], b2[0]), Math.min(bb[1], b2[1]), Math.max(bb[2], b2[2]), Math.max(bb[3], b2[3])]; });
        if (!off(bb) && !hits(bb)) blocks.push({ x: x, y: y, w: w, d: dp, h: h, u: u, sub: sub });
      });
    }
    /* back to front, exactly: for footprints that never overlap, A must be drawn before B when it lies wholly on B's far
       side in x or in y; a topological order of that relation (not a sort key) keeps every occlusion right */
    (function () { var rest = blocks.slice(), out = [];
      function behind(a, b) { return a.x + a.w <= b.x + 1e-6 || a.y + a.d <= b.y + 1e-6; }
      while (rest.length) { var k = 0;
        for (var i = 0; i < rest.length; i++) { var ok = true; for (var j = 0; j < rest.length; j++) if (j !== i && behind(rest[j], rest[i]) && !behind(rest[i], rest[j])) { ok = false; break; } if (ok) { k = i; break; } }
        out.push(rest.splice(k, 1)[0]); }
      blocks = out; })();
    /* SOLID FORMS (owner, 2026-11-24): every face opaque - top, left and right planes mixed from the ground colour
       towards the ink, the top most lit (dark theme) or least shaded (light theme), each a step apart - so blocks occlude
       one another and no hidden edge shows. Distance fades the shading back into the ground colour, never into
       transparency; each visible face keeps the city's hairline. */
    var ui = [].map.call(root.querySelectorAll('.lc, .idx, .n9more, .pns, .stage .pg, .r6nav, .stage > .art:not([hidden]), .orbs .orb[style*="opacity: 1"]'), function (e) { var r = e.getBoundingClientRect(); return r.width ? [r.left - wr.left - L, r.top - wr.top - T, r.width, r.height] : null; }).filter(Boolean);
    var hb = root.querySelector('.lc') ? root.querySelector('.lc').getBoundingClientRect().top - wr.top - T - 24 : 140 - T;
    ui.push([-40, -40, W + 80, hb + 40]);
    function rgb(c) { var m = (c || '').match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; }
    var bgc = (function () { var els = [root, host, document.body, document.documentElement];
      for (var i = 0; i < els.length; i++) { var c = getComputedStyle(els[i]).backgroundColor, m = c.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return rgb(c); } return [10, 10, 11]; })();
    var inkc = rgb(edge), darkT = (bgc[0] + bgc[1] + bgc[2]) / 3 < 128;
    function mix(k) { return 'rgb(' + bgc.map(function (v, i) { return Math.round(v + (inkc[i] - v) * k); }).join(',') + ')'; }
    var SH = darkT ? { t: 0.032, l: 0.02, r: 0.011, e: 0.035 } : { t: 0.008, l: 0.024, r: 0.04, e: 0.055 }; /* one material with the Orbit's own city (owner, 2026-11-24, third pass): nearest roofs ~17 and sides ~14 / ~12 on a ground of 10, matching the board's own towers (14 / 13 / 11), falling away with distance; edges dimmer still */
    /* FALLOFF BY VALUE (owner, 2026-11-24; replaces the masked veil and the far blur): near the copy, the navigation, the
       controls and the featured display, every surface's shading is pulled towards the ground colour - still opaque,
       still dimensional - reaching full strength only ~220px clear of them. No transparency, blur or overlay. */
    var uiR = ui.map(function (r) { return [r[0], r[1], r[0] + r[2], r[1] + r[3]]; });
    function near(px, py) { var d = 1e9; uiR.forEach(function (r) { var dx = Math.max(r[0] - px, 0, px - r[2]), dy = Math.max(r[1] - py, 0, py - r[3]); d = Math.min(d, Math.hypot(dx, dy)); });
      return 0.15 + 0.85 * Math.pow(Math.max(0, Math.min(1, d / 220)), 1.2); }
    function prism(b) {
      var x = b.x, y = b.y, w = b.w, d = b.d, h = b.h, c0 = pt(x + w / 2, y + d / 2, h / 2), f = Math.pow(1 - b.u, 1.4) * near(c0[0], c0[1]);
      var top = [pt(x, y, h), pt(x + w, y, h), pt(x + w, y + d, h), pt(x, y + d, h)],
          left = [pt(x, y + d, 0), pt(x + w, y + d, 0), pt(x + w, y + d, h), pt(x, y + d, h)],
          right = [pt(x + w, y, 0), pt(x + w, y + d, 0), pt(x + w, y + d, h), pt(x + w, y, h)];
      var so = (SH.e * f + 0.03).toFixed(3);
      return '<polygon points="' + poly(left) + '" fill="' + mix(SH.l * f + 0.01) + '" stroke-opacity="' + so + '"/>' +
        '<polygon points="' + poly(right) + '" fill="' + mix(SH.r * f + 0.01) + '" stroke-opacity="' + so + '"/>' +
        '<polygon points="' + poly(top) + '" fill="' + mix(SH.t * f + 0.01) + '" stroke-opacity="' + (SH.e * 1.3 * f + 0.03).toFixed(3) + '"/>';
    }
    /* lots carry a faint ground tone of their own, so the streets between them read as continuous channels */
    var kerbs = lots.map(function (l) { var s = 4 * cell, c1 = pt(l.x + s / 2, l.y + s / 2, 0), f = Math.pow(1 - l.u, 1.6) * near(c1[0], c1[1]); return '<polygon points="' + poly([pt(l.x, l.y, 0), pt(l.x + s, l.y, 0), pt(l.x + s, l.y + s, 0), pt(l.x, l.y + s, 0)]) + '" fill="' + mix((darkT ? 0.01 : 0.016) * f) + '" stroke-opacity="' + (0.15 * (0.8 * f + 0.03)).toFixed(3) + '"/>'; }).join('');
    /* STREETS AS ROUTES (cell units; centre lines at 5k + 4.5, intersections where two meet). A segment is one block long;
       it is drivable where it is not inside the plaza, stands within 2.5 ring radii and is clear of the copy and controls.
       Consecutive drivable segments along one street make a run; the cars and the tram use only runs. */
    var Z = Math.ceil(3.2 * Rr / cell / S) + 1, runs = [], PL = Pc + 2; /* plaza interior 0..PL; ring road centres -0.5, PL + 0.5 */
    function cp(ax, c, s) { return ax ? pt(c * cell, s * cell, 0) : pt(s * cell, c * cell, 0); } /* ax 0: street along x at y = c */
    function okSeg(ax, c, s) { var m = s + 2.5, inP = c > 0 && c < PL && m > 0 && m < PL; if (inP) return false;
      var X = ax ? c : m, Y = ax ? m : c; if (Math.hypot(X * cell - P / 2, Y * cell - P / 2) / Rr > 2.5) return false;
      var a = cp(ax, c, s), b = cp(ax, c, s + 5); return !hits([Math.min(a[0], b[0]) - 14, Math.min(a[1], b[1]) - 14, Math.max(a[0], b[0]) + 14, Math.max(a[1], b[1]) + 14]); }
    for (var ax0 = 0; ax0 < 2; ax0++) for (var k0 = -Z; k0 <= Z + Pc / S; k0++) {
      var c0 = S * k0 + 4.5, cur = null;
      for (var s0 = -Z; s0 <= Z + Pc / S; s0++) { var ss = S * s0 + 4.5;
        if (okSeg(ax0, c0, ss)) { if (!cur) { cur = { ax: ax0, c: c0, p: [ss] }; runs.push(cur); } cur.p.push(ss + 5); } else cur = null; }
    }
    runs = runs.filter(function (r) { return r.p.length >= 3; });
    function dist(r) { var m = r.p[Math.floor(r.p.length / 2)], X = r.ax ? r.c : m, Y = r.ax ? m : r.c; return Math.hypot(X * cell - P / 2, Y * cell - P / 2) / Rr; }
    /* the tram: the longest run on the plaza's front ring road (or, failing that, the longest near the plaza) */
    var tramRun = runs.filter(function (r) { return r.c === PL + 0.5; }).sort(function (a, b) { return b.p.length - a.p.length; })[0] ||
      runs.slice().sort(function (a, b) { return (b.p.length - dist(b)) - (a.p.length - dist(a)); })[0] || null;
    var plaza = '<polygon points="' + poly([pt(0, 0, 0), pt(PL * cell, 0, 0), pt(PL * cell, PL * cell, 0), pt(0, PL * cell, 0)]) + '" opacity=".5"/>';
    /* the plaza joins the city: where each avenue meets the ring road, a short path runs on into the plaza */
    for (var av = 4.5; av < PL; av += S) [[av, 0, av, 1.6], [av, PL, av, PL - 1.6], [0, av, 1.6, av], [PL, av, PL - 1.6, av]].forEach(function (q) {
      var a = pt(q[0] * cell, q[1] * cell, 0), b = pt(q[2] * cell, q[3] * cell, 0);
      plaza += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke-dasharray="2 5" opacity=".6"/>'; });
    /* ROAD MARKINGS: a dashed centre line on each block-length segment, broken at every intersection, and a short stop
       line across each approaching lane exactly where the cars halt (0.55 cell before the crossing's centre), on the
       streets nearest the plaza; all in the plane's own projection, so they lie on the grid */
    function seg(ax, c0, s0, c1, s1) { var a = cp(ax, c0, s0), b = cp(ax, c1, s1); return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>'; }
    var lanes = '', stops = '';
    runs.filter(function (r) { return r !== tramRun && dist(r) < 1.9; }).forEach(function (r) {
      var op = (0.5 * (1 - (dist(r) - 1) / 0.9)).toFixed(3), L1 = '', S1 = '';
      for (var i = 0; i + 1 < r.p.length; i++) L1 += seg(r.ax, r.c, r.p[i] + 0.6, r.c, r.p[i + 1] - 0.6);
      r.p.forEach(function (ip, i) {
        [1, -1].forEach(function (dir) { var s = ip - 0.55 * dir, side = 0.5 * dir * (r.ax ? -1 : 1);
          if ((dir > 0 && i === 0) || (dir < 0 && i === r.p.length - 1)) return; /* no approach from outside the run */
          S1 += seg(r.ax, r.c + 0.04 * Math.sign(side), s, r.c + side * 0.9, s); });
      });
      lanes += '<g opacity="' + op + '">' + L1 + '</g>'; stops += '<g opacity="' + op + '">' + S1 + '</g>';
    });
    var rails = '', stations = [];
    if (tramRun) {
      var tp = tramRun.p; [-0.13, 0.13].forEach(function (o) { var a = cp(tramRun.ax, tramRun.c + o, tp[0]), b = cp(tramRun.ax, tramRun.c + o, tp[tp.length - 1]);
        rails += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>'; });
      /* stations mid-block at either end and in the middle: a platform along the kerb and a low open shelter */
      [0, Math.floor((tp.length - 2) / 2), tp.length - 2].filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (i) {
        var s = tp[i] + 2.5, side = tramRun.c - 0.36, L0 = s - 0.8, L1 = s + 0.8;
        function q(c, sv, z) { return tramRun.ax ? pt(c * cell, sv * cell, z * cell) : pt(sv * cell, c * cell, z * cell); }
        stations.push(s);
        rails += '<polygon points="' + poly([q(side, L0, 0), q(side, L1, 0), q(side - 0.24, L1, 0), q(side - 0.24, L0, 0)]) + '"/>' +
          '<polygon points="' + poly([q(side - 0.2, s - 0.4, 0.22), q(side - 0.2, s + 0.4, 0.22), q(side - 0.05, s + 0.4, 0.22), q(side - 0.05, s - 0.4, 0.22)]) + '"/>' +
          '<line x1="' + q(side - 0.2, s - 0.4, 0)[0].toFixed(1) + '" y1="' + q(side - 0.2, s - 0.4, 0)[1].toFixed(1) + '" x2="' + q(side - 0.2, s - 0.4, 0.22)[0].toFixed(1) + '" y2="' + q(side - 0.2, s - 0.4, 0.22)[1].toFixed(1) + '"/>' +
          '<line x1="' + q(side - 0.2, s + 0.4, 0)[0].toFixed(1) + '" y1="' + q(side - 0.2, s + 0.4, 0)[1].toFixed(1) + '" x2="' + q(side - 0.2, s + 0.4, 0.22)[0].toFixed(1) + '" y2="' + q(side - 0.2, s + 0.4, 0.22)[1].toFixed(1) + '"/>';
      });
    }
    function form(b) { return prism(b) + (b.sub || []).map(prism).join(''); } /* a tower draws over its own podium */
    var far = blocks.filter(function (b) { return b.u >= 0.55; }).map(form).join(''), nearB = blocks.filter(function (b) { return b.u < 0.55; }).map(form).join('');
    /* THE VEIL (owner, 2026-11-24): the city is secondary everywhere content sits. Behind the copy, the header, the
       controls and the featured display its contrast falls away softly (blurred dark shapes in the layer's own mask,
       ~85% down at the centre of each, no visible edge), so it reads fully only in open space. Vehicles keep off those
       areas altogether (their runs avoid them). */
    var veil = '<g filter="url(#vf-iso-v)" fill="#000" fill-opacity=".85">' + ui.map(function (r) { return '<rect x="' + (r[0] - 24).toFixed(0) + '" y="' + (r[1] - 24).toFixed(0) + '" width="' + (r[2] + 48).toFixed(0) + '" height="' + (r[3] + 48).toFixed(0) + '" rx="40"/>'; }).join('') + '</g>';
    /* the grid: a pattern in the plane's own axes, origin on the scene's, so every line continues one of the orbit's */
    var mtx = [ex[0], ex[1], ey[0], ey[1], O[0], O[1]].map(function (v) { return +v.toFixed(5); }).join(' ');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' +
      '<defs><pattern id="vf-iso-g" width="' + cell + '" height="' + cell + '" patternUnits="userSpaceOnUse" patternTransform="matrix(' + mtx + ')">' +
      '<path d="M0 0H' + cell + 'M0 0V' + cell + '" stroke="' + line + '" stroke-width="' + (1 / Math.max(kx, ky)).toFixed(3) + '" fill="none"/></pattern>' +
      '<filter id="vf-iso-b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".9"/></filter>' +
      '<filter id="vf-iso-v" filterUnits="userSpaceOnUse" x="-200" y="-200" width="' + (W + 400) + '" height="' + (H + 400) + '"><feGaussianBlur stdDeviation="36"/></filter>' +
      '<radialGradient id="vf-iso-m" gradientUnits="userSpaceOnUse" cx="' + C[0].toFixed(1) + '" cy="' + C[1].toFixed(1) + '" r="' + (3.2 * Rr * kx).toFixed(1) + '" gradientTransform="translate(' + C[0].toFixed(1) + ' ' + C[1].toFixed(1) + ') scale(1 ' + (ky / kx).toFixed(4) + ') translate(' + (-C[0]).toFixed(1) + ' ' + (-C[1]).toFixed(1) + ')">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="' + (0.55 / 3.2).toFixed(4) + '" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="' + (1 / 3.2).toFixed(4) + '" stop-color="#fff" stop-opacity="1"/><stop offset="' + (1.8 / 3.2).toFixed(4) + '" stop-color="#fff" stop-opacity=".4"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="vf-iso-k" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#vf-iso-m)"/></mask>' +
      '<mask id="vf-iso-k2" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + veil + '</mask></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#vf-iso-g)" opacity="' + (getComputedStyle(grd).opacity || 0.23) + '" mask="url(#vf-iso-k)"/>' +
      '<g mask="url(#vf-iso-k)"><g stroke="' + edge + '" stroke-width="1">' + kerbs + '</g><g fill="none" stroke="' + edge + '" stroke-opacity=".12" stroke-width="1">' + plaza + '</g>' +
      '<g stroke="' + edge + '" stroke-opacity=".08" stroke-width="1" stroke-dasharray="3 7">' + lanes + '</g>' +
      '<g stroke="' + edge + '" stroke-opacity=".1" stroke-width="1.2">' + stops + '</g>' +
      '<g fill="' + fT + '" fill-opacity=".15" stroke="' + edge + '" stroke-opacity=".12" stroke-width="1">' + rails + '</g></g>' +
      '</svg>';
    /* the buildings sit above the vehicles (a block hides a car behind it; a car in front never reaches up into the block
       standing behind it), in a second drawing with its own defs: the veil, and the far blocks' softening */
    var svgB = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false" style="position:absolute;left:0;top:0">' +
      '<defs><filter id="vf-iso-b2" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".7"/></filter>' +
      '<filter id="vf-iso-v2" filterUnits="userSpaceOnUse" x="-200" y="-200" width="' + (W + 400) + '" height="' + (H + 400) + '"><feGaussianBlur stdDeviation="36"/></filter>' +
      '<mask id="vf-iso-k3" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + veil.replace('vf-iso-v)', 'vf-iso-v2)') + '</mask></defs>' +
      '<g stroke="' + edge + '" stroke-width="1" stroke-linejoin="round">' + far + nearB + '</g></svg>';
    var lay = document.createElement('div'); lay.className = 'vf-iso'; lay.setAttribute('aria-hidden', 'true');
    lay.style.cssText = 'position:absolute;left:' + L.toFixed(1) + 'px;top:' + T + 'px;width:' + W + 'px;height:' + H + 'px;pointer-events:none;z-index:0;opacity:0;transition:opacity 1.2s ease';
    requestAnimationFrame(function () { requestAnimationFrame(function () { lay.style.opacity = '1'; }); });
    lay.innerHTML = svg + '<div class="vf-veh" style="position:absolute;left:0;top:0;width:0;height:0"></div>' + svgB; world.insertBefore(lay, world.firstChild);
    var veh = lay.querySelector('.vf-veh');
    /* TRAFFIC AND TRANSIT (owner, 2026-11-24). Miniature solid vehicles on the street runs above, one small loop for all:
       a car keeps to its lane, eases off towards each intersection, stops there when its stop sign says so or when cross
       traffic or the tram is at the crossing, waits for it to clear, then pulls away; it follows the car ahead at a gap, and
       leaves its run at the end to reappear later on another. The tram shuttles its own street between three stations:
       it brakes into each, dwells for boarding, accelerates out, and slows for a car still in a crossing; cars give way to
       it. Each vehicle keeps its own pace and pauses, so nothing moves in unison. Transform and opacity writes only, a few
       per frame; the loop stops with the page hidden or the Landing gone; none of it for reduced motion. */
    var rm = false; try { rm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (rm || !runs.length) return;
    var carRuns = runs.filter(function (r) { return r !== tramRun && dist(r) < 2.2; });
    if (!carRuns.length) return;
    function shape(ax, len, wid, hgt) { /* a box centred on its own base, drawn in the plane's projection */
      var hl = len / 2, hw = wid / 2, A = ax ? [hw, hl] : [hl, hw], o = pt(0, 0, 0);
      function q(x, y, z) { var v = pt(x * cell, y * cell, z * cell); return (v[0] - o[0]).toFixed(1) + ',' + (v[1] - o[1]).toFixed(1); }
      return '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible">' +
        '<g stroke="' + edge + '" stroke-opacity=".35" stroke-width="1" stroke-linejoin="round">' +
        '<polygon fill="' + mix(darkT ? 0.12 : 0.16) + '" points="' + [q(-A[0], A[1], 0), q(A[0], A[1], 0), q(A[0], A[1], hgt), q(-A[0], A[1], hgt)].join(' ') + '"/>' +
        '<polygon fill="' + mix(darkT ? 0.08 : 0.22) + '" points="' + [q(A[0], -A[1], 0), q(A[0], A[1], 0), q(A[0], A[1], hgt), q(A[0], -A[1], hgt)].join(' ') + '"/>' +
        '<polygon fill="' + mix(darkT ? 0.18 : 0.06) + '" points="' + [q(-A[0], -A[1], hgt), q(A[0], -A[1], hgt), q(A[0], A[1], hgt), q(-A[0], A[1], hgt)].join(' ') + '"/></g></svg>'; }
    function el(html) { var e = document.createElement('i'); e.className = 'vf-car'; e.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;will-change:transform,opacity'; e.innerHTML = html; veh.appendChild(e); return e; }
    function xy(ax, c, s) { return ax ? [c, s] : [s, c]; }
    function fade(X, Y) { var d = Math.hypot(X * cell - P / 2, Y * cell - P / 2) / Rr; return Math.max(0, Math.min(1, (2.3 - d) / 1.2)); }
    var V = [], tram = null;
    function spawn(v) { var r = carRuns[Math.floor(rnd() * carRuns.length)], dir = rnd() < 0.5 ? 1 : -1;
      v.r = r; v.dir = dir; v.s = dir > 0 ? r.p[0] : r.p[r.p.length - 1]; v.v = 0.3; v.st = 'go'; v.w = 0; v.stop = {}; v.vmax = 0.75 + rnd() * 0.45;
      if (v.ax !== r.ax) { v.e.innerHTML = shape(r.ax, 0.5, 0.26, 0.12).replace(/^<svg/, '<svg'); v.e2 = v.e.firstChild; v.ax = r.ax; } v.off = rnd() * 3; }
    for (var n = 0; n < 9; n++) { var v = { e: el(''), ax: -1, hidden: n * 1.7 + rnd() * 3 }; spawn(v); V.push(v); }
    if (tramRun) { tram = { e: el(shape(tramRun.ax, 1.5, 0.34, 0.2)), r: tramRun, s: stations[0] || tramRun.p[0], dir: 1, v: 0, st: 'dwell', w: 2 + rnd() * 2, tgt: 1, tram: 1 }; }
    function lane(v) { return v.tram ? 0 : 0.22 * v.dir * (v.r.ax ? -1 : 1); }
    function pos(v) { return xy(v.r.ax, v.r.c + lane(v), v.s); }
    function busy(X, Y, rad, self) { /* anyone but self within rad cells of a point */
      return V.concat(tram ? [tram] : []).some(function (o) { if (o === self || o.hidden > 0) return false; var q = pos(o), d = Math.hypot(q[0] - X, q[1] - Y);
        return d < 0.45 || (d < rad && o.v > 0.05); }); } /* in the crossing, or moving towards it: two waiting at the line never hold each other */
    function step(v, dt) {
      var r = v.r, p = r.p, ahead = null, dmin = 1e9;
      for (var i = 0; i < p.length; i++) { var d = (p[i] - v.s) * v.dir; if (d > 0.05 && d < dmin) { dmin = d; ahead = p[i]; } }
      var vt = v.vmax, I = ahead !== null ? xy(r.ax, r.c, ahead) : null;
      if (v.st === 'wait') { v.w -= dt; if (v.w <= 0 && !busy(I[0], I[1], v.tram ? 0.9 : 1.15, v) && !(tram && !v.tram && tramAt(I))) { v.st = 'go'; v.stop[ahead] = 'done'; } v.v = 0; return; }
      if (I && v.stop[ahead] === undefined && dmin < 2.6) /* decide at the approach: stop sign, cross traffic or the tram */
        v.stop[ahead] = (rnd() < 0.4 || busy(I[0], I[1], 1.6, v) || (tram && tramAt(I))) ? 'stop' : 'roll';
      if (I && v.stop[ahead] === 'stop') { var dl = Math.max(0, dmin - 0.55); vt = Math.min(vt, Math.sqrt(2 * 0.9 * dl));
        if (dl < 0.04 && v.v < 0.08) { v.st = 'wait'; v.w = 0.5 + rnd() * 1.4; v.v = 0; return; } }
      if (I && v.stop[ahead] === 'roll' && dmin < 1.6) vt = Math.min(vt, 0.45 + 0.35 * dmin); /* ease through */
      V.forEach(function (o) { if (o !== v && o.hidden <= 0 && o.r === r && o.dir === v.dir) { var g = (o.s - v.s) * v.dir; if (g > 0 && g < 1.6) vt = Math.min(vt, Math.max(0, (g - 0.75) * 1.2)); } });
      v.v += Math.max(-1.1 * dt, Math.min(0.55 * dt, vt - v.v)); /* gentle acceleration, firmer braking */
      v.s += v.v * v.dir * dt;
    }
    function tramAt(I) { var q = pos(tram), d = Math.hypot(q[0] - I[0], q[1] - I[1]); return d < 0.9 || (d < 2.4 && tram.st === 'go'); } /* a moving tram near the crossing, or one standing in it */
    function stepTram(dt) {
      var t = tram, goal = stations.length ? stations[t.tgt] : t.r.p[t.tgt ? t.r.p.length - 1 : 0];
      if (t.st === 'dwell') { t.w -= dt; if (t.w <= 0) { t.st = 'go'; } return; }
      var d = (goal - t.s) * t.dir; if (d < 0) { t.dir = -t.dir; d = -d; }
      var vt = Math.min(0.9, Math.sqrt(2 * 0.45 * Math.max(0, d)));
      t.r.p.forEach(function (ip) { var e = (ip - t.s) * t.dir; if (e > 0 && e < 1.4) { var I = xy(t.r.ax, t.r.c, ip); if (busy(I[0], I[1], 0.7, t)) vt = Math.min(vt, Math.max(0, e - 0.9)); } });
      t.v += Math.max(-0.8 * dt, Math.min(0.35 * dt, vt - t.v)); t.s += t.v * t.dir * dt;
      if (d < 0.03 && t.v < 0.05) { t.v = 0; t.st = 'dwell'; t.w = 2.6 + rnd() * 1.8; /* boarding */
        if (stations.length > 1) { var nx = t.tgt + (t.fwd === -1 ? -1 : 1); if (nx < 0 || nx >= stations.length) { t.fwd = -(t.fwd || 1); nx = t.tgt + t.fwd; } else t.fwd = t.fwd || 1; t.tgt = nx; t.dir = (stations[nx] - t.s) > 0 ? 1 : -1; } }
    }
    function draw(v) { var q = pos(v), sp = pt(q[0] * cell, q[1] * cell, 0), r = v.r, ends = Math.min((v.s - r.p[0]), (r.p[r.p.length - 1] - v.s));
      var a = (v.tram ? 0.28 : 0.22) * fade(q[0], q[1]) * Math.max(0, Math.min(1, ends / 1.2));
      v.e.style.transform = 'translate(' + sp[0].toFixed(1) + 'px,' + sp[1].toFixed(1) + 'px)'; v.e.style.opacity = a.toFixed(3); }
    var last = 0;
    function frame(ts) {
      if (!lay.isConnected) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
      V.forEach(function (v) {
        if (v.hidden > 0) { v.hidden -= dt; v.e.style.opacity = '0'; return; }
        step(v, dt);
        var p = v.r.p; if (v.s < p[0] - 0.01 || v.s > p[p.length - 1] + 0.01) { v.hidden = 2 + rnd() * 6; spawn(v); return; }
        draw(v);
      });
      if (tram) { stepTram(dt); draw(tram); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* BACKLIT HEADLINE (owner, 2026-11-24). Light shining through the letters from behind, where the pointer is: two copies of
     the headline sit exactly over it (aria-hidden, no pointer events), each with a radial light field clipped to the
     glyphs (background-clip: text), so the light exists only inside the letterforms - cobalt / periwinkle / violet with
     a near-white source - and the second, lightly blurred, lets a soft halo escape just past the letter edges near the
     source. Entering blooms the light outward and lets it settle; leaving fades it. One rAF-throttled pointer handler
     writes two custom properties. Desktop pointers only (hover + fine), never for reduced motion or touch. CSS in
     index.html (#vf .vf-bl).
     OFF (owner, 2026-12-09: "remove the cursor interaction when the cursor goes over title text on the landing page"):
     the Landing no longer calls it, so the headline stays still under the pointer; the function and its CSS are kept. */
  function heroLight(host) {
    if (RG === 'm' || R.k !== 'landing') return;
    var fine = false, rm = false;
    try { fine = matchMedia('(hover: hover) and (pointer: fine)').matches; rm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var h = host.querySelector('.lc h1.h1'); if (!fine || rm || !h || h.querySelector('.vf-bl')) return;
    var root = host.querySelector('.root');
    ['vf-bl vf-bl--far', 'vf-bl vf-bl--halo', 'vf-bl vf-bl--core'].forEach(function (c) { /* far glow, near halo, then the light in the letters on top */
      var s = document.createElement('span'); s.className = c; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = h.innerHTML.replace(/<span class="vf-bl[\s\S]*$/, ''); h.appendChild(s);
    });
    h.classList.add('vf-blh');
    var G = Element.prototype.__vfRect || Element.prototype.getBoundingClientRect, raf = 0, px = 0, py = 0, dirty = false;
    /* strength (bl) and reach (blr) are eased here, in the same frame loop as the position, so the bloom and the fades work
       in every browser (no animated custom properties needed) */
    var bl = 0, blT = 0, blr = 190, t0 = 0, on = false;
    function ease(x) { return 1 - Math.pow(1 - x, 3); }
    function frame(now) {
      raf = 0;
      if (dirty) { dirty = false; var r = G.call(h), z = (root && root.__vfz) || 1;
        h.style.setProperty('--mx', ((px - r.left) / z).toFixed(1) + 'px'); h.style.setProperty('--my', ((py - r.top) / z).toFixed(1) + 'px'); }
      bl += (blT - bl) * (on ? 0.16 : 0.09); if (Math.abs(blT - bl) < 0.004) bl = blT;
      if (on && t0) { var k = (now - t0) / 1100; blr = k >= 1 ? 190 : (k < 0.45 ? 30 + 270 * ease(k / 0.45) : 300 - 110 * ease((k - 0.45) / 0.55)); }
      h.style.setProperty('--bl', bl.toFixed(3)); h.style.setProperty('--blr', blr.toFixed(1) + 'px');
      if (dirty || bl !== blT || (on && t0 && now - t0 < 1100)) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function move(e) { px = e.clientX; py = e.clientY; dirty = true; kick(); }
    h.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      on = true; blT = 1; t0 = performance.now(); move(e); });
    h.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') move(e); });
    h.addEventListener('pointerleave', function () { on = false; blT = 0; t0 = 0; kick(); });
  }

  /* RETIRED 2026-12-09 (see ONE ACCORDION PER CASE STUDY, below): fold() is kept for rollback but no longer called.
     SKIM FIRST, DEPTH ON REQUEST (owner, 2026-11-24, pass 7). Each case study reads in a minute: the short version (above),
     then every section's heading and lede, the evidence (figures, working prototypes, decks, crops), what I did, the
     decisions (moves, rules, notes) and the closing line stay in view. The supporting prose between them - further
     paragraphs, ticket logs, story write-ups, tables, test notes, the glossary - folds into a native disclosure in place,
     its own sub-heading as the label where it has one. Nothing is removed, reworded or reordered; find-in-page opens a
     fold; the short version's links still land on their sections. */
  /* EVIDENCE LABELS (owner, 2026-11-24, credibility pass). Every headline figure on a case study says what kind of number
     it is, read from its own "How this is calculated" text: Projected (the case the design makes; not measured), Modelled
     (a calculation over stated assumptions), Estimate (a cost range or amount at risk), From testing (observed in the
     project's own testing), By design (true of the design by construction), Internally reported (measured, from the
     team's own written reports, not reproduced), Initiative result (measured for a wider program the design was part of;
     owner's evidence interview, 2026-12-09), Scope (a count true of the work itself), Design target (what a spec was
     written toward, never measured). The figures are also set smaller, so a
     projection no longer reads as a result. Nothing else about them changes. */
  var EVID = { carry: ['From testing', 'From testing', 'From testing'], optiflow: ['Internally reported', 'Internally reported', 'By design'],
    audit: ['Scope', 'Scope', 'Design target'], specimen: ['Internally reported', 'Initiative result', 'Projected'] };
  function evidence(host) {
    var E = EVID[route().s.toLowerCase()]; if (!E) return;
    [].forEach.call(host.querySelectorAll('.bim'), function (bim) {
      [].forEach.call(bim.querySelectorAll('.bim__item'), function (it, i) {
        if (!E[i] || it.querySelector('.vf-ev')) return;
        var s = document.createElement('span'); s.className = 'vf-ev vf-ev--' + E[i].toLowerCase().replace(/\s+/g, '-'); s.textContent = E[i];
        it.appendChild(s); /* after the figure and its caption, as plain text (2026-12-11; was a pill above the figure) */
      });
    });
  }

  /* scrolling figures (wide tables, the OptiFlow document walk) are reachable and announced: keyboard users can focus
     them and scroll with the arrow keys; the name comes from the figure's own caption or heading */
  function a11yCase(host) {
    [].forEach.call(host.querySelectorAll('.ar-table__wrap, .ofd-w, .vf-ba-scroll'), function (e) {
      if (e.hasAttribute('data-vf-scroll')) return;
      e.setAttribute('data-vf-scroll', ''); if (!e.hasAttribute('tabindex')) e.setAttribute('tabindex', '0');
      if (!e.getAttribute('role')) e.setAttribute('role', 'region');
      if (!e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')) {
        var f = e.closest('figure'), c = f && f.querySelector('figcaption'), h = !c && e.closest('section') && e.closest('section').querySelector('h2, h3');
        e.setAttribute('aria-label', ((c || h) ? (c || h).textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : 'Figure') + ' (scrollable)');
      }
    });
  }

  function fold(host) {
    var KEEP = 'figure, section.ar-demo, section.acc, .ape__deck, .sk-crops, .sk-cfg, .cs-did, .cs-move, .ar-end, .au-rule, ' +
      '.ts-turn, .pair, .cmp, .mount, .pv__embed, .scr, .hero, .lfx, .vf-jr, details';
    var MEDIA = 'iframe, img, video, canvas, picture, .cu-embed';
    function words(e) { return (e.textContent || '').trim().split(/\s+/).length; }
    function keeps(e) {
      if (/^H2$/.test(e.tagName)) return true;
      if (e.matches(KEEP)) return true;
      return !e.matches('article.pp, article.tk, .us') && !!e.querySelector(MEDIA);
    }
    function wrap(run, body) {
      if (!run.length) return;
      var n = 0; run.forEach(function (e) { n += words(e); });
      if (n < 15) return; /* a sentence: not worth a click (second pass, owner, 2026-11-24: was 30, 60 on the long-form pages) */
      var d = document.createElement('details'); d.className = 'vf-fold';
      var s = document.createElement('summary');
      if (/^H[34]$/.test(run[0].tagName)) { s.appendChild(run.shift()); } else { var l = document.createElement('span'); l.className = 'vf-fold-l'; l.textContent = 'More detail'; s.appendChild(l); }
      d.appendChild(s); body.insertBefore(d, run[0] || null);
      run.forEach(function (e) { d.appendChild(e); });
    }
    [].forEach.call(host.querySelectorAll('.acc__b, .pt__b, section.sec, .pair'), function (body) {
      /* an accordion section's header already carries its title and one-line lede, so its body keeps no second lede
         (second pass, owner, 2026-11-24); the long-form pages keep their first paragraph as the section's lede */
      var kids = [].slice.call(body.children), run = [], lede = body.matches('.acc__b') || !!body.querySelector(':scope > .acc__lede');
      kids.forEach(function (e, i) {
        var keep = keeps(e);
        if (!keep && e.matches('p.kk')) keep = true; /* the section's kicker */
        else if (!keep && !lede && /^P$/.test(e.tagName)) { keep = true; lede = true; } /* the first paragraph is the lede */
        if (!keep && /^H[34]$/.test(e.tagName) && kids[i + 1] && keeps(kids[i + 1])) keep = true; /* it labels evidence */
        if (!keep && kids[i - 1] && /:\s*$/.test(kids[i - 1].textContent || '') && keeps(kids[i - 1]) !== false && !run.length && i > 0) keep = true; /* a lede ending in a colon keeps what it introduces */
        if (keep) { wrap(run, body); run = []; } else run.push(e);
      });
      wrap(run, body);
    });
    [].forEach.call(host.querySelectorAll('section.gloss'), function (g) {
      var h = g.querySelector('.gloss__h'); if (!h || g.querySelector('details.vf-fold')) return;
      var d = document.createElement('details'); d.className = 'vf-fold vf-fold--gloss'; var s = document.createElement('summary');
      var rest = [].slice.call(g.children).filter(function (e) { return e !== h; });
      s.appendChild(h); d.appendChild(s); rest.forEach(function (e) { d.appendChild(e); }); g.appendChild(d);
    });
  }

  /* ONE ACCORDION PER CASE STUDY (owner's Case Study Redesign Addendum, 2026-12-09; replaces SKIM FIRST, DEPTH ON
     REQUEST above: fold() is no longer called and stays for rollback). The story reads fully expanded by scrolling. The
     boards' own disclosures - each figure's "How this was measured" note (details.bim__how), Craigslist's notes
     (details.vf-more) and the collapsible section headers (button.acc__h) - are opened and made static, the summary kept
     as the note's label, so the hiring-manager FAQ at the foot of the page (faq, below) is the one accordion. Working
     prototypes keep their own controls. */
  function expand(host) {
    var LIVE = '.ar-demo, .cu, .ofw, .ap, .wfx, .cu-embed, iframe';
    [].forEach.call(host.querySelectorAll('details'), function (d) {
      if (d.closest(LIVE)) return;
      var div = document.createElement('div'), s = d.querySelector(':scope > summary');
      div.className = (d.className + ' vf-static').trim();
      if (s) { var l = document.createElement('div'); l.className = 'vf-static-l'; while (s.firstChild) l.appendChild(s.firstChild); div.appendChild(l); d.removeChild(s); }
      while (d.firstChild) div.appendChild(d.firstChild);
      d.parentNode.replaceChild(div, d);
    });
    [].forEach.call(host.querySelectorAll('section.acc > button.acc__h'), function (b) {
      var h = document.createElement('div'), sec = b.parentNode, body = sec.querySelector(':scope > .acc__b');
      h.className = b.className; while (b.firstChild) h.appendChild(b.firstChild);
      [].forEach.call(h.querySelectorAll('.acc__ico'), function (i) { i.parentNode.removeChild(i); });
      sec.replaceChild(h, b); sec.classList.add('acc--static'); sec.setAttribute('data-open', '1');
      if (body) { body.hidden = false; body.removeAttribute('inert'); }
    });
    /* THE HEADLINE FIGURES STAND STILL, SIDE BY SIDE (scroll-driven case study brief, 2026-12-09). The boards turn their
       three figures in one grid cell (bim-turn). Once the first figure's "How this was measured" note was opened above,
       that hidden note set the cell's height for all three: about 500px of empty hero under every figure. The three now
       stand together, unanimated (nothing moves on its own in a case study), and the note follows them at full width,
       open. No figure, label or word changes. */
    /* WIDER CASE STUDIES (owner, 2026-12-09: "make the case study wider by 25%"). The boards' three tracks - reading
       measure 40rem, wide 60rem, full 78rem - each grow by a quarter, so every artifact, figure and section on the wide
       track runs 1200px instead of 960px; paragraphs keep their own character limit, so line length does not grow with
       them. Below 1700px the outermost track is given up first, so a laptop screen gets the full 1200px wide track
       rather than a share of both. The boards' five-phase control, which sat 668px left of centre, moves out with the
       column: its full list from 1640px, its numbers only (each name kept for assistive tech) from 1200px, and below
       that its own button at the foot of the screen, as before. */
    if (!document.getElementById('vf-wide-css')) {
      var sw = document.createElement('style'); sw.id = 'vf-wide-css';
      sw.textContent = '.root .cs5 .ar{--ar-measure:50rem;--ar-wide:75rem;--ar-full:97.5rem}@media (max-width:1700px){.root .cs5 .ar{--ar-full:75rem}}' +
        /* where the numbers-only control sits in the gutter, the column stops 90px short of each edge so the two never meet */
        '@media (min-width:1200px) and (max-width:1639px){.root .cs5 .ar{--ar-wide:min(75rem,calc(100vw - 180px));--ar-full:var(--ar-wide)}}' +
        '@media (min-width:1640px){.root .cs5 :is(#carry,#optiflow,#audit,#specimen) .pnav{left:max(20px,calc(50vw - 600px - 210px))}}' +
        '@media (min-width:1200px) and (max-width:1639px){.root .cs5 :is(#carry,#optiflow,#audit,#specimen) .pnav{left:16px}.root .cs5 :is(#carry,#optiflow,#audit,#specimen) .pnav__l{width:auto}.root .cs5 :is(#carry,#optiflow,#audit,#specimen) .pnav__t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}';
      document.head.appendChild(sw);
    }
    if (!document.getElementById('vf-bim-css')) {
      var st = document.createElement('style'); st.id = 'vf-bim-css';
      st.textContent = '.root .cs5 .ar .bim.vf-bim{grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:24px 40px;align-items:start}' +
        '.root .cs5 .ar .bim.vf-bim>.bim__item{grid-area:auto;opacity:1;visibility:visible;animation:none}' +
        '.root .cs5 .ar .bim.vf-bim>.vf-bim-how{grid-column:1/-1;margin:4px 0 0}' +
        '@media (min-width:768px){.root .cs5 .ar .bim.vf-bim .vf-bim-how .bim__howbody{max-width:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 40px}.root .cs5 .ar .bim.vf-bim .vf-bim-how .bim__howbody p{margin:0}}' +
        '@media (max-width:767px){.root .cs5 .ar .bim.vf-bim{grid-template-columns:minmax(0,1fr)}}';
      document.head.appendChild(st);
    }
    [].forEach.call(host.querySelectorAll('.bim'), function (bim) {
      if (bim.classList.contains('vf-bim')) return;
      var items = bim.querySelectorAll(':scope > .bim__item'); bim.style.setProperty('--n', items.length);
      [].forEach.call(items, function (it) { [].forEach.call(it.querySelectorAll('.bim__how'), function (h) { h.classList.add('vf-bim-how'); bim.appendChild(h); }); });
      bim.classList.add('vf-bim');
    });
  }

  /* QUESTIONS A HIRING MANAGER MIGHT ASK (owner's Case Study Redesign Addendum, 2026-12-09; Figma bPL6MGssvoxu8FVo2wGaRU,
     page 1110:2). The last section of every case study and its only accordion: twelve questions in three groups, each a
     disclosure button in a heading, any number open at once. An answer is two or three first-person sentences from
     assets/vf/faq.js, then one visual read off this page: the element is located before the FAQ exists, copied when
     the answer first opens, made inert and shown whole, scaled down to a compact height (never cropped), with View
     larger opening the copy at full size in a modal dialog. Panels open over 220ms (height and opacity); reduced motion
     opens them at once. Collapsed panels are visibility:hidden, so nothing inside them is reachable by Tab or read. */
  function faq(host) {
    var F = window.VF_FAQ, key = route().s.toLowerCase(), A = F && F[key], wrap = host.querySelector('.cs-wrap');
    if (!A || !wrap || wrap.querySelector('.vf-faq')) return;
    var src = A.map(function (a) { var v = a[1], m = v && host.querySelectorAll(v.s)[v.i || 0]; return m ? { el: m, c: v.c } : null; });
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function copy(i) {
      var c = src[i].el.cloneNode(true);
      [c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function (n) {
        ['id', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'for', 'name', 'tabindex'].forEach(function (a) { n.removeAttribute(a); });
      });
      [].forEach.call(c.querySelectorAll('script, iframe'), function (n) { n.parentNode.removeChild(n); });
      /* a lazy image the reader has not scrolled to yet is still empty: the copy loads at once */
      [c].concat([].slice.call(c.querySelectorAll('img'))).forEach(function (m) { if (m.tagName === 'IMG') { m.loading = 'eager'; if (m.currentSrc) m.src = m.currentSrc; } });
      c.style.margin = '0'; return c;
    }
    /* a copy is laid out at its original's width (so it wraps exactly as on the page), then scaled to fit */
    function fit(box, stage, c, w, maxH) {
      c.style.width = w + 'px'; stage.style.width = w + 'px'; stage.style.transform = '';
      var h = c.offsetHeight || 1, k = Math.min(1, (box.clientWidth || w) / w, maxH ? maxH / h : 1);
      stage.style.transform = k < 1 ? 'scale(' + k.toFixed(4) + ')' : ''; box.style.height = Math.ceil(h * k) + 'px';
    }
    function widthOf(i, box) { return src[i].el.getBoundingClientRect().width || box.clientWidth || 800; }
    var sec = el('section', 'vf-faq'); sec.setAttribute('aria-labelledby', 'vf-faq-h');
    var hd = el('header', 'vf-faq-hd'), h2 = el('h2', 'vf-faq-h', 'Questions about this project'); h2.id = 'vf-faq-h'; /* the heading never names hiring managers (owner, 2026-12-09) */
    hd.appendChild(h2); hd.appendChild(el('p', 'vf-faq-sub', 'Twelve answers covering the problem, my decisions, the work I delivered, and what changed.'));
    sec.appendChild(hd);
    var dlg = el('dialog', 'vf-faq-dlg'); dlg.setAttribute('aria-label', 'Supporting visual, full size');
    var dlgBar = el('div', 'vf-faq-dlg-bar'), dlgCap = el('p', 'vf-faq-dlg-cap'), dlgX = el('button', 'vf-faq-dlg-x', 'Close'), dlgBody = el('div', 'vf-faq-dlg-b');
    dlgX.type = 'button'; dlgBar.appendChild(dlgCap); dlgBar.appendChild(dlgX); dlg.appendChild(dlgBar); dlg.appendChild(dlgBody);
    dlgX.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { dlgBody.textContent = ''; });
    function large(i) {
      var box = el('div', 'vf-faq-v'), stage = el('div', 'vf-faq-vs'), c = copy(i);
      box.setAttribute('inert', ''); box.setAttribute('aria-hidden', 'true'); stage.appendChild(c); box.appendChild(stage);
      dlgCap.textContent = src[i].c; dlgBody.textContent = ''; dlgBody.appendChild(box); dlg.showModal();
      fit(box, stage, c, widthOf(i, box), 0);
    }
    var built = [], items = [];
    function build(i, pi) {
      if (built[i]) return; built[i] = true;
      if (!src[i]) return;
      var fig = el('figure', 'vf-faq-f'), box = el('div', 'vf-faq-v'), stage = el('div', 'vf-faq-vs'), c = copy(i);
      box.setAttribute('inert', ''); box.setAttribute('aria-hidden', 'true'); stage.appendChild(c); box.appendChild(stage); fig.appendChild(box);
      var cap = el('figcaption', 'vf-faq-c'), ct = el('span', 'vf-faq-ct', src[i].c); cap.appendChild(ct);
      var alt = src[i].el.tagName === 'IMG' ? src[i].el.alt : ''; if (alt) cap.appendChild(el('span', 'vf-sr', ' ' + alt));
      var big = el('button', 'vf-faq-big'); big.type = 'button'; big.innerHTML = '<span>View larger</span><span aria-hidden="true">↗</span>';
      big.setAttribute('aria-label', 'View larger: ' + src[i].c); big.addEventListener('click', function () { large(i); });
      cap.appendChild(big); fig.appendChild(cap); pi.appendChild(fig);
      var f = function () { fit(box, stage, c, widthOf(i, box), innerWidth < 600 ? 300 : 420); };
      items[i] = f; f(); [].forEach.call(c.querySelectorAll('img'), function (m) { if (!m.complete) m.addEventListener('load', f); });
    }
    F.groups.forEach(function (g) {
      var gw = el('div', 'vf-faq-g'), gl = el('h3', 'vf-faq-gl', g[0]), ol = el('ol', 'vf-faq-l');
      gw.appendChild(gl); gw.appendChild(ol); sec.appendChild(gw);
      for (var i = g[1]; i < g[2]; i++) (function (i) {
        var li = el('li', 'vf-faq-i'), q = el('h4', 'vf-faq-q'), b = el('button', 'vf-faq-b'), id = 'vf-faq-' + (i + 1);
        b.type = 'button'; b.id = id + '-b'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id + '-p');
        var n = el('span', 'vf-faq-n', (i < 9 ? '0' : '') + (i + 1)); n.setAttribute('aria-hidden', 'true');
        b.appendChild(n); b.appendChild(el('span', 'vf-faq-qt', F.questions[i])); var ic = el('span', 'vf-faq-ic'); ic.setAttribute('aria-hidden', 'true'); b.appendChild(ic);
        q.appendChild(b); li.appendChild(q);
        var p = el('div', 'vf-faq-p'), pi = el('div', 'vf-faq-pi'); p.id = id + '-p'; p.setAttribute('role', 'region'); p.setAttribute('aria-labelledby', id + '-b');
        pi.appendChild(el('p', 'vf-faq-a', A[i][0])); p.appendChild(pi); li.appendChild(p); ol.appendChild(li);
        b.addEventListener('click', function () {
          var open = b.getAttribute('aria-expanded') !== 'true';
          if (open) build(i, pi);
          b.setAttribute('aria-expanded', String(open)); li.classList.toggle('is-open', open);
        });
      })(i);
    });
    sec.appendChild(dlg);
    wrap.appendChild(sec);
    var q = 0; addEventListener('resize', function () { if (q) return; q = requestAnimationFrame(function () { q = 0; items.forEach(function (f) { if (f) f(); }); }); });
  }

  /* MOBILE LIST ACCORDION, CARD CENTRING (owner, 2026-11-21). The board sizes each expanded card and pins it to the
     left of the text column, some with a built-in offset, so cards sat 0-21px left of the column and none centred.
     One shared rule: the visible plane of the open card (.gp, or the card itself) is centred in the column the title
     and description use, measured on the card, applied with translate only (no reflow, no per-project numbers). */
  function accCentre(host) {
    var idx = host.querySelector('section.idx'); if (!idx) return;
    function f() {
      [].forEach.call(idx.querySelectorAll('.xp.on .xpv'), function (xv) {
        var xf = xv.querySelector('.xpf'); if (!xf) return;
        xf.style.translate = '';
        var g = xf.querySelector('.gp') || xf.firstElementChild || xf, r = g.getBoundingClientRect(), v = xv.getBoundingClientRect();
        if (!r.width) return;
        var c0 = v.left + parseFloat(getComputedStyle(xv).paddingLeft), cw = v.right - c0;
        xf.style.translate = Math.round(c0 + (cw - r.width) / 2 - r.left) + 'px 0';
      });
    }
    new MutationObserver(function () { requestAnimationFrame(f); }).observe(idx, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    try { new ResizeObserver(function () { requestAnimationFrame(f); }).observe(idx); } catch (e) {}
  }

  /* EDITORIAL CHIPS WITHOUT EMOJI (owner, 2026-11-22; Iris). The case studies' review chips and constraint lists
     (.tk__m, .rcv) tagged each source with an emoji (engineer, clipboard, clinician...). The words already name the
     source, so the pictograms are removed from those two components only; prototypes and demos are untouched. */
  function chips(host) {
    var EMO = /(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}](?:\u200D[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])*\uFE0F?)\s*/gu;
    [].forEach.call(host.querySelectorAll('.tk__m, .rcv b, .rcv li'), function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { if (EMO.test(n.nodeValue)) { EMO.lastIndex = 0; n.nodeValue = n.nodeValue.replace(EMO, ''); } EMO.lastIndex = 0; }
    });
  }

  /* VFINAL2 FRAME FIT (owner, 2026-11-22). The VFINAL2 desktop and ultrawide boards are exact pixel compositions
     (1440 and 2560 wide). They are shown whole at every width of their range by zooming the board to the viewport
     width (CSS zoom keeps layout and the boards' own measurements consistent; a transform would not), centred.
     Phones use the fluid m board as designed. */
  function vf2Fit(host) {
    var root = host.querySelector('.root'); if (!root || !/^VF2-/.test(board(R.k, RG)) || RG === 'm') return;
    var W = parseFloat(root.style.width) || root.offsetWidth;
    /* the board's stage (isometric scene, orbit, PCV on its plinth) is one frame tall (900 desktop / 1440 ultrawide),
       measured before any zoom. Scaling by width alone pushed it past the fold on any viewport wider than the board's
       ratio (1920x1080: a 1200px stage, the wheel below the screen, the cards floating over nothing). Same rule as the
       Loading frame (11 §4): min(vw / W, vh / H), the board centred. */
    var st = root.querySelector('.stage'), H = st ? st.offsetHeight : 0;
    /* ...and the browsing controls must be inside that height too (owner, 2026-11-22): the board's vf2-align layer rests
       the pager and arrows 100px under the exhibit, past its own 900px stage (the canvas board ran on below). The fitted
       height is therefore the lowest essential control - arrows, counter, index, Show all, the active CTA - read from the
       board's live geometry in its own px, plus 32px; the approved positions are untouched, only the scale follows. */
    var ESS = '.stage .pg, .stage .r6nav, .lc .idx, .lc .n9more, .pns a.pc';
    /* ULTRAWIDE: THE ORBIT LIFTED AS ONE UNIT (owner, 2026-11-23). The board moves its whole scene per exhibit (--r5dy), and
       for the tall phone exhibits the ring's front arc and its front node reach board y ~1560 - the bottom of the fitted
       view - while ~210px stood empty between the header and the displays. From 2304px wide the whole scene (world,
       plinths, displays, cards, arc, labels, arrows, counter) rises by one constant 118 board px, which centres its full
       extent (displays' top ~325 to the arc's lowest point ~1580) between the header (112) and the view's bottom (1558).
       The board keeps re-anchoring its own --r5dy (three layers aim the display at the header line), so the lift is added
       after it, in the same translate (CSS --vf-lift, tools/vfinal_build.py), never fed back into its measurements. The
       fit measures the unlifted extent, so the scale is exactly what it was. Desktop and phones are unaffected. */
    var stg1 = root.querySelector('.stage'), SD = 0;
    function lift() { SD = document.documentElement.clientWidth >= 2304 ? 118 : 0; root.style.setProperty('--vf-lift', SD + 'px'); }
    lift();
    var hmax = 0; /* the tallest extent seen: the index grows as the active project passes 04; never pulse back */
    function extent() { var rr = root.getBoundingClientRect(), m = Math.max(H, hmax);
      [].forEach.call(root.querySelectorAll(ESS), function (e) { var r = e.getBoundingClientRect(); if (r.width && r.height) m = Math.max(m, r.bottom - rr.top + 32 + (stg1 && stg1.contains(e) ? SD : 0)); });
      hmax = m; return m; }
    /* the text floors (max(board px, floor / --vfz)) make the column taller as the scale drops, which lowers the scale
       again: iterate to a fixed point (converges in two or three steps) so the controls are never a few px under */
    function f() { var z0 = 0; lift();
      for (var it = 0; it < 6; it++) {
        var vw = document.documentElement.clientWidth, z = vw / W, Hc = H ? extent() : 0;
        if (Hc) z = Math.min(z, window.innerHeight / Hc);
        z = Math.max(0.4, Math.min(1.4, z)); root.style.zoom = z.toFixed(4); root.__vfz = +z.toFixed(4); root.style.setProperty('--vfz', z.toFixed(4));
        if (Math.abs(z - z0) < 0.001) break; z0 = z;
      }
      navPos(z); }
    /* ORBIT ARROWS IN THE INFORMATION COLUMN (owner, 2026-11-24; replaces the pair either side of the orbit, which
       replaced the pair centred under the exhibit). Previous and next sit together, left-aligned, above the project's
       number, title and description: placed at the information column's own top-left (measured live, board px), and the
       column's copy steps down by one arrow plus 24px (CSS in tools/vfinal_build.py reads --vf-nx / --vf-ny / --vf-ns).
       One position for every project, inside the fitted height. The target never renders under 46 screen px, whatever
       the fit. Navigation logic, keys, swipe and the counter are the board's. */
    function navPos(z) {
      z = z || root.__vfz || 1;
      var stg = root.querySelector('.stage'), pn = root.querySelector('.pns'); if (!stg || !pn) return;
      var a = stg.getBoundingClientRect(), pr = pn.getBoundingClientRect(); if (!pr.width) return;
      var ns = Math.max(44, 46 / z);
      root.style.setProperty('--vf-ns', ns.toFixed(1) + 'px');
      stg.style.setProperty('--vf-nx', (pr.left - a.left).toFixed(1) + 'px');
      stg.style.setProperty('--vf-ny', (pr.top - a.top).toFixed(1) + 'px'); /* the board rewrites each arrow's style attribute */
    }
    /* COUNTER CONTROLS (owner, 2026-11-24): small circular previous / next either side of the counter; they press the
       board's own previous / next, so navigation logic, keys and announcements stay the board's */
    var pg0 = root.querySelector('.stage .pg');
    if (pg0 && !pg0.querySelector('.vf-pgb')) [['pv', 'Previous project', 'M6.5 1.5 3 5l3.5 3.5'], ['nx', 'Next project', 'M3.5 1.5 7 5 3.5 8.5']].forEach(function (d, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'vf-pgb vf-pgb--' + d[0]; b.setAttribute('aria-label', d[1]);
      b.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="' + d[2] + '" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.addEventListener('click', function () { var t2 = root.querySelector('.stage .r6nav.' + d[0]) || root.querySelector('.stage button.' + d[0]); if (t2) t2.click(); });
      if (i === 0) pg0.insertBefore(b, pg0.firstChild); else pg0.appendChild(b);
    });
    /* the index grows as the active row passes 04: re-measure the column bound on each project change */
    var pns0 = root.querySelector('.pns');
    if (pns0) try { new MutationObserver(function () { f(); }).observe(pns0, { subtree: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
    /* ONE COORDINATE SPACE (owner, 2026-11-22). The board measures with getBoundingClientRect (screen px, zoom applied)
       and writes the results into translate / left / top (CSS px, zoomed again), as authored on a 1:1 canvas. Under the
       zoom above every such hand-off - the orbit's entry tweens, the PCV fly-in, the inspection box - was off by the zoom
       factor (rapid navigation: the PCV drifted 22-27px off its plinth at 0.8 / 1.2, 3px at 1). Rects of elements inside
       the zoomed board are reported in the board's own CSS px, so its geometry holds at every scale. Outside it, and at
       zoom 1, rects are untouched. */
    if (!Element.prototype.__vfRect) {
      var gb = Element.prototype.getBoundingClientRect; Element.prototype.__vfRect = gb;
      Element.prototype.getBoundingClientRect = function () {
        var r = gb.call(this), zr = document.querySelector('#vf > x-dc > .root, #vf .root'), k = zr && zr.__vfz;
        if (!k || k === 1 || !zr.contains(this)) return r;
        return new DOMRect(r.left / k, r.top / k, r.width / k, r.height / k);
      };
    }
    root.style.marginLeft = 'auto'; root.style.marginRight = 'auto';
    /* the board places its pager and arrows after mount: fit again once they are laid out */
    f(); window.addEventListener('resize', f); requestAnimationFrame(f); setTimeout(f, 400); setTimeout(f, 1500);
    try { document.fonts.ready.then(f); } catch (e) {} /* the serif / sans pair can arrive after the first fit and change its height */
  }

  function wheelCentre(host) {
    var land = host.querySelector('.land'), st = land && land.querySelector('.stage'), cam = st && st.querySelector('.cam');
    if (!cam) return;
    var wh = parseFloat(getComputedStyle(land).getPropertyValue('--vf-wh')) || 0;
    if (!wh) return;
    function f() {
      var ws = parseFloat(getComputedStyle(cam).getPropertyValue('--ws')) || 1;
      var spare = st.clientHeight - ws * wh, v = spare > 1 ? '0px ' + (spare / 2).toFixed(1) + 'px' : '';
      if (cam.style.translate !== v) cam.style.translate = v;
    }
    try { new ResizeObserver(function () { requestAnimationFrame(f); }).observe(st); } catch (e) {}
    new MutationObserver(function () { requestAnimationFrame(f); }).observe(cam, { attributes: true, attributeFilter: ['style'] });
    f();
  }

  /* links the boards leave as placeholders (Illustration, Music, Résumé): no verified destination, so not links (R5) */
  /* LOADING ONCE PER BROWSING SESSION (owner, 2026-12-01 urgent addendum; replaces LOADING ON EVERY ENTRY, 2026-11-21).
     The Loading plays on the first entry into the site in a browsing session, at any address, and never again in that
     session: not on Projects / View Projects, the header name, a case study, Back / Forward, a refresh or a direct link
     opened in another tab. The first entry sets a session cookie (no expiry: the browser drops it when it closes;
     shared by every tab) and the tab's sessionStorage (where cookies are refused). The site's own reloads still mark
     themselves (vf-internal), consumed once. localStorage['vf-qa-skip-loading'] is the test harness's switch
     (tools/vfcheck.py), never set by the site. Only when the Loading is called changes; the Loading itself does not.
     A VISIT, NOT A BROWSER SESSION (owner, 2026-12-01 follow-up: "I don't see the loading animation anymore"). A cookie
     without an expiry lives as long as the browser's session, and a browser that restores its tabs (Safari, Chrome
     "continue where you left off") keeps that session for days: the first entry of the week was the only one. The mark
     is now a visit: 30 minutes from the last page the visitor opened, renewed by each one (cookie max-age, and a time in
     sessionStorage). Within a visit nothing replays, as before; a later entry is a new visit. Renamed vf-visit, so the
     old open-ended vf-entered cookies are ignored. */
  var VISIT = 1800; /* seconds: one visit */
  function internalReload() { try { sessionStorage.setItem('vf-internal', '1'); } catch (e) {} location.reload(); }
  function entry() {
    var internal = false, seen = false, qa = false;
    try { internal = sessionStorage.getItem('vf-internal') === '1'; sessionStorage.removeItem('vf-internal');
      seen = +(sessionStorage.getItem('vf-visit') || 0) > Date.now() - VISIT * 1000;
      qa = localStorage.getItem('vf-qa-skip-loading') === '1'; } catch (e) {}
    try { seen = seen || /(^|;\s*)vf-visit=1(;|$)/.test(document.cookie); } catch (e) {}
    if (qa) return false; /* the harness's switch skips the Loading without counting as the session's entry */
    var first = !internal && !seen && !/[?&]board=/.test(location.search);
    try { document.cookie = 'vf-visit=1; path=/; max-age=' + VISIT + '; SameSite=Lax'; } catch (e) {}
    try { sessionStorage.setItem('vf-visit', String(Date.now())); } catch (e) {}
    return first;
  }

  /* Placeholder destinations with nothing verified behind them (Résumé) are removed, not left as dead controls (R5,
     usability pass); if the link was its line's only content, the line goes with it. */
  function disable(host) {
    [].forEach.call(host.querySelectorAll('a[data-vf-off]'), function (a) {
      a.removeAttribute('href'); a.setAttribute('tabindex', '-1'); a.hidden = true; a.style.display = 'none';
      var p = a.parentNode; if (p && p !== host && !p.textContent.replace(a.textContent, '').trim()) { p.hidden = true; p.style.display = 'none'; }
    });
  }

  /* ONE SOURCE PER PCV (owner, 2026-12-01: authentic artwork at full fidelity on every device; Figma section 07, card
     Q). Where the repo holds the better source, the board's own PCV takes it here, once, on every board and range, before
     anything measures it: 05 Oncology Specimen Kit is the owner's green-card photograph (assets/vf/shell/65feebd7...,
     1400 x 1989 from the 2513 x 3571 original; only the word Natera blurred, in its three places), replacing the 419 x
     520 cut-out. The PCV keeps its height on its plinth; its width follows the photograph (no crop, no stretch), and its
     glass and position follow the width so it stays centred where it was. */
  var PCV = { '05': { src: 'assets/vf/shell/65feebd71656010332e8beb9df50ba3c.webp', w: 1400, h: 1989 } };
  /* SHARP POSTER (owner, 2026-12-04: "craigslist project is blurry upon opening"). A live PCV shows its board's poster
     until its prototype has loaded (4-6 s on a fast line, longer on a slow one). Craigslist's poster was a 1x capture,
     418 x 501, drawn at 622 x 747 CSS px in the Orbit at 1440 - about 3x upscaled on a retina screen. It is the same
     frame captured again at 3x (1253 x 1503) from the same slot document, so the same aspect: only the pixels change,
     never the box, the crop or the live prototype that replaces it. */
  var POSTER = { '8344d28c3e4b6329ec1ef0053b9043d9.webp': 'assets/vf/shell/9cd72ce6d4a516e5fc6567b8147b1098.webp' };
  /* PCV v3 AS THE PROJECT'S ONE VISUAL (owner, 2026-12-08 priority fix: Oncology Specimen Kit and Securities-Based
     Lending). For these two the scene IS the artwork everywhere it appears - the desktop Orbit (standing on the base),
     the phone and tablet accordion, the Grid card - one version, not a scene added round the old PCV in one place only.
     Done on the parsed board before it mounts, so the board's own live-slot loader finds the new slot like any other.
     Each .art becomes a 3:2 box (its height kept; Figma 949:345 'PCV v3 (Orbit + phones)', 1080 x 720 units): the
     scene backdrop, and in its slot the project's authentic work, front-facing and unfiltered -
       05  the owner's kit photograph (the PCV source above), whole, in a slot of its own aspect;
       08  the exact Set 3 frame, 'Scene+ · Securities-Based Lending' (Figma 924:2515, 1920 x 1080, so a 16:9 box): the
           banker and client with the two labelled real captures, as one still image. It replaced (owner, 2026-12-08:
           "doesnt need the animation, just use the exact visual from Set 3") the live PNC prototype that deploy 2 put
           in a slot of the 949:345 scene.
     Glass, plinth and brackets stay for the board's layout code but are not drawn (the scene has its own floor).
     THE DESKTOP ORBIT, ALL EIGHT (owner, 2026-12-08: "i also dont see the rest of the projects updated on the orbit" -
     "Swap all eight now") made every desktop Orbit visual its Set 3 frame as one still image (b997aa5). LIVE PCVs IN
     THE WHEEL (owner, 2026-12-08, the Orbit wheel brief and its fidelity addendum: the active project is its live
     prototype, never a still; asked which wins, the owner chose "Live PCVs", Set 3 kept on phones, tablets and the
     Grid): the Orbit is back to the visuals above - Craigslist, Carry, Cryptography, OptiFlow and Scale live, 05 and 08
     their scenes - and the Set 3 frames stay the Grid cards (data-card on each Orbit .art, read by w05.js buildGrid).
     The phone and tablet accordion is not the Orbit and keeps its own versions (05 and 08 as above, the other six the
     deploy 1 scenes round their artwork). */
  var SET3 = { '01': 'Used-Car Discovery on Craigslist, labelled: Home, search near you; Cars and trucks within 25 miles',
    '02': 'Carry, labelled: Your recording, upload it after the visit; After, each question matched to the moment',
    '03': 'Cryptography Explained, labelled: Mix, choose your private colour; Three people, one Wi-Fi',
    '04': 'OptiFlow, labelled: Tagging review, step five; A reason, picked from a fixed list',
    '05': 'Oncology Specimen Kit, labelled: The redesigned kit, lid sheet and foam insert',
    '06': 'Design System Audit for EHR Systems: the design system as exploded sheets with Figma tools',
    '08': 'Securities-Based Lending, labelled: The banker console, modernized; Collateral account',
    '10': 'Scale, labelled: Discover a teacher; Pick a weekly time',
    '11': 'TexCivic: a public records reading room, labelled: Seven decades of filings; The official record; What applies to you?' };
  /* SPEED (owner, 2026-12-17: "speed it up"): the scene pictures are served as set3-NN.webp, re-encoded from the
     set3-NN.jpg beside them (quality 88; 2.4 MB -> 0.7 MB for the nine, mean difference under 1/255, nothing filtered or
     changed). The .jpg files stay: TexCivic's share image (og:image) points at set3-11.jpg. */
  var SCENE3 = { '05': [593, 48, 439, 624], '08': { src: 'assets/vf/pcv3/set3-08.webp', ar: 16 / 9,
    alt: 'Securities-Based Lending: a banker and a client at the desk, labelled with the banker console, modernized, and a collateral account' },
    '11': { src: 'assets/vf/pcv3/set3-11.webp', ar: 16 / 9, alt: 'TexCivic: a public records reading room, its archive and filing cabinets, and TexCivic open on the reader\u2019s laptop' } };
  /* THE NINTH PROJECT, TEXCIVIC (owner, 2026-12-09, "TEXCIVIC | PORTFOLIO INTEGRATION & NINTH PROJECT EXPERIENCE"). The
     boards are generated and never hand-edited, so TexCivic joins them here, on the parsed board before it mounts, the
     way scene3 recomposes its artwork: every element the board keys to a project (index row, panel, list row, artwork,
     ring node, wheel button, phone head and lead) is OptiFlow's, cloned under id 11 straight after it, with its words
     replaced by TexCivic's (drawn only from its case study, Figma V4wcL2bzXqhitRq1bHBD1g 414:2333), and the board's
     own data (D.nums, NAV9.navigationTitle, ORB.T) learns the id, so its selection, steps, counter and wheel treat it
     as one more member. Nothing counts to eight: the scenes, the rail, the phone gallery and the Grid all read the
     board. Its case study is its own page, /texcivic/ (no industry filter lists it: none of the board's industries is
     true of it).
     FIRST (owner, 2026-12-09, "PROJECTS | Navigation, Project Order, Lighting & Design Refinement"): TexCivic is project
     01, the one Projects opens on. It leads D.nums, takes the board's first selection (this.sel) and is placed before
     the old first in every keyed list (index, panels, rows, artworks), so the rail, arrows, swipe, counter, phone
     gallery and Grid read it first; every printed number is then rewritten from the index, so the other eight keep
     their order and move one later. Selection is kept by id (sessionStorage), so a return lands on the same project.
     Was: straight after OptiFlow, as 09. */
  var NINTH = { after: '04', n: '11', num: '09', nav: 'TexCivic', href: '/texcivic/',
    title: 'How I designed and launched a public guide to Texas legislation',
    tag: 'Public guide \u00b7 Texas legislation', tg: 'Public guide',
    /* first person, for the people hiring (owner, 2026-12-09: the Projects subtitles "longer, first person ... max 4
       sentences, aim for 3", drafted from the case study's own figures and approved); was 'TexCivic shows Texans the
       state bills that could change their lives, in plain language, with the official record one click away.' Rewritten
       the same day (owner: "too much to read" ... "what the purpose of the product is, what problem it solves, and how
       i designed and built it"; no cost; relevance the main idea; option B chosen). Halved the same day with all nine
       (owner's brief "Subtitle Reduction": two sentences, purpose then process and impact). */
    line: 'TexCivic shows Texans which state bills affect them, in plain language, without needing to know what to search for. I designed it around people’s circumstances, linked every bill to the official record, and in moderated testing people completed 35 of 50 tasks unaided.' };
  function ninth(doc) {
    if (!doc || !doc.querySelector || doc.querySelector('[data-n="' + NINTH.n + '"]')) return;
    var X = NINTH, q = function (e, s) { return e.querySelector(s); }, put = function (e, s, v) { var t = e.matches && e.matches(s) ? e : q(e, s); if (t) t.textContent = v; };
    var sc = [].filter.call(doc.querySelectorAll('script'), function (x) { return /D\.nums=\[/.test(x.textContent); })[0]; if (!sc) return;
    var src = sc.textContent, ord = /D\.nums=\[([^\]]*)\]/.exec(src);
    if (!ord || ord[1].indexOf('"' + X.after + '"') < 0) return;
    var s0 = /this\.sel='(\d+)'/.exec(src), first = s0 ? s0[1] : '';
    /* CONSUMER WORK FIRST (owner, 2026-12-15, for recruiters who give the site under 30 seconds): Carry, then TexCivic,
       then SBL (PNC), then OptiFlow, then the rest in their previous order. Was TexCivic first, then the board's order. */
    var nn = ['02', '11', '08', '04'], all = [X.n].concat(ord[1].replace(/"/g, '').split(','));
    all.forEach(function (k) { if (nn.indexOf(k) < 0) nn.push(k); });
    src = src.replace(ord[0], 'D.nums=' + JSON.stringify(nn))
      .replace("this.sel='" + first + "'", "this.sel='" + nn[0] + "'")
      .replace('"navigationTitle": {', '"navigationTitle": {"' + X.n + '": ' + JSON.stringify(X.nav) + ', ')
      .replace('"T": {', '"T": {"' + X.n + '": ' + JSON.stringify(X.title) + ', ');
    sc.textContent = src;
    [].slice.call(doc.querySelectorAll('[data-n="' + X.after + '"]')).forEach(function (o) {
      if (o.closest('script, template')) return;
      var c = o.cloneNode(true); c.setAttribute('data-n', X.n);
      [].slice.call(c.querySelectorAll('*')).concat([c]).forEach(function (e) { for (var k = e.firstChild; k; ) { var nx = k.nextSibling; if (k.nodeType === 8) e.removeChild(k); k = nx; } });
      if (c.tagName === 'LI') { put(c, '.c', X.num); put(c, '.it', X.nav); }
      else if (c.classList.contains('pn')) { put(c, '.pnn', X.num); put(c, '.pt', X.title); put(c, '.ptag', X.tag); put(c, '.pf', X.line); }
      else if (c.classList.contains('row')) { var sp = c.children; if (sp[0]) sp[0].textContent = X.num; put(c, '.t', X.nav); var k2 = q(c, '.t + .c'); if (k2) k2.textContent = X.tag; put(c, '.f', X.line); put(c, '.cta', 'View case study \u2192'); }
      else if (c.classList.contains('hx')) { put(c, '.tgt', X.tg); var h = q(c, 'h3.pt'); if (h) { h.textContent = X.title; h.id = 't' + X.n; } }
      else if (c.classList.contains('ld')) { put(c, '.pf', X.line); put(c, '.ptag', X.tag); var dd = q(c, '.dd'); if (dd) dd.id = 'd' + X.n; }
      else if (c.classList.contains('orb')) { var im = q(c, 'img'); if (im) im.setAttribute('src', 'assets/vf/pcv3/set3-' + X.n + '.webp'); }
      if (c.classList.contains('row') || c.tagName === 'A') { c.setAttribute('href', X.href); c.removeAttribute('target'); c.removeAttribute('rel'); }
      [].forEach.call(c.querySelectorAll('a.pc'), function (a) { a.setAttribute('href', X.href); a.removeAttribute('target'); a.removeAttribute('rel'); a.removeAttribute('download'); });
      [].forEach.call(c.querySelectorAll('[aria-controls], [aria-labelledby]'), function (e) { ['aria-controls', 'aria-labelledby'].forEach(function (k) { var v = e.getAttribute(k); if (v) e.setAttribute(k, v.replace(X.after, X.n)); }); });
      var f = first && [].filter.call(o.parentNode.children, function (e) { return e.getAttribute('data-n') === first && e.tagName === o.tagName; })[0];
      o.parentNode.insertBefore(c, f || o.nextSibling);
    });
    /* every keyed list (index, panels, rows, artworks, wheel) takes the same order: the elements keep their slots and
       swap contents by id, so nothing else in the board moves */
    var par = []; [].forEach.call(doc.querySelectorAll('[data-n]'), function (e) { if (!e.closest('script, template') && par.indexOf(e.parentNode) < 0) par.push(e.parentNode); });
    par.forEach(function (pn) {
      var kids = [].filter.call(pn.children, function (e) { return e.hasAttribute('data-n') && nn.indexOf(e.getAttribute('data-n')) > -1; });
      if (kids.length < 2) return;
      var slots = kids.map(function (e) { var m = document.createComment(''); pn.insertBefore(m, e); return m; });
      kids.slice().sort(function (a, b) { return nn.indexOf(a.getAttribute('data-n')) - nn.indexOf(b.getAttribute('data-n')); })
        .forEach(function (e, i) { pn.insertBefore(e, slots[i]); }); slots.forEach(function (m) { pn.removeChild(m); });
    });
    /* every printed position follows the new order (the hidden two keep theirs) */
    [].forEach.call(doc.querySelectorAll('.idx > li[data-n]:not([hidden])'), function (li, i) { var v = ('0' + (i + 1)).slice(-2), n = li.getAttribute('data-n');
      var set = function (e) { if (e && /^\s*\d\d\s*$/.test(e.textContent)) e.textContent = v; };
      set(q(li, '.c')); [].forEach.call(doc.querySelectorAll('.pn[data-n="' + n + '"] .pnn'), set);
      [].forEach.call(doc.querySelectorAll('a.row[data-n="' + n + '"]'), function (r) { set(r.children[0]); }); });
  }
  function scene3(doc) {
    if (!doc || !doc.querySelector) return;
    var jobs = [], swf = doc.querySelector('iframe.sw-live'); if (swf && !SW_SRC) SW_SRC = swf.getAttribute('srcdoc');
    Object.keys(SET3).forEach(function (n) { [].forEach.call(doc.querySelectorAll('.stage > .art[data-n="' + n + '"]'), function (a) { a.setAttribute('data-card', 'assets/vf/pcv3/set3-' + n + '.webp'); }); });
    Object.keys(SCENE3).forEach(function (n) { jobs.push(['.stage > .art[data-n="' + n + '"], .arts > .art[data-n="' + n + '"]', n, SCENE3[n]]); });
    Object.keys(LIVE2).forEach(function (n) { jobs.push(['.stage > .art[data-n="' + n + '"]', n, { live: n, ar: 16 / 9 }]); });
    jobs.forEach(function (j) { var n = j[1];
      [].forEach.call(doc.querySelectorAll(j[0]), function (a) {
        var H = parseFloat(a.style.height), W0 = parseFloat(a.style.width); if (!H || !W0) return;
        var r = j[2], W = H * (r.ar || 1.5), u = H / 720, px = function (v) { return v.toFixed(1) + 'px'; };
        var alt = (a.querySelector('img') || {}).alt || '';
        /* the board's own layout code reads the glass, its shadow, the plinth and the brackets: they stay (hidden in
           CSS), re-measured to the new box; only the artwork content is replaced */
        [].slice.call(a.children).forEach(function (c) { if (!/^(I|SPAN)$/.test(c.tagName) || !/\b(glass|gsh|plinth|k|x)\b/.test(c.className)) a.removeChild(c); });
        [].forEach.call(a.querySelectorAll(':scope > .glass, :scope > .gsh'), function (g) {
          ['g', 'l', 'c', 'k'].forEach(function (p) { g.style.setProperty('--' + p + 'x', '0px'); g.style.setProperty('--' + p + 'y', '0px');
            g.style.setProperty('--' + p + 'w', px(W)); g.style.setProperty('--' + p + 'h', px(H)); }); g.style.setProperty('--pr', '0px'); });
        a.classList.add('pcv3-art'); a.style.width = px(W); a.setAttribute('data-ar', (W / H).toFixed(4));
        var al = parseFloat(a.style.left); if (!isNaN(al)) a.style.left = px(al - (W - W0) / 2);
        if (a.hasAttribute('data-w')) a.setAttribute('data-w', String(Math.round(W)));
        if (r.live) { var L2 = LIVE2[n], u2 = H / 1080;
          var bd = doc.createElement('span'); bd.className = 'pcv3-bg'; bd.setAttribute('aria-hidden', 'true');
          bd.style.backgroundImage = 'url(assets/vf/pcv3/live-' + n + '.webp)'; a.appendChild(bd);
          var sh = doc.createElement('img'); sh.className = 'pcv3-full pcv3-sheet'; sh.src = 'assets/vf/pcv3/set3-' + n + '.webp'; sh.alt = '';
          sh.width = 1920; sh.height = 1080; sh.decoding = 'async'; a.appendChild(sh); /* the wheel's sheet for this project when it is not in front */
          L2.slots.forEach(function (q, i) { var sp = doc.createElement('span'); sp.className = 'pcv3-slot pcv3-live';
            sp.setAttribute('data-live', n); sp.setAttribute('data-i', String(i));
            sp.style.cssText = 'left:' + px(q[0] * u2) + ';top:' + px(q[1] * u2) + ';width:' + px(q[2] * u2) + ';height:' + px(q[3] * u2);
            a.appendChild(sp); });
          return; }
        if (r.src) { var fr = doc.createElement('img'); fr.className = 'pcv3-bg pcv3-full'; fr.src = r.src; fr.alt = r.alt; fr.width = 1920; fr.height = 1080;
          fr.decoding = 'async'; if (!a.hasAttribute('data-card')) a.setAttribute('data-card', r.src); a.appendChild(fr); return; }
        var bg = doc.createElement('span'); bg.className = 'pcv3-bg'; bg.setAttribute('aria-hidden', 'true');
        bg.style.backgroundImage = 'url(assets/vf/pcv3/scene-' + n + '.jpg)'; a.appendChild(bg);
        var sl = doc.createElement('span'); sl.className = 'pcv3-slot';
        sl.style.cssText = 'left:' + px(r[0] * u) + ';top:' + px(r[1] * u) + ';width:' + px(r[2] * u) + ';height:' + px(r[3] * u);
        var im = doc.createElement('img'); im.src = PCV[n].src; im.alt = alt; im.width = PCV[n].w; im.height = PCV[n].h; im.decoding = 'async';
        sl.appendChild(im);
        a.appendChild(sl);
      });
    });
    /* LOAD ONLY WHAT SHOWS (performance pass, 2026-12-10): every project artwork's images (the Set 3 sheets, the
       captures, the old cards) were fetched with the page, about 2.5 MB on a phone that never shows them (its Projects
       are the portrait scenes) and on a desktop Landing; lazy, each loads as its artwork comes on screen (the Grid, a
       wheel card), and an artwork that never shows costs nothing */
    /* On the phone board nothing here ever shows: its Projects are the portrait scenes (mscenes, which reads only the
       old rows' words and links) and the wheel is desktop's; the artworks and orbs sit at zero size under visibility:
       hidden, which lazy loading counts as on screen, so they loaded anyway (measured: about 1 MB). There the requests
       are not made at all (the address is kept in data-vf-src); elsewhere they are lazy. */
    if (RG === 'm' && w05on()) {
      [].forEach.call(doc.querySelectorAll('.art img, .orbs img'), function (i) { var u = i.getAttribute('src'); if (u) i.setAttribute('data-vf-src', u); i.removeAttribute('src'); i.removeAttribute('srcset'); });
      [].forEach.call(doc.querySelectorAll('.art [style*="background-image"]'), function (e) { e.style.backgroundImage = 'none'; });
    } else [].forEach.call(doc.querySelectorAll('.art img'), function (i) { i.setAttribute('loading', 'lazy'); });
    /* GRID = SCENES (owner, 2026-12-16: "make sure the visuals of the projects viewed as a grid are the same as the ones
       viewed as scenes"): each Grid card is a still of that project's desktop scene as it settles (1440 x 900, captured
       from the scene itself, no page chrome), so the Grid never shows an older sheet; replaced the Set 3 sheets
       (set3-NN.jpg) and the old cards. Still, not live: in the Grid nothing animates (owner, same day). Recapture a
       card whenever its scene changes. */
    ['01', '02', '03', '04', '05', '06', '08', '10', '11'].forEach(function (n) { [].forEach.call(doc.querySelectorAll('.stage > .art[data-n="' + n + '"]'), function (a) {
      a.setAttribute('data-card', 'assets/vf/pcv3/grid-' + n + '.webp' + (VER ? '?v=' + VER : '')); }); });
  }
  /* THE SET 3 SCENES, LIVE (owner, 2026-12-09: "Animate the Original Product Artifacts Inside the New PCVs", and its
     correction: "Preserve Both Set 3 Screens and Integrate Live Prototypes"). The scene composition is the visual source
     of truth, the original prototype the functional one. On the desktop board each of these projects is its Set 3 frame
     (Figma 924:2) with its two labelled screens kept where Set 3 puts them, labels and leaders included: the backdrop is
     that frame exported with only the two static captures hidden (Figma 967:312, 967:2351, 967:2630, 967:3073, 967:2,
     'Export · live-device backdrop'), and in each screen's place runs an instance of the project's own prototype, built
     from vf/site.html as the site already serves it (its markup and its CSS, never copied here, never edited), started
     at the state that screen shows. An instance is built the first time its screen is on view, paused (every animation
     in it) whenever it is not, and set back to its own state each time it returns, so the two screens always open on
     what their labels say. When the project is not in front, the wheel shows the Set 3 frame itself (img.pcv3-sheet).
       01 Craigslist: the original iPhone (.pv__embed--livefront: the real Figma screens in one iPhone, CSS keyframes over
          --lfx-t 6.6 s). Two instances: 'Home · search near you' from the start of its loop, 'Cars & trucks within 25
          miles' from 18.94 % of it, where its keyframes have the Cars and trucks screen fully in. Its own pace, taps and
          reduced-motion rule are untouched. */
  var LIVE2 = {
    '01': { slots: [[1250, 250, 260, 564], [1560, 250, 260, 564]], at: [0, 0.1894 * 6600],
      title: ['Craigslist prototype, live: Home, search near you', 'Craigslist prototype, live: Cars and trucks within 25 miles'],
      doc: function (S) { var e = S.doc.querySelector('.pv__embed--livefront'); if (!e) return null;
        return { css: S.pick(/lfx|pv__embed--livefront/), body: '<div class="pv__embed pv__embed--livefront" role="img" aria-label="' +
          (e.getAttribute('aria-label') || '').replace(/"/g, '&quot;') + '">' + e.innerHTML + '</div>',
          extra: '.pv__embed--livefront{width:100vw;height:100vh}' }; } }
  };
  var siteP = null;
  function siteSrc() {
    if (siteP) return siteP;
    siteP = fetch('vf/site.html').then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), sheet = null;
      try { sheet = new CSSStyleSheet(); sheet.replaceSync([].map.call(d.querySelectorAll('style'), function (x) { return x.textContent; }).join('\n')); } catch (e) { sheet = null; }
      function pick(re) { var out = [];
        function walk(rules, into) { [].forEach.call(rules, function (r) {
          if (r.selectorText !== undefined) { if (re.test(r.selectorText)) into.push(r.cssText); }
          else if (r.type === 7 /* keyframes */) { if (re.test(r.name)) into.push(r.cssText); }
          else if (r.cssRules && r.conditionText !== undefined) { var inner = []; walk(r.cssRules, inner);
            if (inner.length) into.push('@media ' + r.conditionText + '{' + inner.join('\n') + '}'); } }); }
        if (sheet) walk(sheet.cssRules, out); return out.join('\n'); }
      return { doc: d, pick: pick };
    });
    return siteP;
  }
  function twin(host) {
    var spots = host.querySelectorAll('.pcv3-live'); if (!spots.length || !('IntersectionObserver' in window)) return;
    function anims(sp) { var f = sp.querySelector('iframe'); try { return f && f.contentDocument ? f.contentDocument.getAnimations() : []; } catch (e) { return []; } }
    function rewind(sp) { var t = +sp.getAttribute('data-at') || 0; anims(sp).forEach(function (x) { try { x.currentTime = t; x.play(); } catch (e) {} }); }
    function build(sp) { if (sp.__built) return; sp.__built = 1; var n = sp.getAttribute('data-live'), i = +sp.getAttribute('data-i'), L2 = LIVE2[n];
      sp.setAttribute('data-at', String(L2.at[i] || 0));
      siteSrc().then(function (S) { var d = L2.doc(S); if (!d) return;
        var f = document.createElement('iframe'); f.title = L2.title[i]; f.setAttribute('tabindex', '-1'); f.setAttribute('scrolling', 'no');
        f.srcdoc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="' + location.origin + '/">' +
          '<style>html,body{margin:0;height:100%;background:transparent;overflow:hidden}' + (d.extra || '') + '</style><style>' + d.css + '</style></head><body>' +
          d.body + '</body></html>';
        f.addEventListener('load', function () { rewind(sp); if (!sp.__on) anims(sp).forEach(function (x) { x.pause(); }); });
        sp.appendChild(f); }); }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var sp = e.target;
      sp.__on = e.isIntersecting;
      if (e.isIntersecting) { build(sp); rewind(sp); } else anims(sp).forEach(function (x) { try { x.pause(); } catch (er) {} }); }); });
    [].forEach.call(spots, function (sp) { io.observe(sp); });
  }
  /* PROJECTS AS FULL-VIEWPORT SCENES (owner, 2026-12-09, "MAJOR DESIGN STEER | Full-Viewport Project Scenes Replace the
     Persistent Orbit": "The portfolio should showcase the work, not make the visitor work to see it."). On a desktop
     (W05.range 'd') the settled Projects page is no longer the wheel of eight sheets: it is one project at a time, its
     Set 3 scene (Figma 924:2) filling the viewport, the scene as the environment and the real interfaces as the focus.
       Backdrop: the Set 3 frame exported with only its title hidden (the portfolio's own title sits in that place), and,
          where a screen runs live, its static capture hidden too (Figma 967:312, 967:2351, 967:2630, 967:3073, 967:2,
          968:2, 968:410, 968:572 'Export · ...'): assets/vf/pcv3/scn-NN.jpg. Labels, leaders, gradients untouched.
       Screens: each Set 3 artifact keeps its Figma place, size, radius and shadow, and holds the project's own prototype,
          started at the state that screen shows (owner's correction 2026-12-09, "Preserve Both Set 3 Screens"): two live
          instances where the source can show both, otherwise one live instance and the authentic Set 3 capture for the
          other (rule 5 of that correction; never an invented state). The prototypes are the site's own sources, read at
          runtime (vf/site.html, assets/app-2.js, the board's Scale walkthrough), never copied here, never edited, drawn
          flat, untransformed and unfiltered once a scene has settled, at the device's own pixel ratio.
       Fit: the frame is scaled so the artifact zone (frame x 1180-1880, y 170-925) always fits between the header and
          the navigation, covering the viewport where that allows; any edge the frame does not reach fades into the
          page's black (the backdrop only, never a screen). The frame's right side, where the work is, is kept.
       Legibility (owner, 2026-12-09, "Title legibility pass"): behind the title band each export is relit in the
          illustration itself, no overlay: every environment surface within reach of the band (frame x 80-1040, y 60-350,
          falling off over 190) is taken toward the scene's deepest shadow (#0E0C0A), highlights more than shadows (up to
          62%), large planes by a shading gradient across them, so the band reads as an unlit corner of the same scene.
          Bubbles, labels, leaders and the screens are not touched.
       Words: the portfolio's own eyebrow, title and line sit in the Set 3 title band (the frame's title scrim), kept to
          it so they never run over the scene; View case study was the pill in the bar below, in the same place for every
          project (since 2026-12-09 it is the head's last line, under the summary: see VIEW CASE STUDY UNDER THE WORDS).
       Moving: previous / next, the numbered rail, the arrow keys, a horizontal swipe on the scene; the next scene
          emerges from behind the current one (420 ms), the previous returns from in front; reduced motion swaps them.
          The wheel no longer changes project over a scene (no accidental navigation while scrolling a prototype).
       The board's own selection stays the source of truth: the index's buttons (.lc .idx .ix), its panels (.pns .pn)
          and its case-study links are reused by forwarding, so the case-study Back returns to the project left. The
          wheel, the index and the panel are hidden while the scenes are up; Grid is unchanged. */
  var SW_SRC = null;
  var SC = {
    '01': [{ r: [1250, 250, 260, 564], rad: 30, k: 'lfx', at: 0, t: 'Craigslist prototype, live: Home, search near you' },
           { r: [1560, 250, 260, 564], rad: 30, k: 'lfx', at: 1250, t: 'Craigslist prototype, live: Cars and trucks within 25 miles' }],
    '02': [{ r: [1270, 230, 300, 649], rad: 40, k: 'carry', t: 'Carry prototype, live: your recording, upload it after the visit' },
           { r: [1620, 330, 230, 500], rad: 28, k: 'img', ph: 1, t: 'Carry: after, each question matched to the moment' }],
    /* ONE ANIMATION (owner, 2026-12-10: "for the encryption project, the popup should only be one animation: the previous
       animated PCV from before all the project visuals steered into this direction"): the Diffie-Hellman thumbnail loop
       the Orbit's card played (the third home preview in vf/site.html, 800 x 800, unchanged), square, where the two
       screens stood. Were the live film at [1300, 200, 500, 313] ('ecs') and the Set 3 capture of 'Three people, one
       Wi-Fi' at [1300, 580, 500, 313]. */
    '03': [{ r: [1300, 230, 600, 600], rad: 10, k: 'dh', t: 'Cryptography Explained: Diffie-Hellman key exchange, three people on one Wi-Fi, one of them listening' }],
    '04': [{ r: [1300, 200, 560, 378], rad: 10, k: 'ofw', t: 'OptiFlow walkthrough, live: tagging review, step five' },
           { r: [1300, 640, 400, 279], rad: 10, k: 'img', t: 'OptiFlow: a reason, picked from a fixed list' }],
    /* Securities-Based Lending: the owner's device mockup (2026-12-09, "add this as the device visual for project 02
       PDS"; Downloads/Mockup 07 · Pending Review.png, 3928 x 2296, cut out on transparency, kept at 2000 wide as
       pcv3/sbl-devices.png): the Pending Review queue on a monitor, V6-11 underwriting findings on a laptop in front.
       Shown whole, as drawn (k 'pic': no frame, no crop, no dim); the room alone before this. LIVE ON BOTH SCREENS (owner,
       same day: "move the visual inward so that the device doesnt get cut ... make whatevers inside the devices animated
       and autoplaying"): k 'sbl' sets the owner's own prototype (github.com/rockysahooart/sbl-lending-console-demo, its
       built GitHub Pages files copied into assets/vf/sbl, paths rewritten, nothing fetched elsewhere) into the two
       screens over the artwork's own, the queue on the monitor and a record on the laptop, each played by SBL_PLAY
       while the scene is on. 60 further left and 7% smaller (was 900, 190, 1030 x 602) so the laptop clears the edge. */
    '08': [{ r: [840, 210, 960, 561], rad: 0, k: 'sbl', src: 'assets/vf/pcv3/sbl-devices.png', t: 'Securities Lending Console on a monitor and a laptop: the Pending Review queue, and underwriting findings and response' }],
    '05': [], '06': [],
    /* Scale: Direction 3.0 (2026-12-09, "SCALE | Update the animated device mockup"). The two phones play the MVP's own
       screens, captured while its real flow ran (assets/vf/scale3/walk.html: Discover, Guitar, Leo Park, the course,
       Thursdays at 5:00 PM, review, the Apple Pay sheet, booked; ~20 s). It replaced the board's pre-3.0 walkthrough
       (white cards, Playfair) here only; the boards keep theirs. The second phone opens on Pick your weekly time. */
    /* LARGER, NEARER THE ROOM (owner, 2026-12-09: "the animated prototype can be enlarged by 25% and pushed to the left a
       bit"): 250 x 541 -> 312 x 676, centred on the same height (was 300-841), the pair 70 px further left (was 1240) and
       54 px apart (was 40; 30, until each got its phone body, whose rims then touched); the scene box widened to hold
       them (SB) and the leader still ends inside the first phone. */
    '10': [{ r: [1170, 232, 312, 676], rad: 27, k: 'walk', at: 0, t: 'Scale walkthrough, live: discover a teacher' },
           { r: [1536, 232, 312, 676], rad: 27, k: 'walk', at: 10500, t: 'Scale walkthrough, live: pick a weekly time' }],
    /* TexCivic: the product itself, live and interactive, opened where the reader in the scene is - What applies to you?,
       with I rent, or lack stable housing chosen (its first answer). It is the owner's site as it was published,
       self-hosted as a snapshot (assets/vf/tc/: its own build, its own data; recaptured 2026-12-10 from the live
       site at the owner's request, "update the design inside the mockup": the collapsible topics and "Show more bills"
       of the current build; was the edition of 2026-12-09), laid out
       for an 800 px window and scaled into the rect. */
    /* ON A LAPTOP AND A PHONE (owner, 2026-12-09: the tall popup "does not clearly communicate what I designed"; "a
       realistic interactive product mockup ... desktop and mobile at the same time"). The same live snapshot twice: a
       laptop (tc: the 1280 x 800 layout at "What applies to you?" with I rent chosen, its plain-language bills beside
       it, as the popup opened) and, in front of it, a phone (tcm: the 390 px layout, left on its own "What could
       change for you?"). The devices are drawn in CSS (w05.css); each rect is the whole device. Was one 660 x 740 rect
       at 1200,180. */
    /* ARRANGED AS THE OWNER'S REFERENCE (same day, "arrange it the way the image arranges it"): the laptop large and open,
       its keyboard deck showing (was the lid on a thin base at 1000,150, 820 x 492), the phone lower and further left,
       in front of the laptop's lower-left corner (was 960,400, 240 wide) */
    /* THE OWNER'S DEVICES (same day, "here is the blank device mockup for project 01"; Downloads/blank device mock.svg,
       1835 x 1145): split into pcv3/tc-laptop.svg (viewBox 650 150 1100 880) and pcv3/tc-phone.svg (560 430 340 600),
       placed at 0.9 of their own size, the mock's x/y -> 0.9x + 296, 0.9y + 3.3 here, so the two keep the arrangement
       the owner drew. Replaces the CSS-drawn laptop and phone of the same day. Both lowered 50 (owner, same day: "lower
       the devices"; were at y 138.3 and 390.3). */
    '11': [{ r: [881, 188.3, 990, 792], rad: 0, k: 'tc', t: 'TexCivic on a laptop, live and interactive: what applies to you?' },
           { r: [800, 440.3, 306, 540], rad: 0, k: 'tcm', t: 'TexCivic on a phone, live and interactive: what could change for you?' }]
  };
  /* how much of each prototype's own frame is its screen: the instance is drawn larger and centred so the screen, and
     only the screen, fills the Set 3 rect (lfx: a 458x960 iPhone with a 430x932 screen; Scale: a 412x866 phone fitted at
     94%; Carry: a 390x844 screen fitted at 94%). Cryptography Explained is the owner's own app (encryption-coffee-shop,
     its /film/ page, self-hosted unchanged as assets/vf/ecs/film.html, byte-identical to the deployed build bc9b5f7): it
     is laid out for a 1000x626 window and below 560px switches to its phone layout, so it is drawn at 1000x626 and
     scaled to the Set 3 rect, opened by its own harness on 'Send Bob something private.' (__go(2, 2060), then the
     pickA beat) and left to the visitor: it is interactive. Its second screen, 'Three people, one Wi-Fi.', is a paused
     moment of act one that its own Play does not resume, so it stays the Set 3 capture. Carry's 'After' screen is not
     reachable in its prototype (its checked state never applies) and OptiFlow's reason dialog is a moment the walkthrough
     only passes through, so those two are their Set 3 captures as well. */
  var FX = { lfx: [458 / 430, 960 / 932], walk: [412 / (390 * 0.94), 866 / (844 * 0.94)], carry: [1 / 0.94, 1 / 0.94], ofw: [1, 1] };
  var ofwP = null;
  function ofwJs() { return ofwP || (ofwP = fetch('assets/app-2.js').then(function (r) { return r.text(); }).then(function (t) { var i = t.indexOf('/* ===== js/peek.js'); return i > 0 ? t.slice(0, i) : ''; })); }
  function protoDoc(k) {
    if (k === 'tc' || k === 'tcm' || k === 'pic' || k === 'sbl') return Promise.resolve('');
    var head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="' + location.origin + '/">';
    if (k === 'ecs') return Promise.resolve('');
    if (k === 'dh') return siteSrc().then(function (S) { var d = [].filter.call(S.doc.querySelectorAll('iframe.pv__frame'), function (f) { return /Diffie/.test(f.getAttribute('srcdoc') || ''); })[0]; return d ? d.getAttribute('srcdoc') : null; });
    if (k === 'walk') return fetch('assets/vf/scale3/walk.html' + (VER ? '?v=' + VER : '')).then(function (r) { return r.ok ? r.text() : null; }).then(function (t) { return t && t.replace('window.__walk={play:play,', 'window.__walk={seek:function(t){pause();reset();for(var x=16;x<t;x+=16){T=x;run();}T=t;run();},play:play,'); });
    return siteSrc().then(function (S) {
      if (k === 'lfx') { var e = S.doc.querySelector('.pv__embed--livefront'); if (!e) return null;
        return head + '<style>html,body{margin:0;height:100%;background:transparent;overflow:hidden}.pv__embed--livefront{width:100vw;height:100vh}</style><style>' +
          S.pick(/lfx|pv__embed--livefront/) + '</style></head><body><div class="pv__embed pv__embed--livefront" aria-hidden="true">' + e.innerHTML + '</div></body></html>'; }
      if (k === 'carry') { var c = [].filter.call(S.doc.querySelectorAll('iframe.pv__frame'), function (f) { return /^Carry/.test(f.getAttribute('title') || ''); })[0];
        return c ? c.getAttribute('srcdoc') : null; }
      if (k === 'ofw') { var o = S.doc.querySelector('figure[data-ofw]'); if (!o) return null;
        return ofwJs().then(function (js) { if (!js) return null;
          return head + '<style>' + S.pick(/^(:root|html)\b/) + '\n' + S.pick(/ofw/) + '</style><style>html,body{margin:0;height:100%;overflow:hidden;background:transparent}' +
            'figure.ofw{margin:0}.ofw>:not(.ofw__stage){display:none!important}.ofw__stage{width:100vw!important;max-width:none!important;margin:0!important}</style></head><body>' +
            o.outerHTML + '<script>window.PF=window.PF||{};<\/script><script>' + js.replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>'; }); }
      return null;
    });
  }
  /* SBL_PLAY: the owner's prototype playing itself, through its own controls (the real search, sort, records and back
     link; nothing faked), on a loop while the scene is on. Monitor: types an application ID, clears it, sorts by amount,
     scrolls the queue. Laptop: opens Navarro Logistics (Action Required, one open condition from underwriting), reads it,
     goes back, opens the approved Okonjo-Reyes trust, reads it, goes back. */
  function sblType(d, v) { var i = d.querySelector('input.cds--search-input'); if (!i) return; var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); }
  /* a step inside the frame that adds no entry to the tab's history (2026-12-10); the address is built from the frame's own,
     since a relative one would resolve against this page and load the portfolio into the frame */
  function sblHash(w, h) { w.location.replace(w.location.href.split('#')[0] + h); }
  function sblClick(d, sel) { var e = d.querySelector(sel); if (e) e.click(); }
  function sblRec(d, dy) { var m = d.querySelector('main'), b = [].filter.call(d.querySelectorAll('button'), function (x) { return /Back to Pending Review/.test(x.textContent); })[0], c = b;
    while (c && c.parentElement && c.getBoundingClientRect().height < 300) c = c.parentElement; /* the record opens under the queue: bring its card up */
    if (m && c) m.scrollTo({ top: c.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 12 + (dy || 0), behavior: RM ? 'auto' : 'smooth' }); }
  function sblScroll(d, y) { var m = d.querySelector('main'); if (m) m.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); }
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SBL_PLAY = { mon: (function () { var q = [[function (d, w) { sblHash(w, '#/after/console'); }, 300], [function (d, w) { sblHash(w, '#/after/review'); }, 2600]];
      'SBL-24-1089'.split('').forEach(function (c, i, a) { q.push([function (d) { sblType(d, a.slice(0, i + 1).join('')); }, 140]); });
      q.push([function () {}, 2600], [function (d) { sblType(d, ''); }, 1800], [function (d) { sblClick(d, '[aria-label^="Requested Amount: sort"]'); }, 2400],
        [function (d) { sblClick(d, '[aria-label^="Requested Amount: sort"]'); }, 2400], [function (d) { sblScroll(d, 260); }, 2600], [function (d) { sblScroll(d, 0); }, 1800]); return q; })(),
    lap: [[function (d, w) { sblHash(w, '#/after/console'); }, 300], [function (d, w) { sblHash(w, '#/after/review'); }, 3000],
      [function (d) { sblClick(d, '[aria-label="Respond SBL-24-10884"]'); }, 700], [function (d) { sblRec(d); }, 3200], [function (d) { sblRec(d, 260); }, 3000],
      [function (d) { var b = [].filter.call(d.querySelectorAll('button'), function (x) { return /Back to Pending Review/.test(x.textContent); })[0]; if (b) b.click(); sblScroll(d, 0); }, 2200],
      [function (d) { sblClick(d, '[aria-label="View SBL-24-10890"]'); }, 700], [function (d) { sblRec(d); }, 3200], [function (d) { sblRec(d, 260); }, 3000],
      [function (d) { var b = [].filter.call(d.querySelectorAll('button'), function (x) { return /Back to Pending Review/.test(x.textContent); })[0]; if (b) b.click(); sblScroll(d, 0); }, 2200]] };
  function sblPlay(f, id, on) { clearTimeout(f.__t); f.__t = 0; if (!on || !f.__ok) return; var q = SBL_PLAY[id], i = 0;
    (function go() { var st = q[i++ % q.length]; try { st[0](f.contentDocument, f.contentWindow); } catch (e) {} f.__t = setTimeout(go, st[1]); })(); }
  function slotOn(sp, on) { if (sp.getAttribute('data-k') === 'sbl') { [].forEach.call(sp.querySelectorAll('iframe'), function (f) { sblPlay(f, f.className.slice(4), on); }); return; }
    var f = sp.querySelector('iframe'); if (!f || !f.__ok) return; var k = sp.getAttribute('data-k'), at = +sp.getAttribute('data-at') || 0, w = f.contentWindow, d = f.contentDocument;
    try {
      if (k === 'lfx') d.getAnimations().forEach(function (x) { if (on) { x.currentTime = at; x.play(); } else x.pause(); });
      else if (k === 'ecs') { if (on && !f.__init && w.__go) { f.__init = 1; w.__go(2, 2060, []); setTimeout(function () { try { w.__cin('pickA'); } catch (e) {} }, 1000); } }
      else if (k === 'tc') { if (on) {
        /* TexCivic opens at the top of its home page, as the phone beside it does (owner, 2026-12-09; replaced: "I rent"
           ticked and the page scrolled to "What applies to you?"). Set each time the product comes on, and once more
           700 ms later: leaving the project reloads the frame (measured), and a scroll made before the page has
           hydrated can be undone by it. */
        var pick = function () { try { var w2 = f.contentWindow;
          sp.__selfAt = Date.now(); w2.scrollTo(0, 0); /* our own scroll is not the visitor's */
          /* the visitor's own use of it: the scene's loop waits while they read or act (see LOOP); once per document */
          if (!w2.__vfL) { w2.__vfL = 1; setTimeout(function () { ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (t) { w2.addEventListener(t, function (e) { if (e.type === 'scroll' && Date.now() - (sp.__selfAt || 0) < 400) return; sp.__act = Date.now(); }, { passive: true, capture: true }); }); }, 400); }
        } catch (x) {} };
        pick(); clearTimeout(sp.__tcT); sp.__tcT = setTimeout(function () { if (sp.__on) pick(); }, 700); } }
      else if (k === 'tcm') { if (on && !w.__vfL) { w.__vfL = 1; /* the phone: left where it opens; the visitor's use of it holds the loop */
        ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (t) { w.addEventListener(t, function () { sp.__act = Date.now(); }, { passive: true, capture: true }); }); } }
      else if (k === 'walk') { if (on && w.__walk && w.__walk.seek) w.__walk.seek(at); w.postMessage({ scale: on ? 'play' : 'pause' }, '*'); }
    } catch (e) {}
  }
  function slotBuild(sp) { if (sp.__b) return; sp.__b = 1; var k = sp.getAttribute('data-k');
    if (k === 'sbl') { ['mon', 'lap'].forEach(function (id) { var f = document.createElement('iframe'); f.className = 'sbl-' + id; f.title = ''; f.setAttribute('aria-hidden', 'true'); f.setAttribute('tabindex', '-1'); f.inert = true; f.setAttribute('scrolling', 'no');
        /* THE FRAMES KEEP THEIR OWN HISTORY (2026-12-10, measured while fixing the Projects transition): a frame's navigation
           is the tab's, so its hash steps (location.hash =) and the prototype's own pushState on every record it opened
           added entries to the visitor's Back: 2 on opening Projects, 6 on reaching SBL, about 4 more every 20 s of the
           loop, so Back stayed on the scene. Its steps now replace, and its router's pushes are replaces; it never calls
           history.back(), so what it shows is unchanged. */
        f.addEventListener('load', function () { try { var hs = f.contentWindow.history; hs.pushState = function (s, t, u) { return hs.replaceState(s, t, u); }; } catch (e) {} });
        f.addEventListener('load', function () { try { var d = f.contentDocument, st = d.createElement('style'); st.textContent = '.demo-bar{display:none!important}html,body,*{scrollbar-width:none}::-webkit-scrollbar{display:none}'; d.head.appendChild(st);
          setTimeout(function () { try { sblHash(f.contentWindow, '#/after/review'); } catch (e) {} setTimeout(function () { f.__ok = 1; if (sp.__on) sblPlay(f, id, true); }, 900); }, 400); } catch (e) {} });
        f.src = 'assets/vf/sbl/index.html' + (VER ? '?v=' + VER : ''); sp.appendChild(f); }); return; }
    Promise.resolve(protoDoc(k)).then(function (html) { if (!html && k !== 'ecs' && k !== 'tc' && k !== 'tcm') return;
      var f = document.createElement('iframe'); f.title = sp.getAttribute('data-t'); f.setAttribute('scrolling', 'no');
      if (k === 'dh') f.setAttribute('tabindex', '-1');
      if (k !== 'ecs' && k !== 'tc' && k !== 'tcm' && k !== 'dh') { f.setAttribute('tabindex', '-1'); f.style.width = (FX[k][0] * 100) + '%'; f.style.height = (FX[k][1] * 100) + '%'; }
      f.addEventListener('load', function () { requestAnimationFrame(function () { requestAnimationFrame(function () { f.__ok = 1; slotOn(sp, !!sp.__on); }); }); });
      if (k === 'ecs') f.src = 'assets/vf/ecs/film.html'; else if (k === 'tc' || k === 'tcm') { f.removeAttribute('scrolling'); f.src = 'assets/vf/tc/index.html' + (VER ? '?v=' + VER : ''); } else f.srcdoc = html; sp.appendChild(f); }); }
  /* SCENE DATA, read by scenes() below and since 2026-12-16 by the case studies' opening (opener(): the product
     visuals and the illustration in their own sections). Moved here unchanged from inside scenes(), where the
     comments that describe them still sit: SB and BX/BY under SCENE BOUNDS, OVL under its two-layer note, ST under
     THE ENTRANCE, IN THREE STAGES, PH under A REAL PHONE ROUND EVERY PHONE. */
  var SB = { '08': [16, 95, 1864, 1062], '01': [110, 180, 1830, 1000], '03': [16, 90, 1810, 1062], '02': [16, 95, 1855, 1062],
    '05': [16, 95, 1830, 1062], '10': [16, 90, 1870, 1062], '06': [580, 140, 1410, 1000], '04': [340, 170, 1864, 970],
    '11': [100, 150, 1880, 1116] };
  var BX = 480, BY = 270;
  var PH = { lfx: 1, carry: 1, walk: 1 }; /* phone screens: a device body round each (build(), place()) */
  var OVL = { '05': 1 };  /* '08' removed (owner, 2026-12-09: "remove the popup and the connector for project 02"): Securities-Based Lending is the room alone; ovl-08.svg is kept */
  var ST = {
    /* SBL: the advisor's two screens come on, then the client's statement is set on the desk. */
    '08': [['a', 'on', 480], ['b', 'on', 680], ['c', 'rise', 1000], ['z3', 'still']],
    /* Craigslist: the shopper's phone lights up. (The lots' light pools sit under the cars and buildings, so they stay
       in the backdrop rather than be lifted over what stands in front of them.) */
    '01': [['a', 'glow', 480], ['z1', 'still']],
    /* Cryptography Explained: Alice mixes her colour, it travels to the router and on to Bob, and Eve, listening,
       sees it pass; Bob mixes his, and Eve is left with the public colours and a question. ('~i' is the i-th signal
       path of WIRE, drawn along its length.) */
    '03': [['a', 'pop', 480, [770, 708]], ['~0', 'draw', 760], ['~1', 'draw', 1180], ['~2', 'draw', 1220],
           ['b', 'pop', 1560, [1360, 755]], ['c', 'pop', 1780, [1150, 950]]],
    /* Carry: the patient records the visit (the phone's light blinks), asks in a bubble that fills as it is spoken
       (the phone, its sound, the question), and the doctor's answer, a check, comes back.
       (owner, 2026-12-09, "Navigation, Project Order, Lighting & Design Refinement": with View case study under the
       words, the patient's bubble sat under the button; it now opens above and to the right of her head, its tail
       redrawn to the same point at her mouth (903, 730), so b keeps its origin and f moved with it. Cryptography:
       Alice's bubble moved down to the left of her head for the same reason, its tail re-anchored to her head and its
       stray 1px black outline removed; Figma 984:3229-3235.) */
    '02': [['a', 'pulse', 500, [979, 841]], ['z1', 'still'], ['b', 'pop', 850, [903, 730]], ['c', 'fade', 1050], ['d', 'fade', 1150], ['e', 'fade', 1250],
           ['f', 'pop', 1400, [1030, 640]], ['g', 'pop', 1750, [1240, 843]]],
    /* Oncology: the gate confirms the specimen in green (its light and the tray's check), then the station's checks come
       up one by one. (The red scan stays in the backdrop: the scientist stands in front of it.) */
    '05': [['b', 'on', 480], ['c', 'fade', 900], ['d', 'fade', 1020], ['e', 'fade', 1140], ['z4', 'still']],
    /* Scale: the practice phone on the side table glows. */
    '10': [['a', 'glow', 520], ['z1', 'still']],
    /* OptiFlow: the payor's letters move down the processors, the reviewer's screen fills, the change goes through
       (the green mark), then the diagram's own labels, in the order of the work. */
    '04': [['b', 'rise', 600], ['z1', 'still'], ['c', 'rise', 720], ['z2', 'still'], ['d', 'rise', 840], ['z3', 'still'], ['a', 'rise', 480], ['z4', 'still'],
           ['e', 'on', 1000], ['z5', 'still'], ['f', 'pop', 1350, [1240, 917]], ['z6', 'still'], ['g', 'fade', 1600], ['h', 'fade', 1700], ['i', 'fade', 1800], ['j', 'fade', 1900]],
    /* Design System Audit: the system's sheets are set down from the foundation up (gradients, swatches, type,
       components), the tools come in (the toolbar, the layers panel), then the cursors land on the button and the
       swatch. */
    '06': [['a', 'rise', 480], ['b', 'rise', 620], ['c', 'rise', 760], ['d', 'rise', 900], ['f', 'fade', 1180], ['e', 'fade', 1280],
           ['h', 'pop', 1480, [1612, 500]], ['g', 'pop', 1680, [1606, 976]], ['z8', 'still']],
    /* TexCivic (Figma 912:2, 'Bleed · 11'): the filing cabinet opens and a record rises from it, the reading lamp comes
       up, the laptop wakes, then the room's own three labels, in the order of the story: seven decades of filings, the
       official record, what applies to you. */
    '11': [['b', 'rise', 520], ['z1', 'still'], ['a', 'glow', 820], ['z2', 'still'], ['c', 'on', 1100], ['z3', 'still'],
           ['d', 'pop', 1450, [781, 920]], ['e', 'pop', 1650, [1350, 790]], ['f', 'pop', 1850, [933, 1090]]]
  };
  function scenes(host) {
    /* LIGHT WORK (2026-12-19): the Landing's project panel (assets/vf/lw.js) hosts these scenes too, at every width, so
       on the Landing they are built even where the board has no project index (the phone board) */
    var lwHost = !!(window.LW && window.LW.on && window.LW.page === 'landing');
    if (scenes.on || !window.W05 || (!host.querySelector('.lc .idx > li') && !lwHost)) return; scenes.on = 1;
    var H = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)');
    var R = function (e) { return (Element.prototype.__vfRect || Element.prototype.getBoundingClientRect).call(e); };
    var mk = function (t, c, p) { var e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
    /* TEXCIVIC FIRST IN THE SCENES (owner, 2026-12-16: "make the texcivic project to first to appear in scene view"): the
       Scenes read the list with TexCivic moved to the front, and open on it until the visitor picks a project in this tab
       (then they return to their pick, as before). Only the Scenes: the Grid, the list and the phone keep the
       consumer-first order (ninth(), 2026-12-15). */
    var lis = function () { var a = [].filter.call(host.querySelectorAll('.lc .idx > li'), function (l) { return !l.hidden && SC[l.dataset.n]; });
      var t = a.filter(function (l) { return l.dataset.n === '11'; }); return t.concat(a.filter(function (l) { return l.dataset.n !== '11'; })); };
    var picked = function () { try { return sessionStorage.getItem('pscn-pick') === '1'; } catch (e) { return false; } };
    var open0 = function () { var f = lis()[0] && lis()[0].dataset.n; return picked() ? (curN() || f) : f; };
    var curN = function () { var l = host.querySelector('.lc .idx > li .ix[aria-current]'); l = l && l.closest('li'); return l && l.dataset.n; };
    var L = mk('section', '', document.body); L.id = 'pscn'; L.setAttribute('aria-label', 'Project');
    /* the page's heading (review, 2026-12-09: Projects had no h1 while the scenes are up, and the journey's focus went to
       the board's hidden title, so it fell to the body); read, not shown, and where the journey hands focus (w05.js) */
    var h1 = mk('h1', 'w05-gsr', L); h1.textContent = 'Projects'; h1.setAttribute('tabindex', '-1');
    var stage = mk('div', 'pscn-st', L), hd = mk('div', 'pscn-hd', L);
    /* NO EYEBROWS (owner, 2026-12-11): the line above the title ("01 · Public guide · Texas legislation") moved under the
       summary as plain text, the project's kind only; its number is the rail's below */
    var ttl = mk('h2', 'pscn-t', hd), sub = mk('p', 'pscn-s', hd), eye = mk('p', 'pscn-eye', hd);
    var nav = mk('nav', 'pscn-nav', L); nav.setAttribute('aria-label', 'Projects');
    var all = mk('button', 'pscn-all', nav), pv = mk('button', 'pscn-pv', nav), rail = mk('ol', 'pscn-rail', nav), nx = mk('button', 'pscn-nx', nav), cta = mk('a', 'pscn-cta', hd);
    /* VIEW CASE STUDY UNDER THE WORDS (owner, 2026-12-09, "PROJECTS | Navigation, Project Order, Lighting & Design
       Refinement"): title, summary, View case study, then the illustration. It was the last pill in the bar below; it is
       the same link, styled and wired as before, now the head's last line; the bar keeps All projects, the arrows and
       the numbers. */
    pv.type = nx.type = all.type = 'button'; pv.setAttribute('aria-label', 'Previous project'); nx.setAttribute('aria-label', 'Next project');
    pv.innerHTML = '<span aria-hidden="true">&larr;</span>'; nx.innerHTML = '<span aria-hidden="true">&rarr;</span>'; all.textContent = 'All projects';
    var built = {}, cur = null, G = null;
    /* PANEL: the element hosting the stage on the Landing (window.PSCN below), or null on /projects */
    var PANEL = null;
    /* SCENE BOUNDS (owner, 2026-12-09, "CRITICAL FIX | Full-Viewport Scene Cropping & Rendering Audit"). Measured cause of
       the cut-off scenes: geo() sized every scene to cover the window (u = max(W/1920, H/1080)) and pinned its right edge
       at x 1880, so on any window wider in proportion than 16:9 is tall (1440x900, 1512x982, 1280x800) the composition was
       scaled past the window and its left 180-250 px fell off the screen: Oncology Specimen Kit lost its packing table and
       the room's left wall, Craigslist its bench and fence. Nothing failed to load (every backdrop decoded 1920x1080; no
       mask, no overflow clip on the scene). Replaced by two layers kept apart:
         the environment, assets/vf/pcv3/sbl-NN.jpg: the approved export with its own scene continued 480 px past each side
         and 270 px above and below (Figma 912:2, 'Bleed · NN'; 2880x1620, the 1920x1080 composition untouched at its
         centre), so the atmosphere reaches the window's edges at any proportion without being stretched;
         the meaningful scene, SB[n]: per project, the box in Set 3 coordinates that holds the people, the room, the
         product and its screens and labels. Each scene is scaled to fit its own box inside the space between the header
         and the project bar (never cover), and centred on it; the environment fills whatever is left. A box is never
         cut by the window, and the artifacts keep their Set 3 positions relative to the illustration. */
    /* VECTOR AND THE REVEAL (owner, 2026-12-09, "Projects | Vector Fidelity, Character Redesign & Sequenced Reveals").
       Measured cause of the soft scenes: sbl-NN.jpg is a 2880x1620 raster drawn at 2880u px, so above u 1 (any window
       past 1920 wide, every Retina screen, browser zoom) it was enlarged. The environment is now sbl-NN.svg, Figma's own
       vector export of the same bleed frames (redrawn people, deeper environmental shadows), sharp at any size.
       ENVIRONMENTS (owner, 2026-12-09, "Full Environment Refinement"): for 08, 03, 02, 05, 10 and 04 the room is no longer
       a diorama in the dark. Each bleed frame gains two editable Figma groups, the floor beyond the room (under its slab)
       and the building around it (in front, kept clear of the story layers and labels): SBL's wealth-management floor,
       the café past the corner, Carry's clinic corridor, Oncology's specimen lab, Scale's home, OptiFlow's operations
       floor. Only sbl-NN.svg changed; the st-NN-* layers and ST's paint order are the same (checked at each lift).
       Craigslist (01) and Design System Audit (06) are excluded and unchanged.
       TEXCIVIC (owner, 2026-12-09, "a full environmental composition ... not like a partial cutout"): the reading room
       now stands in an archive hall, the same two groups: behind, the hall's stone floor, two storeys of wall meeting at
       a corner, tall windows and clerestories, a gallery ledge and seven archive stacks; in front, two long reading
       tables with banker's lamps and chairs, a card catalogue, a reference desk and a plant. sbl-11 and mill-11 only;
       the room, its people and ST['11'] are unchanged, and it takes the same top-left pool and header fade (700, 360).
       FIGURES (owner, 2026-12-09, visual-quality pass; fixed in Figma, then the same layers patched in sbl-NN and mill-NN):
       figures seen from behind with long hair or a hood had a skin ear drawn on top of it (SBL's client, Cryptography's
       Eve, Scale's student), and SBL's client showed a strip of skin between hair cap and hair; Carry's doctor had a
       second, larger tablet painted over the hand, so it floated (the figure's own tablet is hidden, the hand sits on
       the near corner); the ties on SBL's banker and Craigslist's dealer were hairline slivers that read as a red
       outline, now a knot and blade.
       ONCOLOGY AND SCALE (owner, 2026-12-09, "projects 06 and 07 still dont have full environments"): their outer walls
       stopped at one storey and the top half of each frame was a void. Each now has the building above and behind the
       room on the same grid (P = 1020 + .866(a-b), 680 + .5(a+b) - h): floor slabs every 340, upper storeys with night
       windows (wide lab bands and service ducts for Oncology, tall domestic windows and crown moulding for Scale's home),
       spliced into sbl-05/10 and mill-05/10 above the base ground only. On the phone the words now sit over that wall,
       so those two portraits take a soft top fade (88% to 0 over the top 1700 of 2950), the quiet ground the others have.
       SBL, CRYPTOGRAPHY AND CARRY (owner, same day, "i dont see the changes in 02, 04, 05"): the same building above and
       behind, on the same grid: the office tower's storeys darkened to its glass room (x0.62), the cafe in the domestic
       storeys (x0.9), the clinic in the lab's. Figma 1096:2, 1096:205, 1096:445. Carry's doctor: the tablet was drawn
       over the near forearm, so the hand read as a lone blob at its corner; the forearm is drawn again over the tablet
       (Figma 1097:2), reaching the hand. Cryptography's Bob and Eve: their bubble tails were long slivers with a black
       stroke; they are short unstroked wedges aimed at each head, like Alice's (Figma 1098:2, 1098:3).
       TEXCIVIC'S DISTANCE (owner, same day, "a shadow on the project 01's bottom right corner, spread out so that the
       shelfs fade out into the distance"): a broad radial shade from the bottom-right corner (88% easing to 0 over
       1500x1020), under the title scrim (Figma 1098:4).
       Oncology the same (owner, same day, "same for project 06, fade out the bottom right corner"): the racks of kits fade
       into the corner under the same shade, in its top layer st-05-z4 (Figma 1099:2).
       ON THE PHONE TOO (owner, same day, "Yes, phones too"): the phone portraits already had their buildings; mfv-02 gets the
       forearm over the tablet, mfv-03 the three corrected bubble tails, mfv-11 and mfv-05 a corner shade on the visible
       bottom right of a phone (1520,2760, 700x760). Figma 1100:2-7.
       Oncology the same (owner, same day, "same for project 06, fade out the bottom right corner"): the racks of kits fade
       into the corner under the same shade (Figma 984:3536).
       LIGHT FROM THE TOP LEFT (owner, 2026-12-09, "Navigation, Project Order, Lighting & Design Refinement": the scenes
       were too evenly dark, worst on the right). Measured cause: two flat bands in every bleed frame, the title scrim
       (full width, 97% to 47% of its height) and the artifact scrim (the right 1300 px at 80-92%), which hid the right of
       every environment. Now, in Figma and in the files: the artifact scrim is hidden (sbl-NN, st-06-z8, and TexCivic's
       sbl-11); the title scrim is one radial pool centred behind the words (700, 330 in the 2880x1620 frame; 860, 410 for
       OptiFlow and 700, 400 for Craigslist, whose words sit lower; 1300 x 520, held near 90% to half its radius, gone at
       its edge, smaller for Design System Audit so it never reaches the sheets) plus a fade along the top only as deep
       as the header reaches in that scene (measured 290-415 at 1280-2560 wide), so the links stay readable and the
       upper right of each building stays lit. SOFTER (owner, same day: "more subtle, broader, and more atmospheric"): the
       pool held 90-95% to half its radius then fell to 15% within 40% more, a hard-edged blot; now it is 35% wider and
       taller and eases from 82% (76, 62, 42, 26, 11, 0 at .2/.4/.6/.75/.88/1), and the header fade is 40% deeper but
       lighter (62%, 45, 18, 0), so the darkness reads as a vignette rather than an overlay. The prototypes are untouched; the temporary dim while one is open
       (pscn-dim) is unchanged. What sits
       on the scene and is not the scene, the screen labels and the two artifacts drawn into it (Securities-Based Lending's
       collateral account, rebuilt as vector from its capture; Oncology Specimen Kit's kit photograph, cut out on its own
       silhouette with its alpha haze and white card removed and a soft cast shadow under it), is a second layer,
       ovl-NN.svg, so it can arrive after the room: illustration (the scene's 420 ms move), then the leader draws from
       the scene towards its screen (380 ms, from 300 ms), then the labels, artifacts and prototypes rise in together
       (440 ms, overlapping its end). Projects without leaders go straight from the room to the work. A newer choice
       cancels whatever is still running; reduced motion shows every layer at once. Words and navigation are never held.
       Labels (owner, 2026-12-09, illustration refinement pass: "Remove all prototype labels that sit outside of the
       device or visual surface"): the screen labels are gone from every overlay and from the Figma frames, so only the
       two drawn artifacts still need a second layer; the other ovl-NN.svg files are now empty and are not requested.
       The kit sits 170 Figma px nearer the lab (x 1730, was 1900), still clear of the room's wall. */
    /* THE ENTRANCE, IN THREE STAGES (owner, 2026-12-09, "CRITICAL | Implement and Verify the Missing Sequenced Visuals":
       "I still don't see the intended sequenced visual reveals"). Measured cause: the stages overlapped (on direct entry
       the room, the leader and the card all started inside 300 ms, so they read as one fade), and on a return to Projects
       (Home, then Projects; Grid, then Scenes) show() kept the scene it already had and ran nothing, so it arrived whole.
       Now every activation runs the same three stages, and each starts once the one before it has landed:
         1. the illustration: 460 ms, a fade with a slight settle (on a change of project the scene's own 420 ms move is
            this stage);
         2. the leader, where the project keeps one: drawn out from its anchor in the scene towards the screen, 400 ms
            from 460 ms;
         3. the artifact or prototype: a fade with a 12 px rise, 480 ms, from 700 ms (part-way into the leader), or from
            460 ms where there is no leader.
       Each layer holds its hidden state from the first frame (fill backwards), so nothing shows early; a newer choice
       cancels whatever is still running; reduced motion shows every layer at once. Words and navigation are never held. */
    /* THE STORY BEFORE THE PRODUCT (owner, 2026-12-09, "Cinematic, Illustration-Specific Sequencing"; replaced the
       generic three stages of the same day). Each desktop scene now tells its own short story with elements of the
       approved illustration itself, lifted out of the backdrop into their own layers (Figma 912:2: the same vectors,
       hidden in the sbl-NN.svg export and exported alone as st-NN-x.svg, full frame, so they sit exactly where they were):
         environment (460 ms; on a change of project the scene's own move) -> the illustrated objects act -> the scene's
         own annotations (bubbles, diagram labels) -> a held pause (700 ms) -> the leader, where one is approved
         (400 ms) -> the artifact or prototype (480 ms, 240 ms into the leader).
       ST[n] lists each layer, in the illustration's own paint order: [layer, motion, start ms, transform origin in the
       2880x1620 frame]. A lifted element is painted above the backdrop, so whatever stood in front of it in the drawing
       (a figure, the scene's ambient shade and title scrim) is lifted too, into a 'still' layer (zN) placed after it:
       the finished scene is the approved illustration, pixel for pixel. The motions are kept
       few and physical: 'pulse' (a recording light blinking), 'pop' (a speech bubble opening from its tail), 'fade',
       'on' (a screen powering on), 'glow' (a light coming up), 'rise' (an object set down), and for a signal 'draw' (it travels its own path, WIRE s:/e:). The story's end, not a
       fixed time, decides when the leader and the product may come. Every layer holds its hidden state from the first
       frame (fill backwards); a newer choice holds an outgoing scene's waiting layers hidden; reduced motion shows the
       finished scene at once. Words and navigation are never held. Mobile keeps its own static backdrops (mill-NN). */
    var MO = { pulse: [[{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0.3, offset: 0.42 }, { opacity: 1, offset: 0.66 }, { opacity: 0.3, offset: 0.84 }, { opacity: 1 }], 900, 'linear'],
      pop: [[{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 380, 'cubic-bezier(.2,.7,.2,1)'],
      fade: [[{ opacity: 0 }, { opacity: 1 }], 240, 'ease-out'],
      on: [[{ opacity: 0 }, { opacity: 0.7, offset: 0.25 }, { opacity: 0.25, offset: 0.4 }, { opacity: 1 }], 460, 'linear'],
      glow: [[{ opacity: 0 }, { opacity: 1 }], 700, 'cubic-bezier(.4,0,.2,1)'],
      rise: [[{ opacity: 0, transform: 'translateY(-1.1%)' }, { opacity: 1, transform: 'none' }], 420, 'cubic-bezier(.2,.7,.2,1)'] };
    /* A STORY THAT LOOPS (owner, 2026-12-09, TexCivic brief: environment -> objects -> annotations -> hold -> connector
       -> the real product -> the environment dims behind it -> loop). LOOP[n] is how long the product stays on view
       before the story plays again: the room stays, its objects and labels, the connector, the dim and the product go
       out together (400 ms) and the story replays. While the visitor is using the product (any input in it within the
       last 8 s, or focus inside it) the loop waits and looks again 3 s later; a change of project, leaving Projects or
       a newer run cancels it (a run token, so a timer from an earlier run does nothing); reduced motion shows the
       finished scene, dimmed, and never loops. */
    var LOOP = { '11': 9000 }, lpT = 0;
    /* WITH THE ROOM (owner, 2026-12-09: "for 03, the mobile animated prototypes should appear at the same time as the
       illustration"): Craigslist's two phone prototypes come in with the room itself, not after its story and pause */
    var WITH_ROOM = { '01': 1 };
    /* ALL AT ONCE (owner, 2026-12-10: "i dont want the sequence for project 01, show everything at once"): TexCivic comes in
       finished, the room, its objects, labels, connector, dim and devices together in the scene's one entrance; no
       staged reveal and no loop (LOOP['11'] now only keeps its dim layer). Its old story is ST['11'] above. */
    var STATIC = { '11': 1 };
    function loop(sc, at) { var tk = sc.__lpT = ++lpT; clearTimeout(sc.__lp);
      var tick = function () { if (sc.__lpT !== tk || cur !== sc || !active()) return;
        var busy = [].some.call(sc.querySelectorAll('.pscn-slot'), function (sp) { var f = sp.querySelector('iframe');
          return (sp.__act && Date.now() - sp.__act < 8000) || (f && document.activeElement === f); });
        if (busy) { sc.__lp = setTimeout(tick, 3000); return; }
        var out = sc.querySelectorAll('.pscn-ly, .pscn-wire, .pscn-dim, .pscn-slot, .pscn-ov, .pscn-phone'), k = out.length;
        if (!k) return; [].forEach.call(out, function (el) { var a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-in', fill: 'forwards' });
          sc.__seq.push(a); a.onfinish = function () { if (--k === 0 && sc.__lpT === tk && cur === sc) seq(sc, false); }; }); };
      sc.__lp = setTimeout(tick, at); }
    function seq(sc, enter) { (sc.__seq || []).forEach(function (a) { a.cancel(); }); sc.__seq = []; sc.__lpT = 0; clearTimeout(sc.__lp);
      if (RM.matches || !sc.animate) return; var E = 'cubic-bezier(.2,.7,.2,1)', bd = sc.firstChild, w = sc.querySelector('.pscn-wire:not(.pscn-sig)'), W = (WIRE[sc.dataset.n] || []).filter(function (d) { return d.charAt(1) !== ':'; }), S1 = 460, T = S1, t3;
      if (enter) sc.__seq.push(bd.animate([{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: S1, easing: E }));
      if (STATIC[sc.dataset.n]) return;
      [].forEach.call(sc.querySelectorAll('.pscn-ly'), function (el) { var m = MO[el.dataset.m], t = +el.dataset.t; if (!m) return; /* 'still' */
        sc.__seq.push(el.animate(m[0], { duration: m[1], delay: t, easing: m[2], fill: 'backwards' })); T = Math.max(T, t + m[1]); });
      [].forEach.call(sc.querySelectorAll('.pscn-wm'), function (el) { var t = +el.dataset.t; /* a signal travels its own path */
        sc.__seq.push(el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 450, delay: t, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' })); T = Math.max(T, t + 450); });
      if (T > S1) T += 700; /* the pause: the story registers before the product is shown */
      t3 = T;
      if (w && W.length) { var xs = []; W.join(' ').replace(/[MLC] ?(\d+) (\d+)|(\d+) (\d+)/g, function (_, a, b, c) { xs.push(+(a || c)); });
        var x0 = Math.min.apply(0, xs) / 28.8, x1 = Math.max.apply(0, xs) / 28.8;
        sc.__seq.push(w.animate([{ opacity: 0, clipPath: 'inset(-1% ' + (100 - x0) + '% -1% 0)' }, { opacity: 1, offset: 0.12 }, { opacity: 1, clipPath: 'inset(-1% ' + Math.max(0, 99 - x1) + '% -1% 0)' }], { duration: 400, delay: T, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }));
        t3 = T + 240; }
      [].forEach.call(sc.querySelectorAll('.pscn-ov,.pscn-slot,.pscn-phone'), function (el) {
        sc.__seq.push(el.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: WITH_ROOM[sc.dataset.n] ? 0 : t3, easing: E, fill: 'backwards' })); });
      [].forEach.call(sc.querySelectorAll('.pscn-dim'), function (el) { sc.__seq.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: t3 + 240, easing: 'ease-out', fill: 'backwards' })); });
      if (LOOP[sc.dataset.n]) loop(sc, t3 + 480 + LOOP[sc.dataset.n]); }
    /* THE LEADERS MOVE (owner, 2026-12-09: "Animate the dashed lines and make them way more subtle"). The dashed leaders
       and Cryptography Explained's Wi-Fi signals were drawn into the backdrops; they are now hidden there (Figma 912:2) and
       drawn here over the environment, in its 2880x1620 coordinates, as a thin, quiet dash that drifts from the scene
       towards its screen (still under reduced motion). Where a project keeps none, it has none (the owner, same day:
       Carry, Oncology Specimen Kit, Scale and Design System Audit). Securities-Based Lending lost its banker console
       capture; its collateral account now sits beside the monitors and its one leader runs from the monitor to it. */
    /* MORE LEADERS (owner, 2026-12-09: "i also want 07, 06, 05 to have annotations (just a connector to the right place)"):
       Carry from the patient's phone, where the recording is made, to the upload screen; Oncology from the kit on the
       packing bench to the kit; Scale from the phone on the side table to the discover screen. Each runs to the screen's
       near edge. Securities-Based Lending's leader went with its card the same day. */
    var WIRE = {
      '02': ['M978 844 L1745 737'],
      '05': ['M1223 982 C1300 880 1500 800 1739 788'], /* Oncology (owner, 2026-12-09: "connect directly to the specimen shipping boxes moving along the conveyor belt"): from the checked kit on the belt, curving over the terminal rather than through it, to the kit's left edge; was from the packing bench (1068 1014) */
      '10': ['M778 870 L1675 841'],
      '01': ['M993 1008 L1720 700'],
      '03': ['M850 845 L1770 627', 'M1175 1005 L1770 1007', /* both meet the one square's near edge as they met the two screens (owner, 2026-12-10, one animation) */
            
             's:M860 805 C1020 627 1180 551 1340 578', 's:M1340 577 C1321 550 1301 649 1282 874', 'e:M1340 576 C1271 549 1201 692 1132 1004'],
      '04': ['M1207 850 L1770 650', 'M1036 1017 L1770 1050'],
      '11': ['M1062 988 C1110 905 1230 900 1350 968'] }; /* TexCivic: from the reader's laptop to the phone in front (was 1668 780, the popup); arched over the desk lamp, whose shade it ran through (owner, 2026-12-09), was the straight 'M1062 990 L1350 968' */
    function wire(n, bd) { var W = WIRE[n]; if (!W) return; var o = '', q = '', j = 0;
      W.forEach(function (d) { var k = d.charAt(1) === ':' ? d.charAt(0) : '', p = k ? d.slice(2) : d;
        if (!k) { var m = p.match(/^M(\d+) (\d+)/); o += '<path class="pscn-w" d="' + p + '"/><circle cx="' + m[1] + '" cy="' + m[2] + '" r="5"/>'; return; }
        /* a signal (s: Alice and Bob's exchange, e: Eve listening) sits in its own layer, apart from the leaders, and is
           drawn along its length through a mask, so its dashes keep drifting as before */
        var id = 'pscn-m' + n + '-' + j, t = (ST[n] || []).filter(function (l) { return l[0] === '~' + j; })[0]; j++;
        q += '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="2880" height="1620"><path class="pscn-wm" pathLength="1" data-t="' + (t ? t[2] : 0) + '" d="' + p + '"/></mask>' +
          '<path class="pscn-w' + k + '" mask="url(#' + id + ')" d="' + p + '"/>'; });
      [[q, 'pscn-wire pscn-sig'], [o, 'pscn-wire']].forEach(function (a) { if (!a[0]) return;
        var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', a[1]); sv.setAttribute('aria-hidden', 'true');
        sv.setAttribute('viewBox', '0 0 2880 1620'); sv.setAttribute('preserveAspectRatio', 'none'); sv.innerHTML = a[0]; bd.appendChild(sv); }); }
    function geo() {
      if (PANEL) { var pr = PANEL.getBoundingClientRect(); return { top: 0, W: pr.width, H: pr.height, nb: 0, t: fit([16, 95, 1864, 1062], pr.width, pr.height, 0) }; }
      var W = innerWidth, Hh = innerHeight, h = host.querySelector('header.hd'), top = 80;
      /* mid-journey the header is still moving to its Projects place: measure it where it lands (its animations held at
         their end for the reading, then put back), so the scene that fades in does not shift when the journey ends */
      if (h) { var an = H.getAttribute('data-w05') === 'travel' && h.getAnimations ? h.getAnimations() : [], ct = an.map(function (a) { return a.currentTime; });
        an.forEach(function (a) { a.currentTime = a.effect.getComputedTiming().endTime; }); top = R(h).bottom; an.forEach(function (a, i) { a.currentTime = ct[i]; }); }
      return { top: top, W: W, H: Hh, nb: 108, t: fit([16, 95, 1864, 1062], W, Hh, top) };
    }
    function fit(b, W, Hh, top) { if (PANEL) { var pu = Math.min(W / (b[2] - b[0]), Hh / (b[3] - b[1])) * (PANEL.__zoom || 1); /* in a panel: the scene's box fills it, nothing reserved for a bar */
        return { u: pu, ox: (W - (b[2] - b[0]) * pu) / 2 - b[0] * pu + (PANEL.__nx || 0) * W, oy: (Hh - (b[3] - b[1]) * pu) / 2 - b[1] * pu + (PANEL.__ny || 0) * Hh }; }
      var nb = 108, /* the bar: 40px off the bottom, 55px tall, 13px clear */ aw = W - 64, ah = Hh - top - nb - 16, bw = b[2] - b[0], bh = b[3] - b[1];
      var u = Math.min(aw / bw, ah / bh, Math.max(W / 1920, Hh / 1080));
      return { u: u, ox: 32 + (aw - bw * u) / 2 - b[0] * u, oy: top + 8 + (ah - bh * u) / 2 - b[1] * u }; }
    function gs(n) { return fit(SB[n] || [0, 0, 1920, 1080], G.W, G.H, G.top); }
    function place(sc) { var g = gs(sc.dataset.n), u = g.u, bd = sc.firstChild, m = [], x0 = g.ox - BX * u + (sc.__dx || 0), y0 = g.oy - BY * u + (sc.__dy || 0), w = 2880 * u, h = 1620 * u;
      bd.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + w + 'px;height:' + h + 'px;background-image:url(assets/vf/pcv3/sbl-' + sc.dataset.n + '.svg' + (VER ? '?v=' + VER : '') + ')';
      if (x0 > 0.5) m.push('linear-gradient(to right,transparent,#000 6%)'); if (x0 + w < G.W - 0.5) m.push('linear-gradient(to left,transparent,#000 6%)');
      if (y0 > 0.5) m.push('linear-gradient(to bottom,transparent,#000 6%)'); if (y0 + h < G.H - 0.5) m.push('linear-gradient(to top,transparent,#000 6%)');
      bd.style.webkitMaskImage = bd.style.maskImage = m.length ? m.join(',') : 'none'; bd.style.webkitMaskComposite = 'source-in'; bd.style.maskComposite = 'intersect';
      [].forEach.call(bd.querySelectorAll('.pscn-phone'), function (ph) { var s = SC[sc.dataset.n][+ph.getAttribute('data-i')], q = s.r, b = 0.012 * q[2] * u, m = 0.007 * q[2] * u, e = b + m; /* lighter (owner, same day: "too thick, too heavy"): a thin black border and a hairline titanium edge; was 1.75% and 2.1% */
        ph.style.left = (q[0] + BX) * u - e + 'px'; ph.style.top = (q[1] + BY) * u - e + 'px'; ph.style.width = q[2] * u + 2 * e + 'px'; ph.style.height = q[3] * u + 2 * e + 'px';
        ph.style.borderWidth = m + 'px'; ph.style.borderRadius = s.rad * u + e + 'px'; });
      var fd = bd.querySelector('.pscn-fade'); /* the corner shade on the window's bottom-right corner, sized to the window */
      if (fd) { fd.style.setProperty('--fx', (G.W - x0) + 'px'); fd.style.setProperty('--fy', (G.H - y0) + 'px');
        fd.style.setProperty('--rx', (0.62 * G.W) + 'px'); fd.style.setProperty('--ry', (0.95 * G.H) + 'px'); }
      [].forEach.call(bd.querySelectorAll('.pscn-slot'), function (sp) { var q = SC[sc.dataset.n][+sp.getAttribute('data-i')].r;
        sp.style.left = (q[0] + BX) * u + 'px'; sp.style.top = (q[1] + BY) * u + 'px'; sp.style.width = q[2] * u + 'px'; sp.style.height = q[3] * u + 'px';
        sp.style.setProperty('--s', String(q[2] * u / 1000)); sp.style.borderRadius = SC[sc.dataset.n][+sp.getAttribute('data-i')].rad * u + 'px';
        if (sp.getAttribute('data-k') === 'img') { sp.style.backgroundSize = 1920 * u + 'px ' + 1080 * u + 'px'; sp.style.backgroundPosition = (-q[0] * u) + 'px ' + (-q[1] * u) + 'px'; } }); }
    /* PROTECTED ZONES (owner, 2026-12-09: "Eliminate Visual Clashing and Overlaps ... Establish protected layout zones for
       typography, navigation, and primary actions ... responsive positioning constraints ... rather than relying
       entirely on fixed pixel coordinates"). The words keep one type size while the room scales with the window, so at
       some proportions a bubble or label rose into the subtitle or under the button (Cryptography, Carry). guard()
       measures the eyebrow, title, subtitle and button as drawn, the header and the project bar, each with a margin,
       and the room's speech bubbles and labels (ANN: their drawn bounds in the 2880 x 1620 artwork, measured off
       st-NN-x.svg at their largest, so every frame of a pop is inside them), the product and the phone bodies; then
       moves the whole room, its people, bubbles, connectors and product together (place(): sc.__dx, sc.__dy), right and
       down by the least that clears every zone, inside the artwork's own bleed. A bubble never leaves the person it
       belongs to, because nothing moves apart. */
    var ANN = { '02': [[900, 600, 176, 124], [1228, 696, 112, 148]], '03': [[556, 688, 216, 80], [1300, 668, 180, 88], [1064, 840, 160, 104]],
      '04': [[820, 736, 200, 36], [1184, 784, 188, 36], [852, 1092, 292, 40], [1240, 1184, 260, 36]], '11': [[684, 904, 196, 32], [1082, 772, 156, 32], [844, 1072, 176, 36]] };
    function guard(sc) { if (!G || !sc) return; sc.__dx = sc.__dy = 0; place(sc);
      var n = sc.dataset.n, g = gs(n), u = g.u, R = stage.getBoundingClientRect(), x0 = g.ox - BX * u, y0 = g.oy - BY * u, B = { left: R.left + x0, top: R.top + y0 }, P = [], O = [], S = []; /* from the layout, not the drawn box: a scene is still sliding in when this runs */
      var pad = function (r, k) { return { l: r.left - k, t: r.top - k, r: r.right + k, b: r.bottom + k }; };
      [].forEach.call(hd.children, function (e) { var r = e.getBoundingClientRect(); if (r.width && r.height) P.push(pad(r, 20)); });
      P.push({ l: -1e4, t: -1e4, r: 1e4, b: G.top + 8 });
      if (nav) { var nr = nav.getBoundingClientRect(); if (nr.width) P.push(pad(nr, 14)); }
      (ANN[n] || []).forEach(function (a) { O.push({ l: B.left + a[0] * u, t: B.top + a[1] * u, r: B.left + (a[0] + a[2]) * u, b: B.top + (a[1] + a[3]) * u }); });
      (SC[n] || []).forEach(function (q) { var e = (PH[q.k] || q.ph) ? 0.019 * q.r[2] * u : 0, l = B.left + (q.r[0] + BX) * u - e, t = B.top + (q.r[1] + BY) * u - e; S.push({ l: l, t: t, r: l + q.r[2] * u + 2 * e, b: t + q.r[3] * u + 2 * e }); });
      var ov = function (a, b, dx, dy) { var w = Math.min(a.r + dx, b.r) - Math.max(a.l + dx, b.l), h = Math.min(a.b + dy, b.b) - Math.max(a.t + dy, b.t); return w > 0 && h > 0 ? w * h : 0; };
      var out = function (a, dx, dy) { return Math.max(0, a.r + dx - (G.W - 12)) * (a.b - a.t) + Math.max(0, a.b + dy - G.H) * (a.r - a.l); };
      var cost = function (dx, dy) { var c = 0; O.concat(S).forEach(function (o) { P.forEach(function (p) { c += ov(o, p, dx, dy); }); }); S.forEach(function (o) { c += out(o, dx, dy); }); return c; };
      var base = cost(0, 0); if (!base) return; var best = [base, 0, 0], mx = Math.max(0, Math.min(260, -x0)), my = Math.max(0, Math.min(200, -y0));
      var lx = -Math.min(160, Math.max(0, x0 + 2880 * u - G.W)); /* left too, inside the right-hand bleed, when a product would leave the window */
      for (var dy = 0; dy <= my; dy += 8) for (var dx = Math.round(lx / 8) * 8; dx <= mx; dx += 8) { var c = cost(dx, dy); if (c < best[0] - 1 || (Math.abs(c - best[0]) <= 1 && Math.abs(dx) + dy * 1.2 < Math.abs(best[1]) + best[2] * 1.2)) best = [c, dx, dy]; }
      sc.__dx = best[1]; sc.__dy = best[2]; place(sc); }
    /* the words sit where the project's own scene keeps them calm (its relit band, Set 3's 96,118), at one type size for
       every project (the full-frame fit), so the title does not change size from project to project */
    function head(n) { var g = gs(n), t = G.t, h = hd.style, x = Math.max(40, g.ox + 96 * g.u);
      h.left = x + 'px'; h.top = Math.max(G.top + 20, g.oy + 96 * g.u) + 'px';
      h.width = Math.max(320, Math.min(g.ox + 1100 * g.u - x - 48, 760)) + 'px'; L.style.setProperty('--u', String(t.u)); }
    function build(n) { if (built[n]) return built[n];
      var sc = mk('div', 'pscn-sc', stage); sc.dataset.n = n; var bd = mk('div', 'pscn-bd', sc); bd.setAttribute('role', 'img'); bd.setAttribute('aria-label', SET3[n] || '');
      (ST[n] || []).forEach(function (l) { if (l[0].charAt(0) === '~') return; var d = mk('div', 'pscn-ly', bd); d.dataset.m = l[1]; d.dataset.t = String(l[2] || 0);
        d.style.backgroundImage = 'url(assets/vf/pcv3/st-' + n + '-' + l[0] + '.svg' + (VER ? '?v=' + VER : '') + ')';
        if (l[3]) d.style.transformOrigin = (l[3][0] / 28.8) + '% ' + (l[3][1] / 16.2) + '%'; });
      /* THE ROOM FADES INTO THE DISTANCE (owner, 2026-12-09: "i also want the bottom right corners to fade out ... of all
         illustrations"; then of TexCivic, "the bottom right edge should be faded out"). The shade first drawn into
         TexCivic's and Oncology's own SVGs (Figma 1098:4, 1099:2) sat on the scene's corner (2880,1520), which at most
         window proportions is off screen, so the corner you see stayed lit. One shade for every scene now, laid over the
         room and its story layers - under the product, its connector and its labels, never over them - and anchored to
         the window's own bottom-right corner (place()); the two SVG shades are removed. */
      mk('div', 'pscn-fade', bd).setAttribute('aria-hidden', 'true');
      if (LOOP[n]) mk('div', 'pscn-dim', bd).setAttribute('aria-hidden', 'true'); /* under the product, over the room */
      if (OVL[n]) mk('div', 'pscn-ov', bd).style.backgroundImage = 'url(assets/vf/pcv3/ovl-' + n + '.svg' + (VER ? '?v=' + VER : '') + ')';
      /* A REAL PHONE ROUND EVERY PHONE (owner, 2026-12-09: "present that mockup inside a realistic iPhone device treatment
         rather than as a flat floating screen"): each phone screen (Craigslist, Carry, Scale) gets a device body under it,
         its bezel, metal rim and side buttons, modelled on the iPhone 16 Pro (owner, same day: "use iphone 16 pro as
         reference"; was the proportions of the owner's tc-phone.svg): black border 1.75% of the screen's width, natural
         titanium band 2.1%, the Action button and volume keys on the left, the side button and the flush Camera
         Control on the right. The screens already draw their status bar, Dynamic
         Island and home indicator, so only the body is added; the UI inside is untouched. Placed in place(). */
      SC[n].forEach(function (s, i) { if (PH[s.k] || s.ph) mk('i', 'pscn-phone', bd).setAttribute('data-i', String(i)); var sp = mk('span', 'pscn-slot' + (PH[s.k] || s.ph ? ' pscn-ph' : ''), bd); sp.setAttribute('data-i', String(i)); sp.setAttribute('data-k', s.k); sp.setAttribute('data-t', s.t); sp.setAttribute('data-at', String(s.at || 0));
        if (s.k === 'pic' || s.k === 'sbl') { sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', s.t); sp.style.backgroundImage = 'url(' + s.src + (VER ? '?v=' + VER : '') + ')'; }
        if (s.k === 'img') { sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', s.t); sp.style.backgroundImage = 'url(assets/vf/pcv3/set3-' + n + '.webp)'; } });
      wire(n, bd); if (G) place(sc); return (built[n] = sc); }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var sp = e.target; sp.__on = e.isIntersecting;
      if (sp.__on && !sp.__b) setTimeout(function () { if (sp.__on) slotBuild(sp); }, 480); /* first build after the scene has settled, never during its move */
      slotOn(sp, sp.__on); }); });
    function liveOn(sc) { [].forEach.call(sc.querySelectorAll('.pscn-slot:not([data-k="img"])'), function (sp) { if (!sp.__io) { sp.__io = 1; io.observe(sp); } }); }
    function text(n) { var p = host.querySelector('.pns .pn[data-n="' + n + '"]'); if (!p) return; var g = function (s) { return p.querySelector(s); };
      var b = g('.ptag'); eye.textContent = b ? b.textContent.trim() : '';
      ttl.innerHTML = g('.pt') ? g('.pt').innerHTML : ''; sub.textContent = g('.pf') ? g('.pf').textContent.trim() : '';
      var c = g('a.pc'); cta.hidden = !c; if (c) { cta.href = c.getAttribute('href'); cta.innerHTML = c.innerHTML; ['target', 'rel', 'download'].forEach(function (k) { if (c.hasAttribute(k)) cta.setAttribute(k, c.getAttribute(k)); else cta.removeAttribute(k); }); cta.__o = c; } }
    function railSync(n) { var L2 = lis(); rail.innerHTML = '';
      L2.forEach(function (l, k) { var li = mk('li', '', rail), b = mk('button', '', li), nm = (l.querySelector('.ix') || l).textContent.replace(/\s+/g, ' ').trim().replace(/^\d+\s*/, '');
        b.type = 'button'; b.textContent = (k < 9 ? '0' : '') + (k + 1); b.setAttribute('aria-label', nm); b.title = nm; if (l.dataset.n === n) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () { go(l); }); });
      var i = L2.map(function (l) { return l.dataset.n; }).indexOf(n); pv.disabled = i <= 0; nx.disabled = i < 0 || i >= L2.length - 1; }
    function show(n) { if (!n || !SC[n] || (cur && cur.dataset.n === n)) return; var sc = build(n), old = cur, L2 = lis().map(function (l) { return l.dataset.n; });
      var dir = old ? (L2.indexOf(n) > L2.indexOf(old.dataset.n) ? 1 : -1) : 0; cur = sc; text(n); railSync(n); if (G && !PANEL) { head(n); guard(sc); }
      [].forEach.call(stage.children, function (x) { if (x !== sc && x !== old) x.classList.remove('is-on'); });
      sc.classList.add('is-on'); liveOn(sc); stage.appendChild(old || sc); if (old) stage.insertBefore(sc, old);
      if (old) (old.__seq || []).forEach(function (a) { a.pause(); }); seq(sc, !old); /* held, not cancelled: a layer still waiting stays hidden while its scene leaves (cancelling showed it at full strength) */
      /* the neighbours, ahead of time: their backdrops at once; their prototypes once this scene has settled and the page
         is idle, so a prototype never starts up (a parse that can hold the page for a second) during a move. They are
         built hidden and stay paused until shown, and are never rebuilt. */
      var nb = L2.slice(Math.max(0, L2.indexOf(n) - 1), L2.indexOf(n) + 2).filter(function (m) { return m !== n; });
      nb.forEach(function (m) { [OVL[m] ? 'ovl-' + m : '', 'sbl-' + m].concat((ST[m] || []).filter(function (l) { return l[0].charAt(0) !== '~'; }).map(function (l) { return 'st-' + m + '-' + l[0]; })).forEach(function (k) { if (!k) return; var im = new Image(); im.src = 'assets/vf/pcv3/' + k + '.svg' + (VER ? '?v=' + VER : ''); if (im.decode) im.decode().catch(function () {}); }); }); /* decoded ahead: a vector backdrop is parsed once, here, not during the move */
      clearTimeout(show.pre); show.pre = setTimeout(function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(function () {
        if (cur !== sc) return; nb.forEach(function (m) { [].forEach.call(build(m).querySelectorAll('.pscn-slot:not([data-k="img"])'), function (sp) { if (!sp.__io) { sp.__io = 1; io.observe(sp); } slotBuild(sp); }); }); }, { timeout: 2000 }); }, 1400);
      if (!old) return; var done = function () { if (old !== cur) { (old.__seq || []).forEach(function (a) { a.cancel(); }); old.__seq = []; old.classList.remove('is-on'); } old.style.transform = old.style.opacity = ''; sc.style.transform = sc.style.opacity = ''; };
      if (RM.matches || !sc.animate) { done(); return; }
      var E = 'cubic-bezier(.2,.7,.2,1)';
      sc.animate([{ opacity: 0, transform: 'scale(' + (dir > 0 ? 0.955 : 1.045) + ')' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: E });
      var a = old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(' + (dir > 0 ? 1.045 : 0.955) + ')' }], { duration: 320, easing: E, fill: 'forwards' });
      hd.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: E });
      a.onfinish = function () { a.cancel(); done(); }; }
    function step(d) { var L2 = lis(), i = L2.map(function (l) { return l.dataset.n; }).indexOf(cur && cur.dataset.n), j = i + d; if (i < 0 || j < 0 || j >= L2.length) return; go(L2[j]); }
    /* a pick from the rail or the arrows: remembered for the tab (open0), and shown even when the list already marks it
       current (the Scenes can open on TexCivic while the list still marks its own first) */
    function go(l) { try { sessionStorage.setItem('pscn-pick', '1'); } catch (e) {} var x = l.querySelector('.ix');
      if (curN() === l.dataset.n) show(l.dataset.n); else if (x) x.click(); }
    function active() { return !!PANEL || H.getAttribute('data-w05') === 'projects' && H.getAttribute('data-w05-view') !== 'grid' && W05.range() === 'd'; }
    /* THE JOURNEY LANDS ON THE SCENE (owner, 2026-12-09: "when view projects is selected ... it lags and fragments
       everything and then transitions into the projects page"). Measured: from 400 ms the journey faded in the project
       board the scenes replace (the index, the carousel with its old capture, the Scenes/Grid switch), and only when it
       ended did the scenes take over, hiding all of it and fading in over the top: two destinations, one after the other.
       Now the board stays hidden while the journey runs (w05.css), the project's environment is decoded as it starts,
       and the scene fades in as the camera lands (500-950 ms), so the journey ends where it arrives; the way back fades
       the scene out first. */
    var trip = 0;
    function travelling() { return H.getAttribute('data-w05') === 'travel' && W05.range() === 'd' && H.getAttribute('data-w05-view') !== 'grid'; }
    function sync() { if (PANEL) { G = geo(); Object.keys(built).forEach(function (n) { place(built[n]); }); return; }
      var on = active(), was = H.classList.contains('pscn-on');
      if (travelling()) { var fwd = /^\/projects/.test(location.pathname), t = ++trip;
        if (fwd) { var n0 = open0(); if (n0) { var im = new Image(); im.src = 'assets/vf/pcv3/sbl-' + n0 + '.svg' + (VER ? '?v=' + VER : ''); if (im.decode) im.decode().catch(function () {}); }
          if (!was) setTimeout(function () { if (t !== trip || !travelling()) return; H.classList.add('pscn-on'); G = geo(); Object.keys(built).forEach(function (n) { place(built[n]); });
            var k0 = cur; show(open0()); if (cur) { head(cur.dataset.n); guard(cur); if (cur === k0) seq(cur, 1); }
            if (!RM.matches && L.animate) L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' }); }, RM.matches ? 0 : 500); }
        else if (was) { if (!RM.matches && L.animate) L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = function (e) { if (t === trip) H.classList.remove('pscn-on'); e.target.cancel(); }; else H.classList.remove('pscn-on'); }
        return; }
      trip++; H.classList.toggle('pscn-on', on); if (!on && cur) (cur.__seq || []).forEach(function (a) { a.cancel(); }); /* leaving: stop it; the return runs it again */
      /* the view switch names what it shows now: Scenes, not the Orbit it replaced (desktop only; the switch exists there) */
      if (W05.range() === 'd') [].forEach.call(document.querySelectorAll('.w05-seg button[data-v="orbit"]'), function (b) { if (/orbit/i.test(b.textContent)) b.textContent = 'Scenes'; });
      if (on) { G = geo(); Object.keys(built).forEach(function (n) { place(built[n]); }); if (cur) { head(cur.dataset.n); guard(cur); }
        var k1 = cur; show(open0()); if (!was && cur && cur === k1) seq(cur, 1);
        if (!was && !RM.matches && L.animate) L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); } }
    pv.addEventListener('click', function () { step(-1); }); nx.addEventListener('click', function () { step(1); });
    all.addEventListener('click', function () { var b = document.querySelector('.w05-ptitle .w05-seg button[data-v="grid"]'); if (b) b.click(); });
    cta.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !cta.__o) return; e.preventDefault(); cta.__o.click(); });
    L.addEventListener('wheel', function (e) { e.stopPropagation(); if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) { if (!active() || e.altKey || e.ctrlKey || e.metaKey) return; var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(t.tagName))) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (t && t.closest && t.closest('.pscn-rail, [role="radiogroup"]')) return; e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
    var tx = null; stage.addEventListener('touchstart', function (e) { tx = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (!tx) return; var t = e.changedTouches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); });
    new MutationObserver(sync).observe(H, { attributes: true, attributeFilter: ['data-w05', 'data-w05-view'] });
    if (host.querySelector('.lc .idx')) /* absent on the phone board, where only the Landing's panel hosts the scenes */
      new MutationObserver(function () { if (active()) show(curN()); }).observe(host.querySelector('.lc .idx'), { subtree: true, attributes: true, attributeFilter: ['aria-current', 'hidden'] });
    addEventListener('resize', function () { clearTimeout(sync.t); sync.t = setTimeout(sync, 80); });
    /* THE LANDING'S PANEL (Light work, 2026-12-19; assets/vf/lw.js): the stage moves into the panel and shows one project
       there, everything of the scene view except its title and subtitle (the panel sets its own); the live prototypes
       are the same slots, aspect-locked as before. fit() is called when the panel changes size. */
    window.PSCN = {
      host: function (box, n) { if (!SC[n]) return false; PANEL = box; if (stage.parentNode !== box) box.appendChild(stage); H.classList.add('lw-live');
        G = geo(); Object.keys(built).forEach(function (k) { place(built[k]); }); var was = cur; show(n); if (cur && cur === was) { place(cur); seq(cur, 1); } return true; },
      fit: function () { if (!PANEL) return; G = geo(); Object.keys(built).forEach(function (k) { place(built[k]); }); },
      leave: function () { if (cur) { (cur.__seq || []).forEach(function (a) { a.cancel(); }); cur.__lpT = 0; } }
    };
    sync();
  }
  /* PROJECTS ON A PHONE: PORTRAIT SCENES, LEFT TO RIGHT (owner, 2026-12-09, "MAJOR DESIGN STEER ADDENDUM | Full-Viewport
     Mobile Projects with Horizontal Navigation"; replaces the accordion while it is up). The same presentation as the
     desktop scenes, recomposed for portrait from Figma 949:345 ('PCV | Isometric Illustrations · Mobile portrait'), with
     the X axis as the one way through: one project fills the screen, the next comes in from the right.
       Composition, top to bottom: the project's number and category, its title and line on the frame's own dark band
          (the band above the scene in every 949:345 frame, so the words never sit on illustration), the scene, and in
          front of the scene's floor one large screen. The scene was first a panel (mscn-NN.jpg); since 2026-12-09 it is
          the whole background (see lay() below).
       Screens: where the frame has two, one is shown at a time and a pair of buttons under the title switches them; the
          words on the buttons are the frame's own labels (the part before ' · '; the whole label is the button's name).
          Live where the project's prototype can show that state (the desktop scenes' rules: Craigslist and Scale both
          screens, Carry, Cryptography Explained and OptiFlow the first); otherwise the frame's real capture
          (assets/vf/pcv3/mcap-*.jpg, exported 3x from 949:345 without its shadow). Only the screen in view runs; the
          others are not built, or are paused, until shown.
       Cryptography Explained runs in its own phone layout here (the app switches to it below 560px): drawn at the screen's
          size, unscaled, and free to scroll inside itself, as it does on a phone.
       Moving: Previous / Next under the screen, with where you are ('02 / 08') and eight marks; a horizontal swipe that
          starts on the scene or the words (never inside a screen, whose own taps, scrolls and drags are its own, and not
          within 24px of either edge, which belong to the browser's back and forward); arrow keys. The incoming scene
          slides in from the side it comes from while the one left recedes (380 ms); reduced motion swaps them.
       The gallery stays the source: its rows give the order, words and case-study links, and its link is what View case
          study presses, so the case study's Back finds the project left (sessionStorage 'mscn'). */
  /* ILLUSTRATION ONLY (owner, 2026-12-09, "MAJOR MOBILE DESIGN STEER | Illustration-Only Projects, Interactive Case
     Studies"; supersedes the screens above). Each project on a phone is its isometric illustration, its words and the
     bar: no prototype, capture or screen is built here, so nothing is mounted and nothing runs. The live work is in each
     case study. MSC gives each scene's height in its 1080-wide 949:345 crop. */
  var MSHORT = { "How I Designed a Way for Patients to Prepare for and Remember Doctor Visits": [ "How I Helped Patients Prepare for Visits", "Carry helps patients prepare questions before a visit and find the answers in their recording after. In tests, 85 to 90% prepared unassisted." ], "How I Designed a Public Guide to Texas Legislation": [ "How I Made Texas Bills Easy to Follow", "TexCivic shows Texans which state bills affect them, in plain language. In moderated tests, people completed 35 of 50 tasks unaided." ], "How I Made a Complicated Loan Tool Easier for Bankers to Use": [ "How I Simplified a Bank’s Loan Tool", "On a three-month contract, I got PNC’s securities-based loan tool to the finish line. We cut application time in half in the first MVP, and got to about 67% by the end." ], "How I Designed a Way to Check AI-Generated Billing Information": [ "How I Kept Humans in the Loop on AI Billing", "With a design lead, I designed how reviewers correct AI-tagged billing documents. The team reported 70% fewer manual reviews and 5× more cleared per hour." ], "How I Redesigned Car Shopping in Craigslist’s iPhone App": [ "How I Redesigned Craigslist Car Search", "In a paid challenge, I redesigned how Craigslist’s iPhone app finds used cars nearby. In timed tests, it was faster across the measured tasks." ], "How I Made Data Encryption Easier to Understand": [ "How I Explained Encryption", "On a startup contract, I’m designing an interactive explainer that shows developers how ECDH and AES-GCM keep a message private." ], "How I Redesigned a Kit to Protect Cancer Test Samples": [ "How I Redesigned a Cancer Sample Kit", "As support designer for two weeks, I redrew the packing instructions for oncology specimen kits. Affected tasks got about 20% faster in internal timing." ], "How I Designed a Marketplace for Music Students and Teachers": [ "How I Built a Music Lesson Marketplace", "I’m designing and building a marketplace where students book music teachers. Users have tested the MVP end to end." ], "How I Audited a Healthcare Portal and Wrote Clearer Rules for It": [ "How I Audited a Healthcare Portal", "As support designer on a provider team, I audited four workflows in a healthcare portal and designed one shared row pattern, which engineering built." ] };
  var MSC = { '08': 851, '01': 851, '03': 851, '02': 851, '05': 851, '10': 851, '06': 1138, '04': 851, '11': 851 };
  function mscenes(host) {
    var gal = host.querySelector('#vf-gallery'); if (mscenes.on || !gal || !window.W05) return; mscenes.on = 1;
    var H = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)');
    var mk = function (t, c, p) { var e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
    var rows = [].filter.call(gal.querySelectorAll('.vf-ch[data-n]'), function (c) { return MSC[c.dataset.n]; });
    if (!rows.length) return; var order = rows.map(function (c) { return c.dataset.n; });
    /* TexCivic first on the phone too (owner, 2026-12-16: "texcivic should also be the first project on mobile"), as in
       the desktop Scenes and Grid; the rest keep the consumer-first order */
    if (order.indexOf('11') > 0) order = ['11'].concat(order.filter(function (n) { return n !== '11'; }));
    var L = mk('section', '', document.body); L.id = 'mscn'; L.setAttribute('aria-label', 'Project'); L.setAttribute('aria-roledescription', 'carousel');
    var h1 = mk('h1', 'w05-gsr', L); h1.textContent = 'Projects'; h1.setAttribute('tabindex', '-1'); /* as on desktop (#pscn) */
    var stage = mk('div', 'mscn-st', L), bar = mk('nav', 'mscn-bar', L); bar.setAttribute('aria-label', 'Projects');
    var marks = mk('ol', 'mscn-marks', bar); marks.setAttribute('aria-hidden', 'true');
    var row = mk('div', 'mscn-row', bar), pv = mk('button', 'mscn-pv', row), cnt = mk('p', 'mscn-n', row), nx = mk('button', 'mscn-nx', row), cta = mk('a', 'mscn-cta');
    pv.type = nx.type = 'button'; pv.setAttribute('aria-label', 'Previous project'); nx.setAttribute('aria-label', 'Next project');
    pv.innerHTML = '<span aria-hidden="true">&larr;</span>'; nx.innerHTML = '<span aria-hidden="true">&rarr;</span>'; cnt.setAttribute('aria-live', 'polite');
    order.forEach(function () { mk('li', '', marks); });
    var built = {}, cur = null, G = null;
    function words(n) { var c = gal.querySelector('.vf-ch[data-n="' + n + '"]'), g = function (s) { var e = c.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
      return { num: g('.vf-an'), name: g('.vf-am'), cat: g('.vf-ac'), title: g('.vf-aq'), line: g('.lead'), a: c.querySelector('a.pc') }; }
    function geo() { var W = innerWidth, Hh = innerHeight, top = 64;
      /* below everything the header draws (its name is moved down by a translate, so the header's own box is not enough) */
      [].forEach.call(document.querySelectorAll('header.top .tr, header.top .sigw, .vf-mm-btn, header.top button'), function (e) { var r = e.getBoundingClientRect(); if (r.height && r.top < 160) top = Math.max(top, r.bottom); });
      return { W: W, H: Hh, top: top, dn: Math.round(Math.max(18, Math.min(28, Hh * 0.03))), bar: bar.getBoundingClientRect().top || Hh - 110 }; }
    /* THE ILLUSTRATION IS THE PHONE'S WHOLE BACKGROUND (owner, 2026-12-09: "the illustration is the environmental backdrop
       for the whole viewport. It should not appear as a contained panel", then "CRITICAL FIX | Full-Viewport Scene
       Cropping", then "MAJOR MOBILE DESIGN STEER | Illustration-Only Projects"). Figma 949:345, section 'Mobile v2 ·
       illustration only' (989:*): each frame's own scene at 1:1 in a 1080x2950 portrait, its crop (1080x851, 1138 for
       Design System Audit) at y 1150, the scene continued above and below; the caption labels (OptiFlow's) left out. Above
       the crop, where the header and the words sit, and below it, where the bar sits, the scene's own fills are lit
       darker with a long falloff (Craigslist, whose street runs to the top, also has a soft shadow drawn into its
       environment); Design System Audit's sheets are the work and are never relit. Exported at 1.5x (1620x4425) so the
       people stay sharp on a 3x phone: assets/vf/pcv3/mill-NN.jpg. Replaces mbg-NN.jpg (the crop at y 650, under a screen).
       VECTOR (owner, 2026-12-09, "Vector Fidelity, Character Redesign & Sequenced Reveals"): now mill-NN.svg, the same
       frames exported as vector with the redrawn people and the deeper environmental shadows, so the scene is sharp at
       any zoom and on any screen; the 1.5x JPEGs stay in the folder, unused.
       ENVIRONMENTS (owner, 2026-12-09): the portraits carry scaled copies of the same environment groups as the desktop
       frames, so the phone shows the room inside its building too. OptiFlow's portrait leaves out the server racks: at
       768 they sat behind the title.
       Drawn at the window's width; the crop is centred between the words and the bar, never cut (on a window too short
       for it, the whole portrait is scaled down and its sides meet the page colour softly).
       FULL-VIEWPORT ENVIRONMENTS (owner, 2026-12-09, "MOBILE PROJECTS | Full-viewport environmental recomposition";
       replaces mill-NN.svg, which stays in the folder, unused, and the soft side masks above): Figma 949:345, section
       'Mobile v3' (1089:2). Each portrait is recomposed as a whole world rather than a scene on a dark page: a 1800x3800
       bleed with the v2 scene box at 360,1600 (1080x851; 1138 for Design System Audit). The architecture rises past the
       top edge (the building above the room for SBL, Cryptography Explained, Carry, Specimen and Scale, three and six
       storeys more; storeys above the archive hall for TexCivic; the operations floor's building for OptiFlow; a studio
       round the sheets for Design System Audit; the block round the lot for Craigslist), the floor runs on past the
       bottom and both sides (ground plus iso seams), and the light is one broad, soft falloff toward the upper left with
       a light one under the bar, both lighter than v2's shade and title fade (owner, the same day: "reduce shadows
       intensity throughout"). The sheets are never relit: in 06 the falloff sits under them. Exported as vector:
       assets/vf/pcv3/mfv-NN.svg. Sized so the scene box sits between the words and the bar at the window's width or
       less, then never smaller than the window in either direction: the bleed always covers it, so no edge, band or
       mask is drawn. */
    function lay(sc) { if (!G) return; var n = sc.dataset.n, hd = sc.querySelector('.mscn-hd'), bd = sc.querySelector('.mscn-bd');
      var side = Math.max(16, (G.W - 560) / 2); hd.style.left = hd.style.right = side + 'px'; hd.style.top = G.top + 6 + G.dn + 'px';
      /* the words sit lower (owner, 2026-12-17: "lower the title, subtitle, text below the subtitle and view experience
         cta"): G.dn, 3% of the window's height between 18 and 28px, below where they were, "only lower it enough so it doesnt look
         visually grouped with sarthak sahoo (header)"; the room follows them down */
      var hb = G.top + 14 + G.dn + hd.offsetHeight, bot = G.bar - 8, sh = MSC[n], k = Math.min(G.W / 1080, (bot - hb - 16) / sh);
      k = Math.max(k, G.W / 1800, G.H / 3800);
      var by = hb + Math.max(8, (bot - hb - sh * k) / 2), ew = 1800 * k, eh = 3800 * k, ex = (G.W - ew) / 2, ey = by - 1600 * k;
      ey = Math.min(0, Math.max(G.H - eh, ey)); by = ey + 1600 * k;
      bd.style.left = ex + 'px'; bd.style.top = ey + 'px'; bd.style.width = ew + 'px'; bd.style.height = eh + 'px';
      bd.style.webkitMaskImage = bd.style.maskImage = 'none'; bd.__safe = [ex + 360 * k, by, ex + 1440 * k, by + sh * k];
      var vl = sc.querySelector('.mscn-vl'); if (vl) vl.style.height = Math.round(hb + 140) + 'px'; } /* the veil reaches just past the words (w05.css THE WORDS OVER A SOFTER SCENE) */
    function build(n) { if (built[n]) return built[n]; var w = words(n);
      var sc = mk('div', 'mscn-sc', stage); sc.dataset.n = n; sc.setAttribute('role', 'group'); sc.setAttribute('aria-roledescription', 'slide');
      sc.setAttribute('aria-label', w.num + ' of ' + ('0' + order.length).slice(-2) + ': ' + w.name);
      var bd = mk('div', 'mscn-bd', sc); bd.setAttribute('role', 'img'); bd.setAttribute('aria-label', (SET3[n] || w.name)); bd.style.backgroundImage = 'url(assets/vf/pcv3/mfv-' + n + '.svg' + (VER ? '?v=' + VER : '') + ')';
      var vl = mk('div', 'mscn-vl', sc); vl.setAttribute('aria-hidden', 'true'); vl.innerHTML = '<i></i><i></i><i></i><i></i>';
      var hd = mk('div', 'mscn-hd', sc), t = mk('h2', 'mscn-t', hd), l = mk('p', 'mscn-s', hd), e = mk('p', 'mscn-eye', hd); /* kind under the line, no number: the counter has it (2026-12-11) */
      /* HALF THE WORDS ON THE PHONE (owner, 2026-12-16: "on mobile, the subtitles and titles for the projects when i click
         view projects, there is just too much to read. Rewrite them so that the amount of characters is cut in half"): each
         project's title and line here are about half the characters of the gallery's, cut from them with nothing added;
         keyed by the full title, so a title edited at its source falls back to the full words. Phone scenes only. */
      var sh = MSHORT[w.title]; e.textContent = w.cat || ''; t.textContent = sh ? sh[0] : w.title; l.textContent = sh ? sh[1] : w.line;
      built[n] = sc; lay(sc); return sc; }
    function chrome(n) { var i = order.indexOf(n), w = words(n); cnt.textContent = ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + order.length).slice(-2);
      cnt.setAttribute('aria-label', 'Project ' + (i + 1) + ' of ' + order.length + ': ' + w.name);
      [].forEach.call(marks.children, function (m, k) { m.classList.toggle('is-on', k === i); }); pv.disabled = i <= 0; nx.disabled = i >= order.length - 1;
      var a = w.a; cta.hidden = !a; if (a) { cta.href = a.getAttribute('href'); cta.textContent = a.textContent.trim(); cta.__o = a;
        cta.innerHTML += ' <span aria-hidden="true">&rarr;</span>'; }
      /* the one View case study sits under the shown project's words, not in the bar (owner, 2026-12-09, as on desktop):
         it moves into that scene's head before show() lays the scene out, so lay() measures it and the illustration
         starts below it, in view without scrolling */
      var hh = built[n] && built[n].querySelector('.mscn-hd'); if (hh && cta.parentNode !== hh) hh.appendChild(cta); }
    function show(n, dir) { if (!n || (cur && cur.dataset.n === n)) return; var sc = build(n), old = cur; cur = sc; chrome(n);
      try { sessionStorage.setItem('mscn', n); } catch (e) {}
      [].forEach.call(stage.children, function (x) { if (x !== sc && x !== old) x.classList.remove('is-on'); });
      /* a scene that is still leaving (a quick back-and-forth) stops leaving: its exit would otherwise end after it has
         come back and hide it, leaving the screen empty */
      [].forEach.call(stage.children, function (x) { if (x.__out) { x.__out.cancel(); x.__out = null; } });
      sc.classList.add('is-on'); lay(sc);
      var i = order.indexOf(n); [order[i - 1], order[i + 1]].forEach(function (m) { if (m) { var im = new Image(); im.src = 'assets/vf/pcv3/mfv-' + m + '.svg' + (VER ? '?v=' + VER : ''); } });
      if (!old) return; var done = function () { if (old !== cur) old.classList.remove('is-on'); };
      if (RM.matches || !sc.animate) { done(); return; }
      var E = 'cubic-bezier(.2,.7,.2,1)', d = dir || 1;
      sc.animate([{ opacity: 0, transform: 'translateX(' + 34 * d + '%)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: E });
      var a = old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -10 * d + '%) scale(.94)' }], { duration: 320, easing: E, fill: 'forwards' });
      old.__out = a; a.onfinish = function () { a.cancel(); if (old.__out === a) old.__out = null; done(); }; }
    function step(d) { var i = order.indexOf(cur && cur.dataset.n), j = i + d; if (i < 0 || j < 0 || j >= order.length) return; show(order[j], d); }
    function active() { return H.getAttribute('data-w05') === 'projects' && W05.range() === 'm'; }
    /* THE JOURNEY LANDS ON THE SCENE (owner, 2026-12-10, "CRITICAL MOBILE BUG | Remove Legacy Projects List From
       Transition"). Recorded at the device's frame rate: View Projects faded the old list of rows in (the journey's
       400-650 ms, about 40 frames), the scene switched on only when the journey ended, then faded in over 280 ms from
       transparent over a landing already faded out: a black frame. Now, as on desktop (pscenes), the scene is laid out
       the moment the journey starts toward Projects, holding the project the visitor will land on, and crosses in over
       the Landing's fade (150-650 ms), so it is whole when the journey ends; the way back fades it out first. The old
       rows are the scene's words and links only and never render once it is here (html.mscn-ready, w05.css). */
    var trip = 0;
    function travelling() { return H.getAttribute('data-w05') === 'travel' && W05.range() === 'm'; }
    function sync() { var was = H.classList.contains('mscn-on');
      if (travelling()) { var t = ++trip;
        if (/^\/projects/.test(location.pathname)) { if (was) return; H.classList.add('mscn-on'); G = geo(); Object.keys(built).forEach(function (n) { lay(built[n]); });
          if (!cur) { var s1 = null; try { s1 = sessionStorage.getItem('mscn'); } catch (e) {} show(order.indexOf(s1) >= 0 ? s1 : order[0]); }
          if (!RM.matches && L.animate) L.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 150, duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); }
        else if (was) { if (!RM.matches && L.animate) { var a = L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); a.onfinish = function () { if (t === trip) H.classList.remove('mscn-on'); a.cancel(); }; } else H.classList.remove('mscn-on'); }
        return; }
      trip++; var on = active(); H.classList.toggle('mscn-on', on); if (!on) return;
      G = geo(); Object.keys(built).forEach(function (n) { lay(built[n]); });
      if (!cur) { var s0 = null; try { s0 = sessionStorage.getItem('mscn'); } catch (e) {} show(order.indexOf(s0) >= 0 ? s0 : order[0]); }
      if (!was && !RM.matches && L.animate) L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }); }
    pv.addEventListener('click', function () { step(-1); }); nx.addEventListener('click', function () { step(1); });
    cta.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !cta.__o) return; e.preventDefault(); cta.__o.click(); });
    document.addEventListener('keydown', function (e) { if (!active() || e.altKey || e.ctrlKey || e.metaKey) return; var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(t.tagName))) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
    /* the swipe: one finger, started on the scene or the words (a screen is an iframe, whose touches never reach here;
       the switch and the buttons are left to their taps), not on either 24px edge; it counts once it has gone 56px
       across and at least 1.6 times further across than down, so a vertical scroll or a tap never changes project */
    var tx = null; L.addEventListener('touchstart', function (e) { var t = e.touches[0];
      tx = e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 && !(e.target.closest && e.target.closest('button, a')) ? [t.clientX, t.clientY] : null; }, { passive: true });
    L.addEventListener('touchmove', function (e) { if (!tx) return; var t = e.touches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) e.preventDefault(); }, { passive: false });
    L.addEventListener('touchend', function (e) { if (!tx) return; var t = e.changedTouches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); });
    L.addEventListener('touchcancel', function () { tx = null; });
    new MutationObserver(sync).observe(H, { attributes: true, attributeFilter: ['data-w05'] });
    addEventListener('resize', function () { clearTimeout(sync.t); sync.t = setTimeout(sync, 80); });
    H.classList.add('mscn-ready');
    /* the destination is ready before the visitor asks: the project they will land on is decoded while the Landing idles */
    (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(function () { var s2 = null; try { s2 = sessionStorage.getItem('mscn'); } catch (e) {}
      var im = new Image(); im.src = 'assets/vf/pcv3/mfv-' + (order.indexOf(s2) >= 0 ? s2 : order[0]) + '.svg' + (VER ? '?v=' + VER : ''); if (im.decode) im.decode().catch(function () {}); });
    sync();
  }
  function pcv(host) {
    [].forEach.call(host.querySelectorAll('img'), function (im) { var f = (im.getAttribute('src') || '').split('?')[0].split('/').pop(); if (POSTER[f]) im.src = POSTER[f]; });
    Object.keys(PCV).forEach(function (n) {
      [].forEach.call(host.querySelectorAll('.art[data-n="' + n + '"]'), function (a) {
        if (a.classList.contains('pcv3-art')) return; /* already its PCV v3 scene (scene3) */
        var c = a.querySelector('.crop'), cs = c && c.querySelector('.cs'), im = cs && cs.querySelector('img'); if (!im || a.__pcv) return; a.__pcv = 1;
        var H = parseFloat(c.style.height) || c.offsetHeight, w0 = parseFloat(c.style.width) || c.offsetWidth, w1 = H * PCV[n].w / PCV[n].h, d = w1 - w0, px = function (v) { return v.toFixed(1) + 'px'; };
        im.src = PCV[n].src; im.width = Math.round(w1); im.height = Math.round(H); im.style.width = px(w1); im.style.height = px(H);
        c.style.width = px(w1); cs.style.left = '0px'; cs.style.top = '0px'; cs.style.width = px(w1); cs.style.height = px(H);
        var aw = parseFloat(a.style.width), al = parseFloat(a.style.left);
        if (!isNaN(aw)) a.style.width = px(aw + d); if (!isNaN(al)) a.style.left = px(al - d / 2);
        if (a.hasAttribute('data-w')) a.setAttribute('data-w', String(Math.round(+a.getAttribute('data-w') + d)));
        [].forEach.call(a.querySelectorAll(':scope > .glass, :scope > .gsh'), function (g) {
          ['--gw', '--lw', '--cw', '--kw'].forEach(function (v) { var x = parseFloat(g.style.getPropertyValue(v)); if (!isNaN(x)) g.style.setProperty(v, px(x + d)); }); });
      });
    });
  }

  /* ONE MOBILE HEADER (owner, 2026-12-01, mobile only; Figma 873:207617 section 07, card N). Phones and tablets see the
     Landing's mobile header on every page: the wordmark with the Odia name (a home link, W05.home) and the menu button,
     set by the same rules as the Landing (w05.css, PHONE HEADER). The Landing and Projects already carry it; About's phone
     board carries its own menu, which moves into it; a case study, whose boards have no phone menu, takes the menu
     button, sheet and menu module from About's phone board (one component, fetched with the page) and its own header
     bar leaves the phone layout. The menu says Home (was Start here); Home goes to the Landing from every page. Desktop
     headers are untouched. */
  function menuHome(host) {
    var p = document.getElementById('mnp'); if (!p) return;
    var home = p.querySelector('a.vf-home'), pj = [].filter.call(p.querySelectorAll('a.mni'), function (a) { return /^\s*projects\s*$/i.test(a.textContent); })[0];
    var proj = window.W05 && window.W05.isProjects && window.W05.isProjects();
    if (R.k === 'case' || R.k === 'about') { if (home) home.removeAttribute('aria-current'); if (R.k === 'case') { [].forEach.call(p.querySelectorAll('a.mni[aria-current]'), function (a) { a.removeAttribute('aria-current'); }); if (pj) pj.setAttribute('aria-current', 'page'); } } /* a case study sits inside Projects */
    else { if (home) { if (proj) home.removeAttribute('aria-current'); else home.setAttribute('aria-current', 'page'); } if (pj) { if (proj) pj.setAttribute('aria-current', 'page'); else pj.removeAttribute('aria-current'); } }
  }
  /* HOME, EVERYWHERE (owner, 2026-12-02: "Start here" still showed - the earlier rename was scoped to phones and tablets
     by the owner's mobile-only correction, so every desktop header, the desktop Landing pill and the About board kept it).
     Every link on every page and width that says Start here - board headers, menus, pills, footers - says Home and goes
     to / (W05.home: the journey home on the 05W Landing and Projects, a full load flagged as the site's own elsewhere). */
  function homeNav(host) {
    [].forEach.call(host.querySelectorAll('a'), function (a) {
      if (!/^\s*start here\s*$/i.test(a.textContent)) return;
      a.textContent = 'Home'; a.setAttribute('href', '/'); a.removeAttribute('data-board'); a.classList.add('vf-home');
    });
  }
  /* ONE DESKTOP HEADER (owner, 2026-12-02: one navigation across the portfolio). The approved header is the Projects
     header (handoff A, Desktop 03 Orbit; w05.js ORBIT HEADER): the wordmark with the Odia name at the left (a home link),
     Home / Projects / Illustration / Music / About centred, the theme control and Book a call at the right. About and
     the case studies, whose boards each drew their own header, take this one from 1024px; their own bars step aside.
     Projects is current on a case study (it sits inside Projects), About on About. The Landing keeps its hero header. */
  var ILL = '/illustration/'; /* ILLUSTRATION ON THE SITE, below */
  var NAV = [['Home', '/'], ['Projects', '/projects'], ['Illustration', ILL], ['Music', 'https://soundcloud.com/rocky-sahoo', 1], ['About', '#/about']];
  /* ILLUSTRATION ON THE SITE (owner, 2026-12-20: "create the Illustration page"). The menu's Illustration went out to
     the owner's Framer site in a new tab; it is now the site's own page, /illustration/ (illustration/index.html). The
     boards still carry the Framer address in their headers, phone menus and About's Off the clock links, so every link
     to it is pointed at the page once a board mounts, and again a little later for the headers w05.js builds after it
     (as RESUME FIRST does). Same tab, no external mark. ILL is declared above NAV, which reads it. */
  function illus() {
    function run() { [].forEach.call(document.querySelectorAll('a[href^="https://rockysahooart.framer.website"]'), function (a) {
      a.setAttribute('href', ILL); a.removeAttribute('target'); a.removeAttribute('rel');
      [].forEach.call(a.querySelectorAll('[data-external]'), function (x) { x.removeAttribute('data-external'); });
      a.removeAttribute('data-external');
      var l = a.getAttribute('aria-label'); if (l) a.setAttribute('aria-label', l.replace(/,?\s*\(?opens in a new tab\)?/i, ''));
    }); }
    run(); setTimeout(run, 60); setTimeout(run, 600); setTimeout(run, 2000);
  }
  function deskHead(host) {
    if (MOB || (R.k !== 'case' && R.k !== 'about')) return;
    var root = host.querySelector('.root') || host, old = R.k === 'about' ? root.querySelector('header') : root.querySelector('header.nav');
    var h = document.createElement('header'); h.className = 'vf-dh';
    h.innerHTML = '<p class="sigw"><span class="sgn">Sarthak Sahoo</span><span class="or sig" lang="or">\u0b38\u0b3e\u0b30\u0b4d\u0b25\u0b15 \u0b38\u0b3e\u0b39\u0b41</span></p><nav aria-label="Primary"></nav><div class="vf-dhr"><a class="w05-book" href="https://calendly.com/rockysahooart/30min" target="_blank" rel="noopener">Book a call</a></div>';
    var nv = h.querySelector('nav');
    NAV.forEach(function (d) { var a = document.createElement('a'); a.textContent = d[0]; a.href = d[1]; if (d[2]) { a.target = '_blank'; a.rel = 'noopener'; }
      if (d[0] === 'Home') a.className = 'vf-home';
      if ((R.k === 'about' && d[0] === 'About') || (R.k === 'case' && d[0] === 'Projects')) a.setAttribute('aria-current', 'page');
      nv.appendChild(a); });
    root.insertBefore(h, root.firstChild); if (old) old.classList.add('vf-mh-off');
    document.documentElement.classList.add('vf-dhx');
    /* the theme and motion controls (app.js control) land in the first Primary nav - this one - and move to the right */
    setTimeout(function () { var r = h.querySelector('.vf-dhr'), bk = r.querySelector('.w05-book'); [].forEach.call(nv.querySelectorAll('.vf-ctl'), function (b) { r.insertBefore(b, bk); }); }, 0);
  }
  /* RESUME FIRST (owner, 2026-12-15: "add a Resume link to the current PDF and make Book a call secondary"). Every
     header's right-hand group (the Projects and Landing header from w05.js, the case-study and About header above) and
     the phone menu get Resume, the owner's current PDF, as the one solid pill; Book a call steps down to a quiet text
     link beside it, shown wherever the group is. Runs again a little later because w05.js builds its group after the
     board mounts; it never adds a second link. */
  /* A PRESENTATION ON A PHONE (owner, 2026-12-15: "all information should fade into clarity while scrolling on mobile,
     everything in sections so that when the user is scrolling it feels like a presentation and not a long report").
     Below 768px every block of a case study (a heading, a paragraph, a card, a visual) starts faint and a little low
     and comes into focus as it scrolls into view, once; each section shows its number and name above its headline, like
     a slide. Only opacity and a 16px rise: nothing is hidden from screen readers, a block that takes keyboard focus is
     shown at once, scripts off shows everything, and reduced motion gets no fade at all. Wider screens are untouched.
     No scroll snapping (reversed on TexCivic, 2026-12-11: "scroll is too sensitive"). */
  function present(host) {
    if (R.k !== 'case' || innerWidth >= 768 || !('IntersectionObserver' in window)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!document.getElementById('vf-rv-css')) { var st = document.createElement('style'); st.id = 'vf-rv-css';
      st.textContent = '@media (max-width:767px){.vf-rv{transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .7s cubic-bezier(.2,.7,.2,1)!important}.vf-rv:not(.is-in){opacity:.08!important;transform:translateY(16px)!important}' +
        '.vf-dk--flat .vf-dk__k{position:static;width:auto;height:auto;overflow:visible;clip:auto;display:flex;gap:10px;align-items:baseline;margin:0 0 12px;font:500 12px/1.3 Geist,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#A9A49C;opacity:1}.vf-dk--flat .vf-dk__k b{color:#F7C9A0;font-weight:500}}';
      document.head.appendChild(st); }
    /* the write-up, now the case study, outside the deck (THE WRITE-UP IS THE CASE STUDY); was the deck first. Its
       slide labels and titles come in as blocks of their own */
    var mn = host.querySelector('main'), root = mn && mn.classList.contains('vf-dk-off') ? mn : (host.querySelector('.vf-dk') || mn || host);
    var S = 'h1,h2,h3,h4,p,figure,table,blockquote,details,.vf-sum__c,.vf-dk__dec li,.vf-dk__v,.bim__item,.ar-meta__row,ul:not(.vf-dk__dec ul),ol,.vf-dk__k,.vf-sl-k,.vf-sl-t,.vf-sl-sub';
    var all = [].slice.call(root.querySelectorAll(S)).filter(function (e) {
      if (e.closest('.vf-dk__prog, .vf-dk__mob, header.hd, header.nav, header.vf-dh, nav, dialog, .vf-dk-return') || (root === mn && e.closest('.vf-dk'))) return false;
      for (var a = e.parentElement; a && a !== root; a = a.parentElement) if (a.matches(S)) return false; /* the outermost block moves, not its parts */
      return e.getBoundingClientRect().height > 0;
    });
    /* a block inside something that clips (a phone prototype, a card, a table that scrolls) is never seen by the
       observer, so it stayed faint inside its demo: the clipping container comes in whole instead, its insides with it */
    all = all.map(function (e) { var o = null; for (var a = e.parentElement; a && a !== root; a = a.parentElement) { var oy = getComputedStyle(a).overflowY; if (oy !== 'visible' && oy !== 'clip') o = a; } return o || e; });
    all = all.filter(function (e, i) { return all.indexOf(e) === i && !all.some(function (o) { return o !== e && o.contains(e); }); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    all.forEach(function (e) { e.classList.add('vf-rv'); io.observe(e); });
    root.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.vf-rv'); if (b) b.classList.add('is-in'); });
  }
  var CV = '/Sarthak-Sahoo-Product-Designer.pdf?v=f4b26207'; /* the owner's current resume (replaced 2026-12-17); ?v= so a browser fetches the new file, change it with the file */
  function resume(host) {
    if (!document.getElementById('vf-cv-css')) { var st = document.createElement('style'); st.id = 'vf-cv-css';
      st.textContent = '#vf .vf-cv{display:inline-flex;align-items:center;height:38px;padding:0 18px;border-radius:999px;background:#F2EDE7;color:#0A0A0B!important;text-decoration:none;font:500 14px/1 Geist,system-ui,sans-serif;white-space:nowrap}' +
        '#vf .vf-cv:hover{background:#FFFFFF}#vf .vf-cv:focus-visible{outline:2px solid #F7C9A0;outline-offset:3px}' +
        '#vf .vf-2nd.vf-2nd{display:inline-flex!important;border-color:transparent!important;background:none!important;padding:0 4px!important;color:#D9D5CF!important;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}' +
        '#vf .vf-2nd.vf-2nd:hover{color:#F2EDE7!important}' +
        'html[data-w05] #vf .root .w05-hr .vf-cv{height:calc(38px / var(--vfz, 1));padding:0 calc(18px / var(--vfz, 1));font-size:calc(14px / var(--vfz, 1))}' +
        'html[data-w05] #vf .root .w05-hr .vf-2nd{padding:0 calc(4px / var(--vfz, 1))!important;font-size:calc(14px / var(--vfz, 1))!important}' +
        /* w05.css sizes the desktop header on --F with !important; these follow it, one step more specific */
        'html[data-w05][data-w05-d] #vf .root .w05-hr .vf-cv{height:calc(38 * var(--F));padding:0 calc(18 * var(--F));font-size:calc(14 * var(--F))}' +
        'html[data-w05] #vf .root .w05-hr .w05-book.vf-2nd{border-color:transparent!important;background:none!important;color:#D9D5CF!important;text-decoration:underline!important;text-underline-offset:4px;padding:0 4px!important}' +
        'html[data-w05][data-w05-d] #vf .root .w05-hr .w05-book.vf-2nd{padding:0 calc(4 * var(--F))!important;font-weight:400!important}' +
        '#vf header.vf-dh .vf-dhr .w05-book.vf-2nd{border-color:transparent!important;text-decoration:underline!important;text-underline-offset:4px}';
      document.head.appendChild(st); }
    function mk(cls) { var a = document.createElement('a'); a.className = cls; a.href = CV; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Resume'; a.setAttribute('aria-label', 'Resume (PDF, opens in a new tab)'); return a; }
    function run() {
      [].forEach.call(host.querySelectorAll('.w05-hr, .vf-dhr'), function (g) { if (g.querySelector('.vf-cv')) return;
        var bk = g.querySelector('.w05-book'); if (bk) { bk.classList.add('vf-2nd'); g.insertBefore(mk('vf-cv'), bk.nextSibling); } else g.appendChild(mk('vf-cv')); });
      [].forEach.call(document.querySelectorAll('ul.mnl'), function (ul) { if (ul.querySelector('a[href="' + CV + '"]')) return;
        var li = document.createElement('li'); li.appendChild(mk('mni')); ul.appendChild(li); });
    }
    run(); setTimeout(run, 60); setTimeout(run, 600);
    /* LABEL IN NAME (2026-12-15, WCAG 2.2 AA 2.5.3, axe): a link or button whose aria-label leaves out its own short
       visible text ("01" labelled "Carry", the wordmark with the Odia name labelled "Sarthak Sahoo, home") gets that text
       put first, so speech users can say what they see: "01, Carry". Long or empty text is left alone. */
    function nm() { [].forEach.call(document.querySelectorAll('a[aria-label], button[aria-label]'), function (e) {
      var v = (e.textContent || '').replace(/\s+/g, ' ').trim(), l = e.getAttribute('aria-label') || '';
      if (!v || v.length > 40 || l.toLowerCase().indexOf(v.toLowerCase()) >= 0) return;
      e.setAttribute('aria-label', v + ', ' + l.replace(/^Sarthak Sahoo, /, '')); }); }
    nm(); setTimeout(nm, 60); setTimeout(nm, 600); setTimeout(nm, 2000);
    if (!document.__vfNm) { document.__vfNm = 1; document.addEventListener('click', function () { setTimeout(nm, 80); }, true); } /* controls rebuilt after a choice */
  }
  function mobileHead(host, src) {
    if (!MOB || (R.k !== 'case' && R.k !== 'about')) return;
    var root = host.querySelector('.root') || host, old = R.k === 'about' ? root.querySelector('header') : root.querySelector('header.nav');
    var b = document.getElementById('mnb'), p = document.getElementById('mnp');
    if (!b && src && src.getElementById('mnb')) {
      b = document.importNode(src.getElementById('mnb'), true); p = document.importNode(src.getElementById('mnp'), true);
      var css = [].map.call(src.querySelectorAll('style'), function (e) { return e.textContent; }).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''), keep = [];
      (css.match(/[^{}]+\{[^{}]*\}/g) || []).forEach(function (r) { if (/(^|[^\w-])(\.|#)mn[a-z]|mn-lock/.test(r.split('{')[0])) keep.push(r.trim()); });
      var st = document.createElement('style'); st.id = 'vf-mn'; st.textContent = keep.join('\n') + '\n#mnb,#mnp{--mnt:24px;--mni:10px;--gx:24px}'; document.head.appendChild(st);
      var mod = [].filter.call(src.querySelectorAll('script'), function (e) { return /MOBILE MENU/.test(e.textContent); })[0];
      if (mod && !window.__mnInit) { var sc = document.createElement('script'); sc.textContent = mod.textContent; document.body.appendChild(sc); }
    }
    if (!b || !p) return;
    var h = document.createElement('header'); h.className = 'top vf-mh';
    h.innerHTML = '<div class="tr"><p class="sigw"><span class="sgn">Sarthak Sahoo</span><span class="or sig" lang="or">\u0b38\u0b3e\u0b30\u0b4d\u0b25\u0b15 \u0b38\u0b3e\u0b39\u0b41</span></p></div>';
    root.insertBefore(h, root.firstChild); root.insertBefore(b, h.nextSibling); if (p.parentNode !== root) root.insertBefore(p, b.nextSibling);
    if (old) old.classList.add('vf-mh-off');
    document.documentElement.classList.add('vf-mh');
  }
  /* BACK (owner, 2026-12-01 on phones; every width since 2026-12-02): a case study's back link reads "Back" and returns to
     the page this visit came from, where the visitor left it (its scroll, and the open project on Projects); a case study
     opened directly - no earlier page in this tab - goes to Projects. Desktop keeps "All projects". The tab's own trail
     of pages (sessionStorage) is only used to know whether there is an earlier page; the browser's history does the
     going back, so the page reloads as the site's own (no Loading). */
  var HERE = location.pathname + location.hash, BACK = false;
  function trail() { var t = []; try { t = JSON.parse(sessionStorage.getItem('vf-trail') || '[]'); } catch (e) {} return Array.isArray(t) ? t : []; }
  function trailIn() {
    try { BACK = sessionStorage.getItem('vf-back') === '1'; sessionStorage.removeItem('vf-back');
      /* the browser's own Back / Forward counts too (TexCivic's case study is a page of its own, not a hash route) */
      if (!BACK && performance.getEntriesByType) { var nv = performance.getEntriesByType('navigation')[0]; BACK = !!nv && nv.type === 'back_forward'; }
      window.__vfBack = BACK;
      var t = trail(); if (t[t.length - 1] !== HERE) t.push(HERE); sessionStorage.setItem('vf-trail', JSON.stringify(t.slice(-30))); } catch (e) {}
    /* a hash route changes the address before the page unloads: keep the scroll under the page that is being left */
    var lastY = 0; window.addEventListener('scroll', function () { lastY = window.scrollY; }, { passive: true }); /* the router may reset the scroll before hashchange */
    window.addEventListener('hashchange', function (e) { try { var u = new URL(e.oldURL), o = JSON.parse(sessionStorage.getItem('vf-sy') || '{}'); o[u.pathname + u.hash] = Math.round(lastY);
      sessionStorage.setItem('vf-sy', JSON.stringify(o)); } catch (x) {} });
    window.addEventListener('pagehide', function () { try { var o = JSON.parse(sessionStorage.getItem('vf-sy') || '{}'); if (location.pathname + location.hash === HERE) o[HERE] = Math.round(window.scrollY);
      var g = document.querySelector('#vf-gallery .vf-ch.vf-open'); o['acc:' + location.pathname] = g ? g.getAttribute('data-n') : '';
      sessionStorage.setItem('vf-sy', JSON.stringify(o)); } catch (e) {} });
  }
  function backY() { try { var o = JSON.parse(sessionStorage.getItem('vf-sy') || '{}'); return o; } catch (e) { return {}; } }
  function backCtl(host) {
    if (R.k !== 'case') return;
    [].forEach.call(host.querySelectorAll('a.back'), function (a) {
      if (a.__vfb) return; a.__vfb = 1;
      a.textContent = '\u2190 Back'; a.removeAttribute('aria-label'); /* every width (owner, 2026-12-02; was phones only, desktop read "All projects") */
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        var t = trail(); e.preventDefault(); e.stopImmediatePropagation();
        try { sessionStorage.setItem('vf-internal', '1'); } catch (x) {}
        if (t.length > 1 && t[t.length - 1] === HERE && window.history.length > 1) {
          try { t.pop(); sessionStorage.setItem('vf-trail', JSON.stringify(t)); sessionStorage.setItem('vf-back', '1'); } catch (x) {}
          window.history.back();
        } else location.href = '/projects';
      }, true);
    });
  }
  function caseTitle(host) {
    if (R.k !== 'case') return;
    var slug = (/^#\/([\w-]+)/.exec(location.hash) || [])[1], t = null;
    for (var n in MTITLE) if (MTITLE[n][0] === slug) t = MTITLE[n][1];
    var h = host.querySelector('h1'); if (!t || !h || h.querySelector('.vf-tm')) return;
    var d = document.createElement('span'); d.className = 'vf-td'; while (h.firstChild) d.appendChild(h.firstChild);
    var m = document.createElement('span'); m.className = 'vf-tm'; m.textContent = t;
    h.appendChild(d); h.appendChild(m); /* one is display: none at each width, so the heading is read once */
  }
  /* LISTENING NOW (owner, 2026-12-17; brief-listening-card.md). A read-only card on the Landing: what I am playing on
     Spotify, or the last track I played. It plays nothing. Its place (owner, 2026-12-17: "completely legible, at a
     generous but conservative size ... in the middle of the bottom logo marquee and the view projects cta, and on desktop
     ... below the view projects cta"; it was first under About's Off the clock links): the hero's slot, .w05-now, placed
     by w05.js layoutHero; this fills it. Its data comes from one Cloudflare Worker
     (worker/listening/, the owner's own deploy), the one runtime request the site makes off its own domain, with the
     cover from Spotify's image host (i.scdn.co): the owner's exception to "no external runtime requests", 2026-12-17.
     - Spotify's display rules: the cover is shown as it is (no crop, tint or filter; the corners only), and the Spotify
       icon links to the track on Spotify.
     - Every Spotify value is set with textContent or validated into an attribute, never as HTML. The cover must be on
       i.scdn.co and the link on open.spotify.com, or nothing is shown.
     - Fetched once on the Landing, then every 60s only while the tab is visible and the Landing is showing.
     - If the Worker is not set, fails, or has nothing to show, the card stays hidden; nothing else on the page moves.
     - Reduced motion: the live dot holds still.
     NOW_SRC is the Worker's workers.dev address, filled in by the owner once it is deployed (SETUP.md); empty, the card
     never asks. On localhost only, ?now=<url> points it at a test response. */
  var NOW_SRC = 'https://rocky-listening.rockysahoo.workers.dev/';
  /* LIGHT WORK (2026-12-19): About · Welcome home (assets/vf/lw.js) places the same card, bottom left of the room */
  window.PFNOW = function (slot) { nowCard(slot); };
  function nowCard(slot) {
    var src = NOW_SRC, q = /[?&]now=([^&#]+)/.exec(location.search);
    if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) src = decodeURIComponent(q[1]);
    if (!src || !slot || !window.fetch) return;
    if (!document.getElementById('vf-now-css')) {
      var st = document.createElement('style'); st.id = 'vf-now-css';
      /* a dark plate over the city, the CTA's width class: the cover 72 (64 on phones), the song 17, the rest 14, all in
         the site's light greys on near-black, so every line holds at least 7:1 */
      st.textContent = '.vf-now{display:grid;grid-template-columns:72px minmax(0,1fr) 44px;align-items:center;gap:0 16px;box-sizing:border-box;' +
        'width:100%;padding:12px 8px 12px 12px;background:rgba(14,14,16,.94);box-shadow:inset 0 0 0 1px rgba(242,240,236,.12),0 18px 40px -22px rgba(0,0,0,.8);' +
        'position:relative;border-radius:14px;color:#F2F0EC;font-family:Geist,system-ui,sans-serif;text-align:left;transition:background-color .15s}' +
        /* the whole card opens the song (owner, 2026-12-17): the Spotify link's hit area is stretched over the card; one link, one tab stop */
        '.vf-now__sp::after{content:"";position:absolute;inset:0;border-radius:14px}.vf-now:hover{background:rgba(30,30,33,.96)}' +
        '.vf-now:has(.vf-now__sp:focus-visible){outline:2px solid #F7C9A0;outline-offset:2px}' +
        '.vf-now[hidden]{display:none!important}' +
        '.vf-now__cv{display:block;width:72px;height:72px;border-radius:6px}' +
        '.vf-now__tx{min-width:0;line-height:1.4}' +
        '.vf-now__tx p{margin:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
        '.vf-now__st{display:flex;align-items:center;gap:8px;font-size:14px;color:#C9C6C0}' +
        '.vf-now__st > span:last-child{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' + /* a label too long for a phone ends in an ellipsis (owner, 2026-12-17) */
        '.vf-now__dt{flex:none;width:8px;height:8px;border-radius:50%;background:#F2F0EC;animation:vf-now-p 2.4s ease-in-out infinite}' +
        '.vf-now__st:not(.on) .vf-now__dt{display:none}' +
        '.vf-now__sg{margin-top:3px!important;font-size:17px;font-weight:500;color:#F2F0EC}' +
        '.vf-now__al{margin-top:1px!important;font-size:14px;color:#C9C6C0}' +
        '.vf-now__sp{display:flex;align-items:center;justify-content:center;width:44px;height:44px;color:#FFFFFF;opacity:.9;border-radius:22px}' +
        '.vf-now:hover .vf-now__sp{opacity:1}.vf-now__sp:focus-visible{outline:none}.vf-now__sp svg{display:block;width:24px;height:24px}' +
        '@media (max-width:599px){.vf-now{grid-template-columns:64px minmax(0,1fr) 44px;gap:0 14px;padding:10px 6px 10px 10px}.vf-now__cv{width:64px;height:64px}.vf-now__sg{font-size:16px}}' +
        '@keyframes vf-now-p{0%,100%{opacity:1}50%{opacity:.25}}' +
        '@media (prefers-reduced-motion: reduce){.vf-now__dt{animation:none}}';
      document.head.appendChild(st);
    }
    var card = document.createElement('div'); card.className = 'vf-now'; card.hidden = true;
    var img = document.createElement('img'); img.className = 'vf-now__cv'; img.width = 72; img.height = 72;
    img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
    var tx = document.createElement('div'); tx.className = 'vf-now__tx';
    var stl = document.createElement('p'); stl.className = 'vf-now__st';
    var dot = document.createElement('span'); dot.className = 'vf-now__dt'; dot.setAttribute('aria-hidden', 'true');
    var stt = document.createElement('span'); stl.appendChild(dot); stl.appendChild(stt);
    var sg = document.createElement('p'); sg.className = 'vf-now__sg';
    var al = document.createElement('p'); al.className = 'vf-now__al';
    tx.appendChild(stl); tx.appendChild(sg); tx.appendChild(al);
    var sp = document.createElement('a'); sp.className = 'vf-now__sp'; sp.target = '_blank'; sp.rel = 'noopener';
    /* Spotify's icon, unaltered, in white (one of the colours its guidelines allow) */
    sp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>';
    card.appendChild(img); card.appendChild(tx); card.appendChild(sp);
    slot.appendChild(card);

    var last = null, timer = 0, at = 0, seq = 0;
    function ago(t) {
      var s = Math.max(0, (Date.now() - t) / 1000);
      if (s < 60) return 'just now';
      if (s < 3600) return Math.floor(s / 60) + ' min ago';
      if (s < 86400) return Math.floor(s / 3600) + ' h ago';
      return Math.floor(s / 86400) + ' d ago';
    }
    function vis(on) { card.hidden = !on; slot.classList.toggle('on', on); }
    function hide() { vis(false); last = null; }
    function show(d) {
      var t = d.played_at ? Date.parse(d.played_at) : NaN;
      stl.className = 'vf-now__st' + (d.playing ? ' on' : '');
      stt.textContent = d.playing ? 'I am currently listening to:' : 'I last listened to · ' + ago(t); /* owner, 2026-12-17 */
      sg.textContent = d.song;
      var by = typeof d.artist === 'string' ? d.artist : ''; /* the artist leads the second line (owner, 2026-12-17) */
      al.textContent = (by ? by + ' · ' : '') + d.album + (d.year ? ' · ' + d.year : '');
      img.alt = 'Cover of ' + d.album;
      sp.href = d.url; sp.setAttribute('aria-label', d.song + (by ? ' by ' + by : '') + ' on Spotify (opens in a new tab)');
      if (last && last.cover === d.cover) { vis(true); last = d; return; }
      last = d; var n = ++seq;
      img.onload = function () { if (n === seq) vis(true); };
      img.onerror = function () { if (n === seq) hide(); };
      img.src = d.cover;
    }
    function ok(d) {
      return d && typeof d.song === 'string' && d.song && typeof d.album === 'string' &&
        typeof d.cover === 'string' && /^https:\/\/i\.scdn\.co\/image\/[A-Za-z0-9]+$/.test(d.cover) &&
        typeof d.url === 'string' && /^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]+$/.test(d.url) &&
        (d.playing === true || (typeof d.played_at === 'string' && !isNaN(Date.parse(d.played_at))));
    }
    function get() {
      at = Date.now();
      var c = window.AbortController ? new AbortController() : null, k = c ? setTimeout(function () { c.abort(); }, 8000) : 0;
      fetch(src, { credentials: 'omit', signal: c ? c.signal : undefined }).then(function (r) {
        if (!r.ok || r.status === 204) throw 0; return r.json();
      }).then(function (d) {
        clearTimeout(k);
        if (d && typeof d.year === 'string') d.year = d.year.slice(0, 4); else if (d) d.year = '';
        if (ok(d)) show(d); else hide();
      }).catch(function () { clearTimeout(k); hide(); });
    }
    function plan() {
      clearTimeout(timer); timer = 0;
      if (document.visibilityState === 'hidden') return;
      if ((document.documentElement.getAttribute('data-w05') || 'landing') !== 'landing') { timer = setTimeout(plan, 5000); return; } /* the Projects view: wait, ask nothing */
      var wait = Math.max(0, 60000 - (Date.now() - at));
      timer = setTimeout(function () { get(); plan(); }, wait);
    }
    document.addEventListener('visibilitychange', plan);
    get(); plan();
  }
  function title(host) {
    if (R.k === 'landing' && /^\/slop/.test(location.pathname)) return; /* /slop/ keeps its own title */
    var h = host.querySelector('h1:not(.vf-dk__h)'); if (h && h.querySelector('.vf-td')) h = h.querySelector('.vf-td');
    if (R.k === 'about') document.title = 'About · ' + TITLE;
    else if (R.k === 'projects') document.title = 'Projects · ' + TITLE;
    else if (R.k === 'case' && h) document.title = h.textContent.replace(/\s+/g, ' ').trim() + ' · ' + TITLE;
    else if (window.W05 && window.W05.on && window.W05.isProjects()) document.title = 'Projects · ' + TITLE; /* /projects (W05 setMode keeps it as the journey moves) */
    else document.title = TITLE;
  }

  function landingAnchor() {
    var h = location.hash;
    if (!h || h.charAt(1) === '/') return;
    var id = h.slice(1), t = id === 'top' ? document.body : (document.getElementById(id) || (id === 'projects' && document.querySelector('.vix, #vfmgrp')));
    /* #projects: the board's Projects destination - the project index (desktop / ultrawide) or the project carousel the
       mobile "View Projects" button already targets (#vfmgrp); case pages' "All projects" lands here too */
    if (t && t !== document.body) t.scrollIntoView();
  }

  /* THE LOADING IS OFF FOR NOW (owner, 2026-12-15: "remove the loading animation for now"). Nothing of it is deleted:
     set LOADER to true and the first visit of a tab shows it again, 30% shorter, with the opening after it. While it is
     off, that first visit goes straight to the Landing's opening over the city. */
  var LOADER = false;
  function start() {
    /* the pre-05W Projects page (#/projects) is retired wherever 05W runs: an old link or bookmark lands on /projects */
    if (R.k === 'projects' && window.W05 && window.W05.active(theme, 'landing')) { location.replace('/projects'); return; }
    var main = document.getElementById('vf');
    var first = false;
    trailIn();
    first = entry();
    /* the Loading frame goes up before any page content is built, on the page's own ground, so no Landing / case
       content is ever visible before it */
    if (first && LOADER) { document.getElementById('vf').classList.add('vf-stage'); loading(board('loading', RG)); }
    else if (first) window.VF_OPEN = 1; /* no Loading: the Landing's opening (w05.js opening()) plays at once instead */
    window.VF_BOARD = board(R.k, RG); /* which board is mounted (VFINAL2 boards carry no t-dark / t-light class; read by tools/vfcheck.py) */
    var jobs = [load(window.VF_BOARD)];
    if (R.k === 'case' && MOB) jobs.push(load(board('about', 'm')).catch(function () { return null; })); /* the phone menu (ONE MOBILE HEADER) */
    
    Promise.all(jobs).then(function (docs) {
      if (R.k === 'landing') { ninth(docs[0]); scene3(docs[0]); }
      cur = VFDC.mount(docs[0], main);
      pcv(cur.el); twin(cur.el); if (R.k === 'landing') scenes(cur.el); mobileHead(cur.el, docs[1]); deskHead(cur.el); homeNav(cur.el); caseTitle(cur.el);
      var w05 = w05on(); if (w05) window.W05.mount(cur, { RG: RG, projects: window.W05.isProjects(), ver: VER });
      if (R.k === 'case' && window.W05) window.W05.caseNav(cur);
      backCtl(cur.el); if (RG === 'm' || MOB) menuHome(cur.el);
      if ((R.k === 'case' || R.k === 'about') && window.W05 && window.W05.projectsNav && window.W05.active(theme, 'landing')) window.W05.projectsNav(cur);
      if (window.W05 && window.W05.home) window.W05.home(cur); /* the header name leads home from every page */
      vf2Fit(cur.el); gallery(cur); mscenes(cur.el); (function (h) { /* the world is measured once the Landing has settled (fonts, entrance) */
        var go = function () { setTimeout(function () { if (h.isConnected && !w05) isoWorld(h); }, 1400); }; /* 05W draws its own city */
        try { document.fonts.ready.then(go); } catch (e) { go(); } })(cur.el); disable(cur.el); if (R.k !== 'about' && R.k !== 'projects') motion(cur.el); toggle(cur.el); resume(cur.el); illus(); (function (h) { setTimeout(function () { present(h); }, 300); })(cur.el); slotRing(cur.el); wheelCentre(cur.el); phoneGutter(cur.el); accCentre(cur.el); openCards(cur.el); if (R.k === 'case') { journey(cur.el); evidence(cur.el); expand(cur.el); a11yCase(cur.el); chips(cur.el); faq(cur.el); trim(cur.el); slides(cur.el); stages(cur.el); deck(cur.el); cuModes(cur.el); opener(cur.el); fitwide(cur.el); fitSlides(cur.el); headings(cur.el); pnavClear(cur.el); } title(cur.el); if (w05 && R.k === 'landing' && window.W05.nowSlot) nowCard(window.W05.nowSlot());
      /* SCROLL ON ENTRY: history.scrollRestoration is manual (head script), so every entry starts at 0 - fresh visit,
         refresh, Back, the brand or nav link. Only a theme switch (vf-y, same page) or an explicit in-page anchor
         (#projects, #top) places it elsewhere. */
      window.scrollTo(0, 0);
      try { var y = sessionStorage.getItem('vf-y'); if (y != null) { sessionStorage.removeItem('vf-y'); window.scrollTo(0, +y); } else landingAnchor(); } catch (e) { landingAnchor(); }
      if (BACK) { var by = backY()[HERE]; if (by) setTimeout(function () { window.scrollTo(0, by); }, 80); } /* Back: where the visitor left this page */
      /* /projects without 05W (light theme): the Landing's own project index, as #projects */
      if (!w05 && R.k === 'landing' && window.W05 && window.W05.isProjects()) { var pj = document.querySelector('.vix, #vfmgrp, .lc .idx'); if (pj) pj.scrollIntoView(); }
      document.documentElement.setAttribute('data-vf', 'ready');
    }).catch(function (e) { setTimeout(function () { throw e; }); });
  }

  /* LOADING (first visit per tab): over the Landing, runs once (no canvas loop), hands off on data-done with the
     interim 300ms cross-fade (04 HAND-OFF; the seamless move awaits the owner, G8). The Landing beneath is inert
     until then. 'pf:ready' fires once the page has loaded, so the bar reports real progress. */
  /* LIVE PROTOTYPES WAIT FOR THE LOADING (owner, 2026-11-24, performance). The Landing's live slots build their originals
     from the previous site's page (vf/site.html, 2.5MB, one fetch shared by every slot) as soon as it mounts - under the
     Loading, where it competed with the morph: on a phone (CPU x4) frames over 50ms fell from ~20 to 3, p95 frame time
     from 67-83ms to 33ms, nodes from 25.5k to 7.9k when it waited. So while the Loading is up that one request is held,
     and released once the Landing's entrance has run; the slots show their posters meanwhile, then go live as before. */
  var siteGate = null;
  /* SPEED (owner, 2026-12-17: "speed it up"): vf/site.html (0.9 MB sent, 2.6 MB) is held while the city pages (Landing,
     Projects: html[data-w05]) are up. There the board's live previews it feeds sit under a hidden main
     (visibility: hidden) and are never seen, yet the board's loader still built one at 1280 and up. It is released the
     moment a case study opens (data-w05 gone, where the previews are seen) or the Scenes view is chosen; once released
     it stays released. Nothing visible changes: the hidden previews simply stop downloading the old page. */
  (function () {
    if (!window.fetch || !window.MutationObserver) return;
    var H = document.documentElement, f0 = window.fetch, open = false, waiting = [];
    /* lw-live: the Landing's project panel shows a live prototype (Light work, 2026-12-19) */
    function city() { return H.hasAttribute('data-w05') && H.getAttribute('data-w05-view') !== 'scenes' && !H.classList.contains('lw-live'); }
    function release() { if (open) return; open = true; mo.disconnect(); waiting.splice(0).forEach(function (go) { go(); }); }
    var mo = new MutationObserver(function () { if (!city()) release(); });
    mo.observe(H, { attributes: true, attributeFilter: ['data-w05', 'data-w05-view', 'class'] });
    window.fetch = function (u) { var a = arguments, self = this;
      if (!open && /(^|\/)vf\/site\.html(\?|$)/.test(String(u && u.url || u)) && city())
        return new Promise(function (res, rej) { waiting.push(function () { f0.apply(self, a).then(res, rej); }); });
      return f0.apply(this, a); };
  })();
  /* PHONES KEEP THE CRAIGSLIST CAPTURE (stability pass 2026-12-01) - RETIRED (owner, 2026-12-01: every PCV authentic and
     working on every device). Below 600px the previous site's page (vf/site.html, 2.6 MB) was never fetched, so the
     phone gallery's live prototypes showed captures. The phone Projects list is now an accordion: a live slot is built
     only when its row is opened (the board's own lazy loader binds a slot only when it comes into view, a closed row is
     display: none) and paused whenever it is hidden, so at most one runs and nothing is fetched until a visitor opens
     a live project. */
  function holdSite() {
    if (siteGate || !window.fetch) return;
    var f0 = window.fetch, open = false, waiting = [];
    siteGate = function () { if (open) return; open = true; window.fetch = f0; waiting.splice(0).forEach(function (go) { go(); }); };
    window.fetch = function (u) { var a = arguments, self = this;
      if (!open && /(^|\/)vf\/site\.html(\?|$)/.test(String(u && u.url || u))) return new Promise(function (res, rej) { waiting.push(function () { f0.apply(self, a).then(res, rej); }); });
      return f0.apply(this, a); };
    setTimeout(function () { if (siteGate) siteGate(); }, 15000); /* never held past this, whatever happens */
  }
  function loading(name) {
    holdSite();
    var ov = document.createElement('iframe');
    ov.id = 'vf-loading'; ov.title = 'Loading'; ov.src = 'vf/frame.html?b=' + name;
    ov.style.background = theme === 'dark' ? '#0A0A0B' : '#EEECE7';
    document.body.appendChild(ov);
    var main = document.getElementById('vf');
    main.setAttribute('inert', ''); main.setAttribute('aria-hidden', 'true');
    var done = false, L = null, skipAsk = false, skipping = false;
    /* skip from the very first frame: Escape / Enter / Space here (before the frame has focus or has mounted), or a
       click on the frame before its board is ready; the board's own skip (done('skip')) settles and hands off */
    function skipNow() { skipping = true; try { if (L && L.comp && L.comp.done) L.comp.done('skip'); else skipAsk = true; } catch (e) { hand(); } }
    function onKey(e) { if (!done && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skipNow(); } }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', skipNow);
    /* HALF THE WAIT (owner, 2026-12-15, for recruiters who give the site under 30 seconds: "shorten the duration by 50%").
       The Loading's whole sequence runs on two clocks: the board's CSS animations and transitions (the build, the bar,
       the fades, the morph's transforms) and vf/frame.html's morph schedule (setTimeout, to 5900ms, after which the board
       may hand off). Both run LD_RATE times faster: every animation's playbackRate is raised each frame (so ones started
       later, and the board's own settle(), never fall back), and the frame's setTimeout is wrapped as soon as the frame
       document exists, before the morph schedules anything. Same frames, same order; vf/frame.html and the boards are
       unchanged. Measured fresh, first visit, navigation to frame gone: 6.4-6.6 s before, 3.2-3.3 s after at 390 and 1440
       (2.2, not 2: the page's own load time does not scale). */
    /* 30% SHORTER AGAIN (owner, 2026-12-15, with the opening that now follows it: "keep the current loading animation,
       but reduce its duration by 30%"): the same two clocks, faster. About 1.1 s of the wait is the page's own load and
       does not scale, so 30% of the whole wait needs 3.8 (3.14 cut it by 21%). Measured fresh at 1440, navigation to
       frame gone: 3.7-3.8 s at 2.2 in the same run. */
    var LD_RATE = 3.8;
    (function spd() { if (done) return; try { var dd = ov.contentDocument, cw = ov.contentWindow;
      if (cw && !cw.__vfHalf && /frame\.html$/.test(cw.location.pathname)) { var st0 = cw.setTimeout; cw.__vfHalf = 1;
        cw.setTimeout = function (f, ms) { var a = [].slice.call(arguments); a[1] = (+ms || 0) / LD_RATE; return st0.apply(cw, a); }; }
      if (dd && dd.getAnimations) dd.getAnimations().forEach(function (a) { if (a.playbackRate < LD_RATE) a.playbackRate = LD_RATE; }); } catch (e) {} requestAnimationFrame(spd); })();
    /* HAND-OFF CHOREOGRAPHY (owner, 2026-11-21). (1) The Loading form settles into its stack (the board's own
       finish) while gliding onto the Landing's sculpture - same geometry, measured on both pages - so the form
       carries the eye across; (2) the frame cross-fades away (300ms) and the Landing headline rises in (8px, 600ms);
       (3) 220ms later the supporting text and navigation, 220ms after that the project content. Opacity and
       translate only (no layout change). Skip and reduced motion go straight to the complete, usable Landing. */
    var rm = false; try { rm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    /* five steps after the frame lifts (index.html AUTHORED ARRIVAL): headline, identity, logos, project navigation and
       featured artwork, project copy; the page is interactive from the first step */
    var STEPS = ['vf-in-1', 'vf-in-2', 'vf-in-3', 'vf-in-4', 'vf-in-5'];
    function reveal(staged) {
      if (!staged || rm) { main.classList.remove.apply(main.classList, ['vf-stage', 'vf-cont'].concat(STEPS)); return; }
      STEPS.forEach(function (c, i) { setTimeout(function () { main.classList.add(c); }, 160 + i * 180); });
      setTimeout(function () { main.classList.remove.apply(main.classList, ['vf-stage', 'vf-cont'].concat(STEPS)); }, 160 + 4 * 180 + 760);
    }
    function glide() {
      if (skipping || rm) return;
      try {
        var d = ov.contentDocument, ls = d.querySelector('.vf-ls'), a = d.querySelector('.ldc .orb'), b = main.querySelector('.emb .orb');
        if (!ls || !a || !b) return;
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), rl = ls.getBoundingClientRect();
        if (!ra.width || !rb.width || rb.bottom < 0 || rb.top > innerHeight) return;
        var k = rb.width / ra.width, sp = parseFloat(getComputedStyle(ls).scale) || 1;
        var ox = ra.left + ra.width / 2 - rl.left, oy = ra.top + ra.height / 2 - rl.top;
        var dx = rb.left + rb.width / 2 - (ra.left + ra.width / 2), dy = rb.top + rb.height / 2 - (ra.top + ra.height / 2);
        /* the status, bar and Skip have done their job (the bar is full): they fade first, so the form never passes
           over visible text on its way down to the Landing's sculpture */
        var lnb = d.querySelector('.lnb'); if (lnb) { lnb.style.transition = 'opacity .3s cubic-bezier(.2,.7,.2,1)'; lnb.style.opacity = '0'; }
        ls.style.transformOrigin = (ox / sp) + 'px ' + (oy / sp) + 'px';
        ls.style.transition = 'transform 1000ms cubic-bezier(.45,0,.2,1)';
        ls.style.transform = 'translate(' + (dx / sp) + 'px,' + (dy / sp) + 'px) scale(' + k + ')';
      } catch (e) {}
    }
    var vf2 = /^VF2-1-Loading/.test(name);
    function hand() {
      if (done) return; done = true;
      /* VFINAL2 (11 §3): the board fades its own layers over 300ms on data-done; the Landing enters only after that
         fade, sequential, never cross-faded over the type. Reduced motion hands off at once. */
      if (vf2 && !rm) { document.removeEventListener('keydown', onKey);
        if (!skipping && glide2()) { setTimeout(hand2, 1050); return; }
        setTimeout(hand2, 300); return; }
      hand2();
    }
    /* VFINAL MOTION ON VFINAL2 STATES (owner, 2026-11-23). VFINAL's hand-off choreography - the status and controls go
       first, then the Loading form glides (1000ms, its .45,0,.2,1 curve) onto its Landing counterpart, then the frame
       dissolves and the Landing arrives in its three steps - now carries VFINAL2's own compositions: the Loading city
       glides onto the Landing's city (the stage under the Orbit; the hero city on phones), measured on both pages (same
       geometry, so it lands exactly). The whole frame moves as one transform, so VFINAL2's own city transforms are never
       overridden or doubled. Monochrome throughout: the original linework (owner, 2026-11-24, colour removed).
       Skip and reduced motion keep the plain fade. */
    function glide2() {
      if (window.W05 && window.W05.on) return false; /* 05W: the Orbit's scene is not on the Landing; plain hand-off */
      try {
        main.classList.add('vf-cont'); /* the Landing city at rest (staging offset released) before it is measured */
        var d = ov.contentDocument, sc = d && d.querySelector('.world .scene');
        var G = Element.prototype.__vfRect || Element.prototype.getBoundingClientRect;
        var tg = [].filter.call(main.querySelectorAll('.world .scene'), function (e) { return G.call(e).width > 0; })[0];
        if (!sc || !tg) { main.classList.remove('vf-cont'); return false; }
        var a = sc.getBoundingClientRect(), b = G.call(tg);
        if (!a.width || !b.width || b.bottom < 0 || b.top > innerHeight) { main.classList.remove('vf-cont'); return false; }
        var k = b.width / a.width, cx = a.left + a.width / 2, cy = a.top + a.height / 2;
        d.documentElement.classList.add('vf-glide');
        ov.style.transformOrigin = cx + 'px ' + cy + 'px';
        ov.style.transition = 'transform 1000ms cubic-bezier(.45,0,.2,1), opacity .3s cubic-bezier(.6,0,.2,1)';
        void ov.offsetWidth;
        ov.style.transform = 'translate(' + (b.left + b.width / 2 - cx).toFixed(1) + 'px,' + (b.top + b.height / 2 - cy).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        return true;
      } catch (e) { return false; }
    }
    function hand2() {
      document.removeEventListener('keydown', onKey);
      main.removeAttribute('inert'); main.removeAttribute('aria-hidden');
      /* the Landing's sculpture starts its own cycle from its first frame (the stack) as the Loading form lands on it */
      try { [].forEach.call(main.querySelectorAll('.emb'), function (e) { e.getAnimations({ subtree: true }).forEach(function (a) { a.currentTime = 0; }); }); } catch (e) {}
      reveal(!skipping);
      setTimeout(function () { if (siteGate) siteGate(); }, skipping || rm ? 200 : 1400); /* after the entrance */
      ov.classList.add('out');
      setTimeout(function () { try { if (L) L.unmount(); } catch (e) {} if (ov.parentNode) ov.parentNode.removeChild(ov);
        /* focus leaves the finished Loading frame for the document itself - never a heading (a focused h1 drew the
           browser's ring around the hero, 2026-11-21) - so the next Tab starts at the top of the page */
        if (document.activeElement === ov || !document.activeElement || document.activeElement === document.body) { try { ov.blur(); } catch (x) {} }
        window.scrollTo(0, 0); }, 320);
    }
    window.addEventListener('message', function on(e) {
      if (e.source !== ov.contentWindow || !e.data || e.data.vf !== 'loading-mounted') return;
      window.removeEventListener('message', on);
      var w = ov.contentWindow, d = ov.contentDocument; L = w.VFL;
      if (skipAsk) { skipNow(); }
      var root = d.querySelector('.root');
      var ls = d.querySelector('.vf-ls');
      /* the sculpture frame scales to fit the viewport (tools/vfinal_build.py: .vf-ls); text keeps its own sizes */
      function fit() {
        if (!ls) return;
        if (ls.getAttribute('data-flow')) {
          /* mobile group: the sculpture takes the height its siblings leave (name, loading info, action), within the
             safe-area padding, never wider than the screen and never above its own frame size */
          var root = ls.parentNode, cs = w.getComputedStyle(root), used = 0;
          [].forEach.call(root.children, function (c) { if (c === ls) return; var p = w.getComputedStyle(c).position;
            if (p === 'absolute' || p === 'fixed' || c.hidden) return; var m = w.getComputedStyle(c);
            used += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
          var lm = w.getComputedStyle(ls), avail = root.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - used - parseFloat(lm.marginTop) - parseFloat(lm.marginBottom);
          var sc = Math.max(0.45, Math.min(1, (root.clientWidth + 48) / 390, avail / +ls.getAttribute('data-h')));
          ls.style.setProperty('--vf-s', sc.toFixed(4)); return;
        }
        ls.style.setProperty('--vf-s', Math.min(w.innerWidth / ls.offsetWidth, w.innerHeight / ls.offsetHeight).toFixed(4));
      }
      fit(); w.addEventListener('resize', fit); try { w.visualViewport.addEventListener('resize', fit); } catch (x) {}
      /* VFINAL2 desktop / ultrawide Loading (11 §4): the 1440x900 / 2560x1440 frame, centred and scaled by
         min(vw / W, vh / H); zoom keeps the board's own measurements consistent */
      if (root && /^VF2-1-Loading/.test(name) && !/-m-/.test(name)) {
        var W2 = parseFloat(root.style.width), H2 = parseFloat(root.style.height), xd = d.querySelector('x-dc');
        if (xd) xd.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100%';
        var fit2 = function () { root.style.zoom = Math.min(w.innerWidth / W2, w.innerHeight / H2).toFixed(4); };
        fit2(); w.addEventListener('resize', fit2);
      }
      var go = d.querySelector('a.go');
      /* Skip (the board's .go): no navigation here - it calls the board's own skip, which settles and hands off */
      if (go) { go.addEventListener('click', function (ev) { ev.preventDefault(); if (!skipping) { skipping = true; skipNow(); } }); }
      [].forEach.call(d.querySelectorAll('a.skip'), function (a) { a.addEventListener('click', function (ev) { ev.preventDefault(); }); });
      if (root) { new MutationObserver(function () { if (root.hasAttribute('data-fin') && !root.__vfg) { root.__vfg = 1; glide(); } if (root.hasAttribute('data-done')) hand(); }).observe(root, { attributes: true });
        if (root.hasAttribute('data-done')) hand(); /* reduced motion can finish before this message arrives */ }
      /* STALL GUARD (owner, 2026-12-01: on an iPhone the bar filled and the Loading never handed off, so the whole site
         sat inert under it). The board hands off when its construction tracks finish; when they are held (paused) they
         never do. 10s after the page is ready - in a normal visit the Loading has long since handed off - the board's
         own skip settles it, and the plain hand-off follows if even that does not land. Nothing here runs in a
         normal visit; the Loading's visuals, timing and choreography are untouched. */
      function guard() { setTimeout(function () { if (done) return; skipping = true; skipNow();
        setTimeout(function () { if (!done) { skipping = true; hand(); } }, 1500); }, 10000); }
      function ready() { w.dispatchEvent(new w.Event('pf:ready')); guard(); }
      if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
    });
  }

  /* IN-PAGE LINKS ON A CASE STUDY (2026-12-15, with OptiFlow's decision list): a link to an id on the page ("#of-four")
     is not a route, and the router would read it as the Landing. On a case study such a link scrolls to its target and
     moves focus there instead; route links (#/...) are untouched. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || R.k !== 'case' || e.defaultPrevented) return;
    var h = a.getAttribute('href'); if (h.length < 2 || h.charAt(1) === '/') return;
    var t = document.getElementById(h.slice(1)); if (!t) return;
    e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + pageYOffset - 24, behavior: 'auto' });
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (x) {}
  });
  window.addEventListener('hashchange', function () {
    var n = route();
    if (n.k !== R.k || n.s !== R.s) { window.scrollTo(0, 0); internalReload(); }
    else if (R.k === 'landing') landingAnchor();
  });
  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (R.k !== 'case' && range() !== RG) { internalReload(); } }, 250);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
