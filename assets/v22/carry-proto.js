/* ===== js/carry-ui.js ===== */
/* ==========================================================================
   carry-ui.js: Carry, running inside the case study.

   ONE SYSTEM, MANY ARTIFACTS. Everything on the Carry page is drawn by this
   file from one set of tokens, one component library and one seeded dataset.
   The preparation demo, the responsive comparison, the trust artifacts and the
   Performance Lab are not separate widgets that happen to look alike. They
   are the same components under different conditions. That is the claim the
   case study makes about the source work, so the page has to be built the way
   it says the product was.

   THE TWO STATE MACHINES. Authentication and the recording panel are written
   once, as explicit machines with named states, and both take a SCENARIO
   object. In the Clarity and Trust sections that scenario is the happy path.
   In the Performance Lab the reader edits it. No conditional state is a
   separate mocked screen: failures happen inside the real flow, to the real
   component, or they do not happen at all.

     auth:  idle → phoneEntered → codeSent → verifying → authenticated
            with codeIncorrect, codeExpired and connectionError as branches
     panel: empty → permissionRequested → filePickerOpen → fileSelected →
            uploading → uploaded → transcribing → transcribed
            with uploadInterrupted, uploadFailed, unsupportedFile,
            corruptedFile, transcriptionDelayed and transcriptionFailed

   WHAT IS SIMULATED, AND SAID SO. There is no microphone, no file system, no
   network, no backend, no transcription service and no model. The file picker
   lists five fictional files. Upload and transcription are timers. Matching is
   a hand-written lookup table with deliberate gaps. Nothing here persists.

   TIMING. Direct manipulation lands inside 160ms. Simulated waits are
   accelerated (an upload that would take thirty seconds takes one), because a
   portfolio reader will not wait out a real one to find out what the screen
   says. The relative shape is preserved: slow is visibly slower than fast.

   ACCESSIBILITY. Real buttons, aria-checked on checkable rows, aria-expanded
   on disclosures, roving focus and Escape in the contextual menu, focus
   trapping in the permission dialog, and one polite live region per artifact.
   ========================================================================== */

window.PF = window.PF || {};

(function (PF) {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Accelerated, but proportional. FAST is the happy path; SLOW is what the
     scenario control means by a poor connection. */
  var T = {
    boot: 900, send: 500, verify: 700,
    up: 1100, upSlow: 3200,
    tx: 1300, txSlow: 4200,
    snack: 3200
  };
  function ms(v) { return reduced.matches ? 1 : v; }

  /* ---------------------------------------------------------------------
     ICONS: the Material Symbols outlined shapes the source system lists,
     redrawn as paths so the page carries no icon font and no network call.
     --------------------------------------------------------------------- */
  var ICON = {
    back:    '<path d="M15 4l-7 8 7 8"/>',
    gear:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 14.4a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1v.2a2 2 0 11-4 0v-.1a1.6 1.6 0 00-2.7-1.2l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3.5a2 2 0 110-4h.1a1.6 1.6 0 001.2-2.7l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3.5a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7h.2a2 2 0 110 4h-.1a1.6 1.6 0 00-1.4 1z"/>',
    kebab:   '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    drag:    '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    plus:    '<path d="M12 5v14M5 12h14"/>',
    pluso:   '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
    check:   '<path d="M4 12l5 5L20 6"/>',
    checkc:  '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.2l2.6 2.6 5-5.2"/>',
    pencil:  '<path d="M4 20h4l10-10-4-4L4 16v4z"/>',
    up:      '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down:    '<path d="M12 5v14M6 13l6 6 6-6"/>',
    trash:   '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
    right:   '<path d="M9 4l7 8-7 8"/>',
    downc:   '<path d="M4 9l8 7 8-7"/>',
    upc:     '<path d="M4 15l8-7 8 7"/>',
    msg:     '<path d="M4 4.5h16v11H9l-5 4V4.5z"/>',
    close:   '<path d="M6 6l12 12M18 6L6 18"/>',
    wave:    '<path d="M4 12h1.5M8 7.5v9M12 4.5v15M16 8.5v7M20 11.5h0"/>',
    folder:  '<path d="M3 6.5h6l2 2.5h10v9.5H3z"/>',
    play:    '<path d="M9 6l9 6-9 6z"/>',
    search:  '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
    share:   '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.3M8.2 13.2l7.6 4.3"/>',
    lock:    '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    replay:  '<path d="M4 10a8 8 0 108-6"/><path d="M4 4v6h6"/>',
    warn:    '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.4h0"/>',
    cloudx:  '<path d="M7 18h10a4 4 0 000-8 6 6 0 00-11.6-1A3.5 3.5 0 006 18z"/><path d="M10 13l4 4M14 13l-4 4"/>',
    bulb:    '<path d="M9.5 18h5M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9V15h7v-1.1A6 6 0 0012 3z"/>',
    hist:    '<path d="M4 12a8 8 0 108-8 8 8 0 00-6.7 3.7"/><path d="M4 4v4h4"/><path d="M12 8v4.4l3 1.8"/>',
    sparkle: '<path d="M12 4l1.8 4.6L18 10l-4.2 1.4L12 16l-1.8-4.6L6 10l4.2-1.4z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'
  };
  function ic(n, cls) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') +
           '>' + (ICON[n] || '') + '</svg>';
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;');
  }

  /* =====================================================================
     THE SEED

     One fictional patient in surveillance after treatment, one fictional
     clinician, one fictional conversation. The content follows the source
     board's documented screens so the artifacts show the product that was
     designed rather than a plausible-looking substitute. Nothing here
     identifies a real person, product or organisation.
     ===================================================================== */

  var SEED = {
    who: 'Sarah',
    initials: 'SR',
    title: 'Conversation with Dr. Patel',
    when: 'Tuesday, May 19 · 3:00 PM',
    whenShort: 'TUESDAY, 3:00 PM',
    today: 'TODAY, 3:00 PM',
    reason: 'Reviewing your latest test result',

    bring: [
      'Photo ID and insurance card',
      'List of current medications and doses',
      'Any prior records or recent imaging reports',
      'A notepad and pen (or device for notes)',
      'A trusted person, if possible',
      'Your prepared questions, on this app'
    ],

    questions: [
      'Has anything changed since my last test?',
      'What does this result mean for my next steps?',
      'Should I be aware of any new symptoms?',
      'How long until we know more about my surveillance schedule?',
      'Can I do anything to support my recovery between cycles?',
      'What signs of recurrence should I watch for?'
    ],

    /* The long one the responsive artifact is built around. */
    longQ: 'When can we space tests further apart and what should I watch for between cycles?',

    /* Suggested questions arrive grouped, and the group is part of the
       meaning: these are prompts to consider, not a checklist to complete. */
    suggested: [
      { name: 'Understanding the result', qs: [
        'What does this specific result tell us, and what doesn’t it tell us?',
        'How does this fit with my other surveillance, like scans or bloodwork?',
        'Are there any limitations of this test I should know about?',
        'How accurate is this test, and what’s the chance of an inconclusive result?'
      ] },
      { name: 'Care plan', qs: [
        'Is anything changing about my medication?',
        'Who do I contact if something changes over the weekend?',
        'Should I be doing anything differently between cycles?',
        'When would you want to see me sooner than scheduled?'
      ] },
      { name: 'Symptoms', qs: [
        'Which symptoms are worth calling about?',
        'Is the fatigue I’ve had likely to be related?',
        'What should I write down between visits?',
        'How do I tell a side effect from something new?'
      ] },
      { name: 'What’s next', qs: [
        'What happens at the next appointment?',
        'When is my next blood draw?',
        'How long does surveillance continue?',
        'What would change the plan?',
        'Who else should get a copy of these results?'
      ] }
    ],

    /* THE MATCHING TABLE. Hand-written, deterministic, and deliberately
       incomplete. Three of six questions were answered out loud; the other
       three were not, and the product's whole boundary is that it says so
       rather than writing something plausible. */
    matched: {
      0: { at: '02:14', quote: 'Your CEA levels are stable. The result is your third consecutive negative. We’re now sixteen months past treatment completion with three clear results, which is exactly what we want to see at this point.' },
      1: { at: '05:36', quote: 'We’ll continue at three-month intervals through the rest of year two. Then we can move to four-month intervals in year three if everything stays clear. This is the standard protocol for your cancer type.' },
      3: { at: '09:12', quote: 'Standard protocol is five years total. We’ll reassess at the two-year mark and again at five years. Most patients who clear surveillance never have recurrence.' }
    },
    /* Partial matching drops to the first alone. The same table, fewer
       defensible hits. Nothing is invented to fill the gap. */
    partial: [0],

    /* AND THE TABLE FOR A CONVERSATION THAT COVERED EVERYTHING.

       `matched` above is the Trust artifact's data, and it is three of six on
       purpose: that section exists to show what the interface does when a
       question was NOT answered clearly enough to quote. The Performance lab
       is asking a different question (what does the product look like when
       matching runs normally), and the honest answer to that is every question
       answered, because the recording covered them all. Same six questions,
       same transcript, three more turns in it.

       So the lab's three settings are a ladder against this table rather than
       against the Trust one: Normal is all six, Fewer matches is the three
       above, No reliable match is none. */
    matchedAll: {
      2: { at: '06:44', quote: 'Call us about anything new that persists, a change in bowel habit lasting more than a week, unexplained bleeding, or pain that wakes you at night. Day-to-day tiredness and the odd ache are not what we are watching for.' },
      4: { at: '07:52', quote: 'Nothing complicated: keep moving, eat normally, and try not to let the waiting stop you sleeping. There is no supplement or diet that changes these numbers. Staying active is the one thing with evidence behind it.' },
      5: { at: '09:58', quote: 'The things that would bring you in early are the same ones: persistent pain, bleeding, unintentional weight loss, or a cough that does not settle. If any of those turn up between visits, do not wait for the next appointment.' }
    },

    transcript: [
      { s: 'Dr. Patel', at: '02:14', m: 0, t: 'So we got your latest result back, and I’m happy to say it’s still showing no detectable disease. Your CEA levels are stable. The result is your third consecutive negative. We’re now sixteen months past treatment completion with three clear results, which is exactly what we want to see at this point.' },
      { s: 'Sarah',     at: '03:02', t: 'That’s such a relief. I’ve been so nervous about this one.' },
      { s: 'Dr. Patel', at: '03:20', t: 'I understand. The waiting period is hard. The fact that you’re consistently testing negative this far out from your initial treatment is a very good sign.' },
      { s: 'Sarah',     at: '04:48', t: 'And the testing schedule? When can we space them out?' },
      { s: 'Dr. Patel', at: '05:36', m: 1, t: 'We’ll continue at three-month intervals through the rest of year two. Then we can move to four-month intervals in year three if everything stays clear. This is the standard protocol for your cancer type.' },
      { s: 'Sarah',     at: '06:20', t: 'Is there anything I should be watching for day to day?' },
      { s: 'Dr. Patel', at: '06:44', m: 2, t: 'Call us about anything new that persists, a change in bowel habit lasting more than a week, unexplained bleeding, or pain that wakes you at night. Day-to-day tiredness and the odd ache are not what we are watching for.' },
      { s: 'Sarah',     at: '07:30', t: 'And is there anything I can be doing in between the cycles?' },
      { s: 'Dr. Patel', at: '07:52', m: 4, t: 'Nothing complicated: keep moving, eat normally, and try not to let the waiting stop you sleeping. There is no supplement or diet that changes these numbers. Staying active is the one thing with evidence behind it.' },
      { s: 'Sarah',     at: '08:41', t: 'How long does this go on for?' },
      { s: 'Dr. Patel', at: '09:12', m: 3, t: 'Standard protocol is five years total. We’ll reassess at the two-year mark and again at five years. Most patients who clear surveillance never have recurrence.' },
      { s: 'Sarah',     at: '09:44', t: 'And what would make me call you before then?' },
      { s: 'Dr. Patel', at: '09:58', m: 5, t: 'The things that would bring you in early are the same ones: persistent pain, bleeding, unintentional weight loss, or a cough that does not settle. If any of those turn up between visits, do not wait for the next appointment.' },
      { s: 'Sarah',     at: '10:05', t: 'Okay. Three more cycles at this pace.' }
    ],

    notes: 'Dr. Patel mentioned that my levels from the bloodwork were within normal range, which is good. She emphasised that being consistently negative for over a year is a really strong signal. We talked about the emotional side of surveillance, and she said it’s normal for the anxiety to increase rather than decrease over time, because the stakes feel higher with each clear result. She recommended I look into a local survivorship group if I want peer support. Also need to remember: she wants me to bring up the fatigue at my next primary care visit so they can rule out other causes.',

    followups: [
      { t: 'Send results to my primary care doctor', done: true },
      { t: 'Schedule the next blood draw for August', done: false },
      { t: 'Start a daily fatigue log', done: false }
    ],

    dashFollowups: [
      { t: 'Send Feb results to Dr. Kim (primary care)', done: true },
      { t: 'Schedule next blood draw', done: true },
      { t: 'Start daily fatigue log', done: false },
      { t: 'Refill antinausea prescription', done: false }
    ],

    recent: [
      { t: 'Dr. Patel · Result review', d: 'Feb 14 · Recording, 4 questions, 2 follow-ups' },
      { t: 'Dr. Patel · Result review', d: 'Nov 18 · Recording, 3 questions' },
      { t: 'Dr. Patel · Result review', d: 'Aug 22 · Recording, 5 questions, 1 follow-up' }
    ],

    journey: [
      { lab: 'Cycle 3 cleared', d: 'Feb 2025', k: 'done' },
      { lab: 'Cycle 4 awaiting result', d: 'May 2025', k: 'now' }
    ],

    /* The simulated picker. Only audio, because the permission copy promises
       only audio. A picker that showed a photo would make the dialog a lie. */
    files: [
      { n: 'conversation_2026-05-19.m4a', m: '12:34 · Today, 3:18 PM', kind: 'ok' },
      { n: 'voice_memo_office_notes.m4a', m: '2:47 · Yesterday, 9:12 AM', kind: 'ok' },
      { n: 'recording_appointment_prep.m4a', m: '5:21 · 3 days ago', kind: 'ok' },
      { n: 'Mom_phone_call.m4a', m: '18:42 · Last week', kind: 'ok' },
      { n: 'doctor_visit_february.m4a', m: '14:08 · February 12', kind: 'ok' }
    ],
    /* Substituted into slot 0 when the audio scenario is not "valid", so the
       reader picks the same row and meets a different problem. */
    badFiles: {
      unsupported: { n: 'conversation_2026-05-19.pages', m: '48 KB · Today, 3:18 PM', kind: 'unsupported' },
      corrupted:   { n: 'conversation_2026-05-19.m4a', m: '0:00 · Today, 3:18 PM', kind: 'corrupted' }
    }
  };

  function fileMain() { return SEED.files[0]; }

  /* =====================================================================
     SHELL HELPERS: shared by every artifact
     ===================================================================== */

  function say(root, msg) {
    var live = root.querySelector('[data-live]');
    if (live) live.textContent = msg;
  }

  /* The "try it" cue leaves the first time the reader does something real. */
  function used(root) {
    var cue = root.querySelector('[data-cue]');
    if (cue && !cue.hidden) cue.hidden = true;
  }

  /* The app bar. 64pt min-height, title over an uppercase caption, a 1px
     divider underneath: straight off the source board. */
  function appBar(title, sub, opts) {
    opts = opts || {};
    return '<div class="cu-bar">' +
      (opts.back
        ? '<button class="cu-ico" type="button" data-act="' + opts.back + '" aria-label="Back">' + ic('back') + '</button>'
        : '<span class="cu-ico cu-ico--ghost"></span>') +
      '<span class="cu-bar__t"><b>' + esc(title) + '</b>' +
        (sub ? '<span>' + esc(sub) + '</span>' : '') + '</span>' +
      (opts.trail === 'kebab'
        ? '<button class="cu-ico" type="button" data-act="noop" aria-label="More">' + ic('kebab') + '</button>'
        : opts.trail === 'gear'
        ? '<button class="cu-ico" type="button" data-act="noop" aria-label="Conversation settings">' + ic('gear') + '</button>'
        : '<span class="cu-ico cu-ico--ghost"></span>') +
      '</div>';
  }

  function checkRow(label, on, act, i, opts) {
    opts = opts || {};
    if (opts.readonly) {
      return '<div class="cu-row" data-static="1">' +
        '<span class="cu-box"' + (on ? ' data-on="1"' : '') + '>' + ic('check') + '</span>' +
        '<span class="cu-row__t"' + (on ? ' data-done="1"' : '') + '>' + esc(label) + '</span></div>';
    }
    return '<button class="cu-row" type="button" role="checkbox" aria-checked="' + (on ? 'true' : 'false') +
      '" data-act="' + act + '" data-i="' + i + '">' +
      '<span class="cu-box"' + (on ? ' data-on="1"' : '') + '>' + ic('check') + '</span>' +
      '<span class="cu-row__t">' + esc(label) + '</span></button>';
  }

  /* The bottom action bar. Fixed 56pt button, flexible width. The one
     measurement the source board is most explicit about. */
  function actionBar(label, act, opts) {
    opts = opts || {};
    return '<div class="cu-foot"><button class="cu-btn" type="button" data-act="' + act + '"' +
      (opts.off ? ' disabled' : '') + '>' + esc(label) + '</button></div>';
  }

  function snackbar(st) {
    if (!st.snack) return '';
    return '<div class="cu-snack" role="status">' + esc(st.snack.msg) +
      (st.snack.undo ? '<button type="button" data-act="undo">Undo</button>' : '') + '</div>';
  }

  /* One snackbar helper so every reversible action is reversible the same
     way. The timer is cleared on the next action, never stacked. */
  function makeSnack(host, render) {
    var t = null;
    return function (st, msg, undo) {
      clearTimeout(t);
      st.snack = msg ? { msg: msg, undo: !!undo } : null;
      if (msg) {
        t = setTimeout(function () {
          if (st.snack && st.snack.msg === msg) { st.snack = null; render(); }
        }, ms(T.snack));
      }
    };
  }

  /* ---------------------------------------------------------------------
     THE CONTEXTUAL MENU. One implementation, every list that has one.
     Material 3 hierarchy: destructive action last, behind its own divider,
     in error colour in every state.
     --------------------------------------------------------------------- */

  function openMenu(app, anchor, items, onPick) {
    closeMenu(app);
    var veil = document.createElement('div');
    veil.className = 'cu-veil';
    veil.setAttribute('data-menu', '1');

    var menu = document.createElement('div');
    menu.className = 'cu-menu';
    menu.setAttribute('data-menu', '1');
    menu.setAttribute('role', 'menu');
    menu.innerHTML = items.map(function (it, n) {
      return '<button type="button" role="menuitem" data-pick="' + it.id + '" data-n="' + n + '"' +
        (it.off ? ' disabled' : '') + (it.danger ? ' class="is-danger"' : '') + '>' +
        ic(it.icon) + esc(it.label) + '</button>';
    }).join('');

    app.appendChild(veil);
    app.appendChild(menu);

    var ab = anchor.getBoundingClientRect(), pb = app.getBoundingClientRect();
    var sc = pb.width ? (app.offsetWidth / pb.width) : 1;
    var top = (ab.bottom - pb.top) * sc + 4;
    var mh = menu.offsetHeight;
    if (top + mh > app.offsetHeight - 8) top = Math.max(8, (ab.top - pb.top) * sc - mh - 4);
    var left = Math.min((ab.right - pb.left) * sc - menu.offsetWidth,
                        app.offsetWidth - menu.offsetWidth - 8);
    menu.style.top = top + 'px';
    menu.style.left = Math.max(8, left) + 'px';

    var btns = menu.querySelectorAll('button:not([disabled])');
    if (btns.length) btns[0].focus();

    function pick(e) {
      var b = e.target.closest('[data-pick]');
      if (!b || b.disabled) return;
      var id = b.getAttribute('data-pick');
      closeMenu(app);
      onPick(id);
    }
    function keys(e) {
      if (e.key === 'Escape') { e.stopPropagation(); closeMenu(app); anchor.focus(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      var list = [].slice.call(btns);
      var at = list.indexOf(document.activeElement);
      var next = e.key === 'ArrowDown' ? at + 1 : at - 1;
      list[(next + list.length) % list.length].focus();
    }
    menu.addEventListener('click', pick);
    menu.addEventListener('keydown', keys);
    veil.addEventListener('click', function () { closeMenu(app); anchor.focus(); });
  }

  function closeMenu(app) {
    var old = app.querySelectorAll('[data-menu]');
    for (var i = 0; i < old.length; i++) old[i].remove();
  }

  /* =====================================================================
     THE QUESTION ROW

     The component the case study argues about most, so it is written once.
     Checkbox and trailing controls are fixed at the edges; the text column
     flexes and the row grows. There is no truncation rule to override
     because there is no truncation rule.
     ===================================================================== */

  function questionRow(o) {
    var tools = '';
    if (o.tools !== false) {
      tools = '<span class="cu-q__tools">' +
        (o.drag === false ? '' : '<span class="cu-ico cu-ico--sm cu-ico--mute" aria-hidden="true">' + ic('drag') + '</span>') +
        (o.menu === false ? '' :
          '<button class="cu-ico cu-ico--sm" type="button" data-act="menu" data-i="' + o.i + '" ' +
          'aria-haspopup="menu" aria-label="Options for: ' + esc(o.q) + '">' + ic('kebab') + '</button>') +
        (o.chevron ? '<span class="cu-ico cu-ico--sm cu-chev" data-open="' + (o.open ? 1 : 0) + '" aria-hidden="true">' + ic('downc') + '</span>' : '') +
        '</span>';
    }
    var body = '<span class="cu-q__t">' + esc(o.q) + '</span>';
    var box = o.check === undefined ? '' :
      '<span class="cu-box"' + (o.check ? ' data-on="1"' : '') + '>' + ic('check') + '</span>';

    /* A row that is itself a button cannot also contain the menu button. A
       button inside a button is invalid, and the browser closes the outer one
       and wrecks the layout. So a row with BOTH a checkbox and a menu is a
       div whose checkbox is its own control, which is what the source
       component is anyway. Only the review disclosure, which has no menu, is
       a single button. */
    if (o.as === 'checkrow') {
      return '<div class="cu-q">' +
        '<button class="cu-q__box" type="button" role="checkbox" aria-checked="' +
          (o.check ? 'true' : 'false') + '" data-act="' + o.act + '" data-i="' + o.i + '" ' +
          'aria-label="Asked: ' + esc(o.q) + '">' +
          '<span class="cu-box"' + (o.check ? ' data-on="1"' : '') + '>' + ic('check') + '</span>' +
        '</button>' + body + tools + '</div>';
    }
    if (o.as === 'button') {
      return '<button class="cu-q" type="button" data-act="' + o.act + '" data-i="' + o.i + '"' +
        (o.checkbox ? ' role="checkbox" aria-checked="' + (o.check ? 'true' : 'false') + '"' : '') +
        (o.expand ? ' aria-expanded="' + (o.open ? 'true' : 'false') + '"' : '') +
        '>' + box + body + tools + '</button>';
    }
    return '<div class="cu-q">' + box + body + tools + '</div>';
  }

  /* Inline editing. The original stays visible while the field is open. 
     The source board shows this, and it is what makes the edit feel like a
     correction rather than a replacement. Confirm and cancel are adjacent
     to the field, not in a modal. */
  function editRow(draft, was) {
    return '<div class="cu-edit">' +
      '<span class="cu-ico cu-ico--sm cu-ico--mute" aria-hidden="true">' + ic('pencil') + '</span>' +
      '<textarea class="cu-input" rows="2" data-field="draft" aria-label="Edit question">' + esc(draft) + '</textarea>' +
      '<span class="cu-edit__acts">' +
        '<button class="cu-ico cu-ico--sm" type="button" data-act="edit-save" aria-label="Confirm change"' +
          (draft.trim() ? '' : ' disabled') + '>' + ic('check') + '</button>' +
        '<button class="cu-ico cu-ico--sm" type="button" data-act="edit-cancel" aria-label="Cancel">' + ic('close') + '</button>' +
      '</span>' +
      (was ? '<p class="cu-edit__was">Was: “' + esc(was) + '”</p>' : '') +
      '</div>';
  }

  /* =====================================================================
     AUTHENTICATION: one state machine

     States: idle · phoneEntered · codeSent · verifying · authenticated,
     with codeIncorrect, codeExpired and connectionError branching off the
     same screens rather than replacing them. Entered data survives every
     branch, which is the point the Performance section is making.
     ===================================================================== */

  var AUTH_STATES = ['idle', 'phoneEntered', 'codeSent', 'verifying', 'authenticated'];

  function makeAuth(o) {
    /* o: { scenario(), render(), say(), done() } */
    var st = {
      state: 'idle', phone: '', code: '', err: null, errKind: null,
      long: false, resent: false
    };
    var timer = null, longTimer = null;

    function clear() { clearTimeout(timer); clearTimeout(longTimer); }

    function reset() {
      clear();
      st.state = 'idle'; st.phone = ''; st.code = ''; st.err = null;
      st.errKind = null; st.long = false; st.resent = false;
    }

    function offline() { return o.scenario().conn === 'offline'; }
    function slow() { return o.scenario().conn === 'slow'; }

    function send() {
      st.err = null; st.errKind = null;
      if (!/\d{4}/.test(st.phone.replace(/\D/g, ''))) {
        st.err = 'Enter a phone number so we can text you a code.';
        st.errKind = 'input'; o.render(); return;
      }
      if (offline()) {
        /* The number the patient typed is still there. That is the whole
           requirement: explain, preserve, offer the retry. */
        st.err = 'We couldn’t send the code. Your number is saved: check your connection and try again.';
        st.errKind = 'conn'; o.render();
        o.say('Could not send the code. Connection unavailable. Your number is saved.');
        return;
      }
      st.state = 'phoneEntered'; o.render();
      timer = setTimeout(function () {
        st.state = 'codeSent';
        if (st.phone.indexOf('555-0134') < 0) st.code = '';
        o.render();
        o.say('Code sent to ' + st.phone + '. Enter the six digits.');
      }, ms(slow() ? T.send * 3 : T.send));
    }

    function verify() {
      st.err = null; st.errKind = null;
      var sc = o.scenario();
      if (st.code.replace(/\D/g, '').length !== 6) {
        st.err = 'Enter all six digits.'; st.errKind = 'input'; o.render(); return;
      }
      if (offline()) {
        st.err = 'We couldn’t check that code. The code you entered is still here: try again when you’re back online.';
        st.errKind = 'conn'; o.render();
        o.say('Could not verify. Connection unavailable. Your code is preserved.');
        return;
      }
      st.state = 'verifying'; o.render();
      timer = setTimeout(function () {
        if (sc.auth === 'incorrect' && !st.resent) {
          st.state = 'codeSent';
          st.err = 'That code isn’t right. Check the message and try again.';
          st.errKind = 'code'; o.render();
          o.say('That code is not right. Try again.');
          return;
        }
        if (sc.auth === 'expired' && !st.resent) {
          st.state = 'codeSent';
          st.err = 'That code has expired. Codes are good for ten minutes.';
          st.errKind = 'expired'; o.render();
          o.say('That code has expired. Request a new one.');
          return;
        }
        st.state = 'authenticated'; st.long = false; o.render();
        o.say('Signed in. Setting things up.');
        /* Authenticated is not the dashboard. Patient data still has to
           arrive, and an empty dashboard would be worse than a wait that
           says what it is doing. */
        var wait = slow() ? T.boot * 3.4 : T.boot;
        longTimer = setTimeout(function () {
          if (st.state !== 'authenticated') return;
          st.long = true; o.render();
        }, ms(T.boot * 1.4));
        timer = setTimeout(function () {
          if (st.state !== 'authenticated') return;
          clearTimeout(longTimer);
          o.done();
        }, ms(wait));
      }, ms(slow() ? T.verify * 3 : T.verify));
    }

    function resend() {
      st.resent = true; st.err = null; st.errKind = null; st.code = '';
      o.render(); o.say('New code sent.');
    }

    /* --- screens ------------------------------------------------------- */

    function view() {
      if (st.state === 'idle' || st.state === 'phoneEntered') return phoneScreen();
      if (st.state === 'codeSent' || st.state === 'verifying') return codeScreen();
      return loadingScreen();
    }

    function phoneScreen() {
      var busy = st.state === 'phoneEntered';
      return appBar('', null, { back: 'auth-welcome' }) +
        '<div class="cu-scroll"><div class="cu-auth" data-focus="auth">' +
          '<h3 class="cu-auth__t">What’s your phone number?</h3>' +
          '<p class="cu-auth__p">We’ll send a code to verify it’s you. Standard messaging rates may apply.</p>' +
          '<div class="cu-field">' +
            '<label for="cu-ph">Phone number</label>' +
            '<div class="cu-field__row">' +
              '<span class="cu-field__cc">+1</span>' +
              '<input id="cu-ph" type="tel" inputmode="tel" autocomplete="off" placeholder="(555) 555-5555" ' +
                'value="' + esc(st.phone) + '" data-field="phone"' + (busy ? ' disabled' : '') + '>' +
            '</div>' +
          '</div>' +
          note(st) +
          '<button class="cu-btn" type="button" data-act="auth-send"' + (busy ? ' disabled' : '') + '>' +
            (busy ? '<span class="cu-spin"></span>Sending' : 'Send code') + '</button>' +
          /* Nobody should have to invent a phone number to look at a design.
             One tap fills both fields with obviously fictional details and
             leaves the real Send code / Verify path intact, because that path
             is the thing being demonstrated. */
          '<button class="cu-btn cu-btn--text" type="button" data-act="auth-demo">' +
            'Use demo account</button>' +
          '<p class="cu-demo-note">Prototype only &middot; no real account, no code will be sent.</p>' +
        '</div></div>';
    }

    function codeScreen() {
      var busy = st.state === 'verifying';
      var digits = st.code.replace(/\D/g, '').split('');
      var boxes = '';
      for (var i = 0; i < 6; i++) {
        boxes += '<span class="cu-code__box"' + (digits[i] ? ' data-on="1"' : '') +
          (st.errKind === 'code' || st.errKind === 'expired' ? ' data-err="1"' : '') + '>' +
          (digits[i] || '') + '</span>';
      }
      return appBar('', null, { back: 'auth-back-phone' }) +
        '<div class="cu-scroll"><div class="cu-auth" data-focus="auth">' +
          '<h3 class="cu-auth__t">Enter the code we sent</h3>' +
          '<p class="cu-auth__p">Sent to ' + esc(st.phone) + '. It’s six digits.</p>' +
          '<div class="cu-code" aria-hidden="true">' + boxes + '</div>' +
          '<label class="cu-vh" for="cu-cd">Six-digit verification code</label>' +
          '<input id="cu-cd" class="cu-code__in" type="text" inputmode="numeric" maxlength="6" ' +
            'autocomplete="one-time-code" value="' + esc(st.code) + '" data-field="code"' +
            (busy ? ' disabled' : '') + ' placeholder="Tap to type the code">' +
          note(st) +
          '<button class="cu-btn" type="button" data-act="auth-verify"' + (busy ? ' disabled' : '') + '>' +
            (busy ? '<span class="cu-spin"></span>Checking' : 'Verify') + '</button>' +
          '<button class="cu-btn cu-btn--text" type="button" data-act="auth-resend">Resend code</button>' +
          '<p class="cu-demo-note">Prototype only &middot; the demo code is already filled in.</p>' +
        '</div></div>';
    }

    function loadingScreen() {
      return '<div class="cu-scroll"><div class="cu-loading" data-focus="auth">' +
        '<h3>Welcome to Carry</h3>' +
        '<p>Setting things up for you...</p>' +
        '<span class="cu-spin cu-spin--lg" aria-hidden="true"></span>' +
        (st.long ? '<p class="cu-loading__slow">If this takes more than a moment, please check your connection.</p>' : '') +
        '</div></div>';
    }

    function note(s) {
      if (!s.err) return '';
      var kind = s.errKind === 'conn' ? 'conn' : 'err';
      return '<div class="cu-note cu-note--' + kind + '" role="alert">' +
        ic(kind === 'conn' ? 'cloudx' : 'warn') + '<span>' + esc(s.err) +
        (s.errKind === 'expired' ? ' Tap <b>Resend code</b> for a new one.' : '') +
        '</span></div>';
    }

    /* --- events -------------------------------------------------------- */

    function act(a) {
      if (a === 'auth-demo') {
        st.phone = '(555) 555-0134';
        st.code = '481902';
        st.err = null; st.errKind = null;
        o.render();
        o.say('Demo details filled in. Tap Send code to continue.');
        return true;
      }
      if (a === 'auth-send') { send(); return true; }
      if (a === 'auth-verify') { verify(); return true; }
      if (a === 'auth-resend') { resend(); return true; }
      if (a === 'auth-back-phone') { clear(); st.state = 'idle'; st.err = null; st.errKind = null; o.render(); return true; }
      return false;
    }

    function field(k, v) {
      if (k === 'phone') { st.phone = v; return true; }
      if (k === 'code') { st.code = v.replace(/\D/g, '').slice(0, 6); return true; }
      return false;
    }

    /* ENTER WHERE THE CONDITION LIVES.

       The Performance Lab does not always want this machine from the top. A
       wrong or expired code is a fact about the verify step, so the run should
       open on the code screen with the digits already in the field and press
       Verify. The phone screen before it is preamble the reader did not ask
       for. A dead connection is a fact about sending, so that one opens on the
       phone screen instead. Nothing else calls this; the Clarity section still
       starts at idle. */
    function seed(stage) {
      reset();
      if (stage === 'code') {
        st.phone = '(555) 555-0134';
        st.code = '481902';
        st.state = 'codeSent';
      } else if (stage === 'phone') {
        st.phone = '(555) 555-0134';
        st.state = 'idle';
      }
    }

    return {
      st: st, view: view, act: act, field: field, reset: reset,
      clear: clear, seed: seed, states: AUTH_STATES
    };
  }

  /* =====================================================================
     THE RECORDING PANEL: one state machine

     empty → permissionRequested → filePickerOpen → fileSelected →
     uploading → uploaded → transcribing → transcribed

     with uploadInterrupted, uploadFailed, unsupportedFile, corruptedFile,
     transcriptionDelayed and transcriptionFailed hanging off it. Every one
     of those is the same component in a different state, inside the same
     screen. None of them is a separate mock.

     Three questions every conditional state has to answer, and the reason
     the copy in here is as long as it is: what happened, what was kept,
     what can I do next.
     ===================================================================== */

  var PANEL_STATES = [
    'empty', 'permissionRequested', 'filePickerOpen', 'fileSelected',
    'uploading', 'uploaded', 'transcribing', 'transcribed'
  ];

  function makePanel(o) {
    /* o: { scenario(), render(), say(), onTranscribed() } */
    var st = {
      state: 'empty', file: null, pct: 0, granted: false,
      slow: false, delayed: false, err: null, pick: 0, retriedUpload: 0, retriedTx: 0,
      /* Set only by seed(): the panel was dropped into a mid-pipeline state,
         so the step that would normally have been scheduled by the step
         before it has to be asked for instead. */
      needsTx: false,
      /* Set only when the delayed-transcription frame IS the scenario: the
         completion timer has been cancelled and this state is the last one. */
      held: false
    };
    var timer = null, tick = null, slowTimer = null;

    function clear() { clearTimeout(timer); clearTimeout(tick); clearTimeout(slowTimer); }

    function reset() {
      clear();
      st.state = 'empty'; st.file = null; st.pct = 0; st.granted = false;
      st.slow = false; st.delayed = false; st.err = null; st.pick = 0;
      st.retriedUpload = 0; st.retriedTx = 0;
      st.needsTx = false; st.held = false;
    }

    function sc() { return o.scenario(); }

    /* The picker's contents depend on the audio scenario, not on a separate
       screen: the same first row is a good file, an unsupported one, or a
       damaged one. */
    function files() {
      var list = SEED.files.slice();
      var a = sc().audio;
      if (a === 'unsupported') list[0] = SEED.badFiles.unsupported;
      if (a === 'corrupted') list[0] = SEED.badFiles.corrupted;
      return list;
    }

    function requestPermission() {
      if (st.granted) { st.state = 'filePickerOpen'; o.render(); return; }
      st.state = 'permissionRequested'; o.render();
      o.say('Permission needed to look for your recording.');
    }

    function grant(yes) {
      if (!yes) {
        st.state = 'empty'; st.err = null; o.render();
        o.say('Permission declined. You can upload later.');
        return;
      }
      st.granted = true; st.state = 'filePickerOpen'; o.render();
      o.say('Audio files only. Five recordings on this device.');
    }

    function choose(i) { st.pick = i; o.render(); }

    function upload() {
      var f = files()[st.pick];
      st.file = f;

      /* Rejected before a single byte moves. An unsupported file is a
         choosing problem, and the fix is choosing again, so it never
         becomes an upload that fails halfway. */
      if (f.kind === 'unsupported') {
        st.state = 'fileSelected';
        st.err = {
          k: 'unsupported',
          what: 'That file isn’t an audio recording.',
          kept: 'Nothing was uploaded.',
          next: 'Choose an audio file, Carry reads .m4a, .mp3 and .wav.'
        };
        o.render(); o.say('Unsupported file. Nothing was uploaded.');
        return;
      }

      st.state = 'uploading'; st.pct = 0; st.err = null; st.slow = false;
      st.retriedUpload = 0;              /* a fresh attempt, not a resume */
      o.render(); o.say('Uploading your recording.');
      run();
    }

    function run() {
      var s = sc();
      var slowNet = s.conn === 'slow';
      var span = ms(slowNet ? T.upSlow : T.up);
      var steps = 20;
      /* A retry that fails again is honest but useless to look at: the point
         of designing the recovery is that the reader gets to watch it work.
         So the first attempt fails and the resume succeeds, which is also
         the common shape of a real transient failure. */
      var stop = st.retriedUpload ? steps
        : (s.upload === 'interrupted' ? 9 : (s.upload === 'failed' ? 14 : steps));
      var n = Math.round(st.pct / (100 / steps));

      /* "Still working" has to be said out loud on a slow connection, or a
         stalled-looking bar reads as a broken upload. */
      clearTimeout(slowTimer);
      if (slowNet) {
        slowTimer = setTimeout(function () {
          if (st.state === 'uploading') { st.slow = true; o.render(); }
        }, ms(900));
      }

      (function step() {
        if (st.state !== 'uploading') return;
        n++;
        st.pct = Math.min(100, Math.round(n * (100 / steps)));
        o.render();
        if (n >= stop && stop < steps) {
          clearTimeout(slowTimer);
          if (s.upload === 'interrupted') {
            st.state = 'uploadInterrupted';
            st.err = {
              k: 'conn',
              what: 'The connection dropped partway through the upload.',
              kept: 'Your recording is still selected. You don’t need to find it again.',
              next: 'Resume when you’re back online, or leave this and come back.'
            };
            o.render(); o.say('Connection lost during upload. Your file is still selected.');
          } else {
            st.state = 'uploadFailed';
            st.err = {
              k: 'fail',
              what: 'The upload didn’t complete.',
              kept: 'Your recording is still selected and nothing else was lost.',
              next: 'Try the upload again.'
            };
            o.render(); o.say('Upload failed. Your file is still selected.');
          }
          return;
        }
        if (n >= steps) {
          clearTimeout(slowTimer);
          st.slow = false;
          st.state = 'uploaded'; o.render(); o.say('Upload complete.');
          timer = setTimeout(transcribe, ms(320));
          return;
        }
        tick = setTimeout(step, span / steps);
      })();
    }

    function transcribe() {
      var s = sc();

      /* A corrupted file gets past upload and fails in processing, and the
         copy has to say which of the two it was, otherwise the patient
         retries the network problem they do not have. */
      if (st.file && st.file.kind === 'corrupted') {
        st.state = 'transcriptionFailed';
        st.err = {
          k: 'file',
          what: 'This recording couldn’t be read. The file uploaded fine, so this is the audio itself, not your connection.',
          kept: 'The upload is saved and your questions are untouched.',
          next: 'Upload a different recording of the same conversation if you have one.'
        };
        o.render(); o.say('The recording could not be processed. The file appears to be damaged.');
        return;
      }

      st.state = 'transcribing'; st.delayed = false; st.err = null;
      o.render(); o.say('Transcribing the conversation.');

      var delayed = s.transcribe === 'delayed';
      var span = ms(delayed ? T.txSlow : (s.conn === 'slow' ? T.txSlow * 0.8 : T.tx));

      if (delayed) {
        slowTimer = setTimeout(function () {
          if (st.state !== 'transcribing') return;
          st.delayed = true;
          /* WHEN THE WAIT IS THE WHOLE SCENARIO, THE WAIT IS THE LAST FRAME.

             A reader who asks for delayed transcription and then watches it
             succeed has been shown the normal path with a longer pause in the
             middle of it. Where nothing downstream is also set, the completion
             is cancelled and the screen rests on the message that answers the
             question they asked: it is still going, your upload is safe, you
             can leave. Anything downstream and it completes as before, because
             then this is one beat in a longer run. */
          if (o.holdDelayed && o.holdDelayed()) { clearTimeout(timer); st.held = true; }
          o.render();
          o.say('Transcription is taking longer than usual. You can leave this screen.');
        }, ms(1100));
      }

      timer = setTimeout(function () {
        if (st.state !== 'transcribing') return;
        if (s.transcribe === 'failed' && !st.retriedTx) {
          st.state = 'transcriptionFailed';
          st.err = {
            k: 'fail',
            what: 'Transcription didn’t finish.',
            kept: 'Your recording is uploaded and safe. Nothing was written from a partial transcript.',
            next: 'Try transcribing again.'
          };
          o.render(); o.say('Transcription failed. Your recording is still here.');
          return;
        }
        st.state = 'transcribed'; st.delayed = false; o.render();
        o.say('Transcript ready.');
        if (o.onTranscribed) o.onTranscribed();
      }, span);
    }

    /* --- the panel ----------------------------------------------------- */

    function panel() {
      var s = st.state;
      var h = '<div class="cu-rec" data-focus="upload"><b class="cu-rec__h">Your recording</b>';

      if (s === 'empty' || s === 'permissionRequested' || s === 'filePickerOpen') {
        h += '<p class="cu-rec__p">Upload an audio file from your phone after the conversation. Carry will transcribe it.</p>' +
          '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-upload">' +
            ic('folder') + 'Upload recording</button>';
      }
      else if (s === 'fileSelected' || s === 'uploadInterrupted' || s === 'uploadFailed') {
        h += fileLine(st.file, st.state === 'fileSelected' && !st.err ? 'Ready to upload' : null);
        if (st.err) h += errBlock(st.err);
        h += '<div class="cu-rec__acts">';
        if (st.err && st.err.k === 'unsupported') {
          h += '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-upload">Choose another recording</button>';
        } else if (s === 'uploadInterrupted') {
          h += '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-retry">' + ic('replay') + 'Resume upload</button>';
        } else if (s === 'uploadFailed') {
          h += '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-retry">' + ic('replay') + 'Try again</button>';
        } else {
          h += '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-go">Upload this recording</button>';
        }
        h += '</div>';
      }
      else if (s === 'uploading') {
        h += '<p class="cu-rec__p">Uploading your recording...</p>' +
          '<div class="cu-prog"><i style="width:' + st.pct + '%"></i></div>' +
          (st.slow ? '<p class="cu-rec__wait">' + ic('hist') +
            'This is slower than usual. Still uploading; you can leave this screen and come back.</p>' : '');
      }
      else if (s === 'uploaded') {
        h += '<p class="cu-rec__p">Upload complete.</p><div class="cu-prog"><i style="width:100%"></i></div>';
      }
      else if (s === 'transcribing') {
        h += '<p class="cu-rec__p">Transcribing the conversation...</p>' +
          '<div class="cu-prog"><i class="is-indet"></i></div>' +
          (st.delayed
            ? '<p class="cu-rec__wait">' + ic('hist') +
              '<b>Your recording uploaded successfully.</b> Transcription is taking longer than usual. ' +
              'You can leave this screen. We’ll keep going and it will be here when you come back.</p>'
            : '');
      }
      else if (s === 'transcriptionFailed') {
        h += fileLine(st.file, 'Uploaded');
        h += errBlock(st.err);
        h += '<div class="cu-rec__acts">' +
          (st.err && st.err.k === 'file'
            ? '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-upload">Choose another recording</button>'
            : '<button class="cu-btn cu-btn--tonal" type="button" data-act="rec-retry-tx">' + ic('replay') + 'Try transcribing again</button>') +
          '</div>';
      }
      else if (s === 'transcribed') {
        h += fileLine(st.file, 'Transcribed', true);
        h += '<div class="cu-tx">' + esc(SEED.transcript[0].s) + ': ' +
          esc(SEED.transcript[0].t.slice(0, 150)) + '...</div>';
      }

      return h + '</div>';
    }

    function fileLine(f, meta, play) {
      if (!f) return '';
      return '<div class="cu-file">' +
        '<span class="cu-file__ico">' + ic('wave') + '</span>' +
        '<span class="cu-file__t"><b>' + esc(f.n) + '</b>' +
          '<span>' + esc(f.m.split(' · ')[0]) + (meta ? ' · ' + esc(meta) : '') + '</span></span>' +
        (play ? '<span class="cu-file__play" aria-hidden="true">' + ic('play') + '</span>' : '') +
        '</div>';
    }

    /* Every conditional state renders through this. Three lines, always in
       the same order, so a reader learns the shape once. */
    function errBlock(e) {
      return '<div class="cu-fail cu-fail--' + e.k + '" role="alert">' +
        '<span class="cu-fail__ico">' + ic(e.k === 'conn' ? 'cloudx' : 'warn') + '</span>' +
        '<span class="cu-fail__b">' +
          '<b>' + esc(e.what) + '</b>' +
          '<span>' + esc(e.kept) + '</span>' +
          '<em>' + esc(e.next) + '</em>' +
        '</span></div>';
    }

    /* --- overlays ------------------------------------------------------ */

    function overlay() {
      if (st.state === 'permissionRequested') return permission();
      if (st.state === 'filePickerOpen') return picker();
      return '';
    }

    function permission() {
      return '<div class="cu-scrim" data-act="noop"></div>' +
        '<div class="cu-dialog" role="dialog" aria-modal="true" aria-labelledby="cu-perm-t" data-trap>' +
          '<span class="cu-dialog__ico">' + ic('folder') + '</span>' +
          '<h4 id="cu-perm-t">Allow Carry to access your files?</h4>' +
          '<p>Carry needs access to find your conversation recording. Only audio files will be shown. ' +
             'Carry never sees photos, documents, or other files.</p>' +
          '<div class="cu-dialog__acts">' +
            '<button class="cu-btn cu-btn--text cu-btn--auto" type="button" data-act="perm-no">Not now</button>' +
            '<button class="cu-btn cu-btn--text cu-btn--auto" type="button" data-act="perm-yes">Allow</button>' +
          '</div>' +
        '</div>';
    }

    function picker() {
      var list = files();
      return '<div class="cu-scrim" data-act="pick-close"></div>' +
        '<div class="cu-sheet" role="dialog" aria-modal="true" aria-label="Audio files" data-trap>' +
          '<span class="cu-sheet__grab" aria-hidden="true"></span>' +
          '<div class="cu-sheet__head">' + ic('wave') + '<b>Audio files</b>' +
            '<button class="cu-ico cu-ico--sm" type="button" data-act="pick-close" aria-label="Close">' + ic('close') + '</button>' +
          '</div>' +
          '<div class="cu-search">' + ic('search') + '<span>Search audio files</span></div>' +
          '<div class="cu-sheet__bar"><span>On this iPhone</span>' +
            '<span class="cu-sheet__acts">' +
              '<button class="cu-btn cu-btn--out cu-btn--auto cu-btn--sm" type="button" data-act="pick-close">Cancel</button>' +
              '<button class="cu-btn cu-btn--pill cu-btn--auto cu-btn--sm" type="button" data-act="pick-upload">Upload</button>' +
            '</span></div>' +
          '<div class="cu-sheet__list" role="listbox" aria-label="Audio files on this device">' +
            list.map(function (f, i) {
              return '<button class="cu-file cu-file--pick" type="button" role="option" ' +
                'aria-selected="' + (st.pick === i) + '" data-act="pick" data-i="' + i + '">' +
                '<span class="cu-file__ico">' + (st.pick === i ? ic('checkc') : ic('wave')) + '</span>' +
                '<span class="cu-file__t"><b>' + esc(f.n) + '</b><span>' + esc(f.m) + '</span></span></button>';
            }).join('') +
          '</div>' +
          '<p class="cu-sheet__note">Only audio files are listed. This picker is simulated; it never reaches a real device.</p>' +
        '</div>';
    }

    /* ENTER WHERE THE CONDITION LIVES: the panel's half of it.

       'audio' and 'upload' open on a chosen file, because both are facts about
       what happens once a recording is selected and the picker before them is
       preamble. 'transcribe' opens on a completed upload, because a delayed or
       failed transcript is a fact about the step after the bytes have landed.
       'match' opens on a finished transcript, because matching is a fact about
       what the model could find in one. Anything else starts at empty, which
       is the full normal demonstration. */
    function seed(stage) {
      clear();
      reset();
      if (stage === 'normal' || !stage) return;

      var list = files();
      st.granted = true;
      st.pick = 0;
      st.file = list[0];

      if (stage === 'audio' || stage === 'upload') { st.state = 'fileSelected'; return; }
      if (stage === 'transcribe') { st.state = 'uploaded'; st.pct = 100; st.needsTx = true; return; }
      if (stage === 'match') { st.state = 'transcribed'; st.pct = 100; return; }
    }

    function act(a, i) {
      if (a === 'rec-upload') { requestPermission(); return true; }
      /* Only ever sent to a seeded 'uploaded': in a run that got there the
         normal way, transcription is already scheduled. */
      if (a === 'rec-start-tx') { st.needsTx = false; transcribe(); return true; }
      if (a === 'perm-yes') { grant(true); return true; }
      if (a === 'perm-no') { grant(false); return true; }
      if (a === 'pick') { choose(i); return true; }
      if (a === 'pick-close') { st.state = st.file ? 'fileSelected' : 'empty'; o.render(); return true; }
      if (a === 'pick-upload') { st.state = 'fileSelected'; st.err = null; o.render(); upload(); return true; }
      if (a === 'rec-go') { upload(); return true; }
      if (a === 'rec-retry') { st.retriedUpload++; st.err = null; st.state = 'uploading'; o.render(); run(); return true; }
      if (a === 'rec-retry-tx') { st.retriedTx++; st.err = null; transcribe(); return true; }
      return false;
    }

    return {
      st: st, panel: panel, overlay: overlay, act: act,
      reset: reset, clear: clear, seed: seed, states: PANEL_STATES, files: files
    };
  }

  /* =====================================================================
     ARTIFACT 1: PREPARING (Clarity)

     The canonical path from welcome to a prepared conversation. Everything
     the Clarity section claims is checkable here in under a minute: add a
     suggested question and undo it, open the contextual menu, edit inline,
     move a question, delete one.
     ===================================================================== */

  function artPrepare(root) {
    var app = root.querySelector('[data-app]');
    var st, auth, snack;
    var freshT = null;

    var scenario = function () { return { conn: 'fast', auth: 'correct' }; };

    function init() {
      if (auth) auth.clear();
      st = {
        /* STRAIGHT TO THE THING BEING DEMONSTRATED. This section is about
           preparing a conversation, not about signing in, and five taps of
           authentication before the first real interaction is five taps most
           readers will not spend. The auth flow still exists. It is the
           subject of the Performance section, where it belongs. */
        view: 'prep',
        bring: SEED.bring.map(function () { return false; }),
        qs: SEED.questions.slice(),
        cats: SEED.suggested.map(function (c, i) { return { open: i === 0, taken: [] }; }),
        editing: -1, adding: false, draft: '', snack: null, undo: null, justAdded: null
      };
      clearTimeout(freshT);
      auth = makeAuth({
        scenario: scenario,
        render: render,
        say: function (m) { say(root, m); },
        done: function () { st.view = 'dash'; render(); say(root, 'Signed in. Dashboard.'); }
      });
      snack = makeSnack(root, render);
    }

    function render() {
      closeMenu(app);
      var v = st.view, h = '';

      if (v === 'welcome') {
        h = '<div class="cu-scroll"><div class="cu-welcome">' +
          '<span class="cu-mark" aria-hidden="true">' + ic('msg') + '</span>' +
          '<h3>Carry</h3>' +
          '<p>A calmer way to keep track of your care.</p>' +
          '<div class="cu-welcome__foot">' +
            '<button class="cu-btn" type="button" data-act="go-auth">Sign in</button>' +
            '<button class="cu-btn cu-btn--text" type="button" data-act="noop">Learn how Carry works</button>' +
          '</div></div></div>';
      }
      else if (v === 'auth') { h = auth.view(); }
      else if (v === 'dash') { h = dashboard(); }
      else if (v === 'prep') { h = prepare(); }

      app.innerHTML = h + snackbar(st) + '<span class="cu-live" data-live aria-live="polite"></span>';

      var f = app.querySelector('[data-field="draft"]');
      if (f && (st.editing >= 0 || st.adding)) { f.focus(); f.selectionStart = f.value.length; }
      /* Inside the device's own scroller, never the page. scrollIntoView on a
         node inside a transformed, scaled frame will happily scroll the whole
         document to find it, which is how adding a question used to throw the
         reader back to the top of the case study. */
      var fresh = app.querySelector('[data-scroll-to]');
      if (fresh) {
        var pane = app.querySelector('.cu-scroll');
        if (pane) {
          var top = fresh.offsetTop - pane.offsetTop - 12;
          pane.scrollTo({ top: Math.max(0, top), behavior: reduced.matches ? 'auto' : 'smooth' });
        }
      }
    }

    function dashboard() {
      return '<div class="cu-scroll">' +
        '<div class="cu-greet"><b>Good morning, ' + esc(SEED.who) + '</b>' +
          '<span class="cu-avatar">' + esc(SEED.initials) + '</span></div>' +

        '<div class="cu-card cu-card--tint">' +
          '<p class="cu-label">Next conversation</p>' +
          '<h4 class="cu-card__t">' + esc(SEED.title) + '</h4>' +
          '<p class="cu-card__m">' + esc(SEED.when) + '</p>' +
          '<p class="cu-card__d">' + esc(SEED.reason) + '</p>' +
          '<button class="cu-btn" type="button" data-act="go-prep">Prepare for the conversation</button>' +
          '<button class="cu-btn cu-btn--text" type="button" data-act="noop">Add this to my calendar</button>' +
        '</div>' +

        '<div class="cu-sec"><b>Your journey</b></div>' +
        '<div class="cu-journey">' +
          '<span class="cu-journey__line"></span>' +
          '<span class="cu-journey__now">Now</span>' +
          SEED.journey.map(function (j, i) {
            return '<span class="cu-journey__stop" style="left:' + (i ? 74 : 26) + '%">' +
              '<i data-k="' + j.k + '"></i><b>' + esc(j.lab) + '</b><span>' + esc(j.d) + '</span></span>';
          }).join('') +
        '</div>' +

        '<div class="cu-sec"><b>Recent conversations</b>' +
          '<button class="cu-btn cu-btn--text cu-btn--auto" type="button" data-act="noop">See all</button></div>' +
        '<div class="cu-card cu-card--list">' + SEED.recent.map(function (c) {
          return '<span class="cu-item"><span class="cu-item__ico">' + ic('msg') + '</span>' +
            '<span class="cu-item__t"><b>' + esc(c.t) + '</b><span>' + esc(c.d) + '</span></span>' +
            '<svg class="cu-item__go" viewBox="0 0 24 24" aria-hidden="true">' + ICON.right + '</svg></span>';
        }).join('') + '</div>' +

        '<div class="cu-sec"><b>Follow-ups</b><span>' +
          SEED.dashFollowups.filter(function (f) { return f.done; }).length + ' of ' +
          SEED.dashFollowups.length + ' done</span></div>' +
        '<div class="cu-card cu-card--list">' + SEED.dashFollowups.map(function (f, i) {
          return checkRow(f.t, f.done, 'noop', i, { readonly: true });
        }).join('') + '</div>' +

        '<div class="cu-quick">' +
          [['pluso', 'Add', 'appointment'], ['hist', 'All', 'conversations'],
           ['bulb', 'Resources', ''], ['gear', 'Settings', '']].map(function (q) {
            return '<span class="cu-quick__c">' + ic(q[0]) + '<b>' + q[1] +
              (q[2] ? '<br>' + q[2] : '') + '</b></span>';
          }).join('') +
        '</div><div class="cu-pad"></div></div>';
    }

    function prepare() {
      var checked = st.bring.filter(Boolean).length;
      var totalSugg = SEED.suggested.reduce(function (n, c) { return n + c.qs.length; }, 0);

      /* SUGGESTIONS FIRST, THEN THE PATIENT'S OWN LIST, THEN THE CHECKLIST.
         The order follows what somebody does here: browse what they could ask,
         watch it land in their list, and only then think about the day itself.
         With the library above the list, a question that arrives at the top of
         "My questions" appears just below where it was tapped. */
      var suggested =
        '<div class="cu-card"><div class="cu-sec"><b>' + ic('sparkle') + 'Suggested questions</b>' +
          '<span>' + totalSugg + ' questions</span></div>' +
          SEED.suggested.map(function (c, ci) {
            var sc = st.cats[ci];
            return '<div class="cu-cat">' +
              '<button class="cu-cat__h" type="button" data-act="cat" data-i="' + ci + '" ' +
                'aria-expanded="' + (sc.open ? 'true' : 'false') + '">' +
                '<span><b>' + esc(c.name) + '</b><span>' + c.qs.length + ' questions, ' +
                  sc.taken.length + ' added</span></span>' +
                '<span class="cu-ico cu-ico--sm cu-chev" data-open="' + (sc.open ? 1 : 0) + '" aria-hidden="true">' +
                  ic('downc') + '</span></button>' +
              (sc.open
                ? c.qs.map(function (q, qi) {
                    var on = sc.taken.indexOf(qi) >= 0;
                    return '<button class="cu-sug" type="button" data-act="sugg" data-c="' + ci +
                      '" data-i="' + qi + '" data-on="' + (on ? 1 : 0) + '"' + (on ? ' disabled' : '') +
                      ' aria-label="' + (on ? 'Added: ' : 'Add: ') + esc(q) + '">' +
                      '<span class="cu-sug__t">' + esc(q) + '</span>' +
                      '<span class="cu-sug__add">' + ic(on ? 'checkc' : 'plus') + '</span></button>';
                  }).join('')
                : '') +
            '</div>';
          }).join('') +
          '<p class="cu-hint">Tap any question to add it to your list.</p>' +
        '</div>';

      var mine =
        '<div class="cu-card" data-scroll="q"><div class="cu-sec"><b>My questions</b>' +
          '<span>' + st.qs.length + ' prepared</span></div>' +
          st.qs.map(function (q, i) {
            if (st.editing === i) return editRow(st.draft, q);
            var fresh = st.justAdded === q;
            return '<div class="cu-qwrap"' + (fresh ? ' data-fresh="1"' : '') +
                     (fresh ? ' data-scroll-to="1"' : '') + '>' +
              (fresh ? '<p class="cu-fresh">' + ic('check') + 'Just added</p>' : '') +
              questionRow({ q: q, i: i, as: 'div' }) +
            '</div>';
          }).join('') +
          (st.adding
            ? '<div class="cu-edit">' +
                '<span class="cu-ico cu-ico--sm cu-ico--mute" aria-hidden="true">' + ic('plus') + '</span>' +
                '<textarea class="cu-input" rows="2" data-field="draft" placeholder="What do you want to ask?" ' +
                  'aria-label="New question">' + esc(st.draft) + '</textarea>' +
                '<span class="cu-edit__acts">' +
                  '<button class="cu-ico cu-ico--sm" type="button" data-act="add-save" aria-label="Add question"' +
                    (st.draft.trim() ? '' : ' disabled') + '>' + ic('check') + '</button>' +
                  '<button class="cu-ico cu-ico--sm" type="button" data-act="add-cancel" aria-label="Cancel">' + ic('close') + '</button>' +
                '</span></div>'
            : '<button class="cu-row cu-row--add" type="button" data-act="add-open">' +
              '<span class="cu-row__ico">' + ic('plus') + '</span>' +
              '<span class="cu-row__t">Add your own question</span></button>') +
        '</div>';

      var bring =
        '<div class="cu-card"><div class="cu-sec"><b>Things to bring</b>' +
          '<span>' + checked + ' of ' + SEED.bring.length + ' checked</span></div>' +
          SEED.bring.map(function (b, i) { return checkRow(b, st.bring[i], 'bring', i); }).join('') +
          '<p class="cu-hint">Check items off as you gather them.</p>' +
        '</div>';

      return appBar(SEED.title, SEED.whenShort, { back: 'go-dash', trail: 'gear' }) +
        '<div class="cu-scroll">' + suggested + mine + bring +
        '<div class="cu-pad"></div></div>' +
        actionBar('Start the conversation', 'noop');
    }

    /* --- events -------------------------------------------------------- */

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act');
      var i = +b.getAttribute('data-i');
      var c = +b.getAttribute('data-c');
      if (a !== 'noop') used(root);

      if (a === 'reset') { init(); render(); say(root, 'Reset.'); return; }
      if (a === 'noop') return;

      if (st.view === 'auth' && auth.act(a)) return;

      if (a === 'go-auth') { st.view = 'auth'; render(); return; }
      if (a === 'auth-welcome') { st.view = 'welcome'; auth.reset(); render(); return; }
      if (a === 'go-dash') { st.view = 'dash'; render(); return; }
      if (a === 'go-prep') { st.view = 'prep'; render(); say(root, 'Preparing for the conversation.'); return; }

      if (a === 'bring') {
        st.bring[i] = !st.bring[i]; render();
        say(root, st.bring.filter(Boolean).length + ' of ' + SEED.bring.length + ' checked');
        return;
      }

      if (a === 'cat') { st.cats[i].open = !st.cats[i].open; render(); return; }

      if (a === 'sugg') {
        var q = SEED.suggested[c].qs[i];
        st.cats[c].taken.push(i);
        /* TOP OF THE LIST, NOT THE BOTTOM. A question added to the end of six
           others is a question nobody sees arrive. */
        st.qs.unshift(q);
        st.justAdded = q;
        st.undo = { c: c, i: i, q: q };
        snack(st, 'Added to your questions', true);
        render();
        say(root, 'Added to your questions: ' + q);
        clearTimeout(freshT);
        freshT = setTimeout(function () {
          if (st.justAdded !== q) return;
          st.justAdded = null; render();
        }, ms(2600));
        return;
      }

      if (a === 'undo') {
        if (!st.undo) return;
        var u = st.undo;
        var at = st.cats[u.c].taken.indexOf(u.i);
        if (at >= 0) st.cats[u.c].taken.splice(at, 1);
        var qi = st.qs.indexOf(u.q);
        if (qi >= 0) st.qs.splice(qi, 1);
        st.undo = null;
        st.justAdded = null;
        snack(st, null);
        render();
        say(root, 'Removed again.');
        return;
      }

      if (a === 'add-open') { st.adding = true; st.draft = ''; st.editing = -1; render(); return; }
      if (a === 'add-cancel') { st.adding = false; st.draft = ''; render(); return; }
      if (a === 'add-save') {
        var t = st.draft.trim();
        if (!t) return;
        st.qs.push(t); st.adding = false; st.draft = ''; render();
        say(root, 'Question added. ' + st.qs.length + ' prepared.');
        return;
      }

      if (a === 'edit-cancel') { st.editing = -1; st.draft = ''; render(); return; }
      if (a === 'edit-save') {
        var nt = st.draft.trim();
        if (!nt || st.editing < 0) return;
        st.qs[st.editing] = nt;
        st.editing = -1; st.draft = '';
        snack(st, 'Question updated', false);
        render();
        say(root, 'Question updated.');
        return;
      }

      if (a === 'menu') {
        var qq = st.qs[i];
        openMenu(app, b, [
          { id: 'edit', icon: 'pencil', label: 'Edit question' },
          { id: 'top', icon: 'up', label: 'Move to top', off: i === 0 },
          { id: 'bottom', icon: 'down', label: 'Move to bottom', off: i === st.qs.length - 1 },
          { id: 'del', icon: 'trash', label: 'Delete question', danger: true }
        ], function (id) {
          if (id === 'edit') { st.editing = i; st.draft = qq; st.adding = false; }
          else if (id === 'top') { st.qs.splice(i, 1); st.qs.unshift(qq); snack(st, 'Question moved'); say(root, 'Moved to top.'); }
          else if (id === 'bottom') { st.qs.splice(i, 1); st.qs.push(qq); snack(st, 'Question moved'); say(root, 'Moved to bottom.'); }
          else if (id === 'del') { st.qs.splice(i, 1); snack(st, 'Question deleted'); say(root, 'Question deleted. ' + st.qs.length + ' prepared.'); }
          render();
        });
        return;
      }
    });

    root.addEventListener('input', function (e) {
      var f = e.target.closest('[data-field]');
      if (!f || !root.contains(f)) return;
      var k = f.getAttribute('data-field');
      if (k === 'draft') {
        st.draft = f.value;
        var save = app.querySelector('[data-act="edit-save"], [data-act="add-save"]');
        if (save) save.disabled = !st.draft.trim();   /* no re-render: keeps the caret */
        return;
      }
      auth.field(k, f.value);
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenu(app); return; }
      if (e.key !== 'Enter') return;
      var f = e.target.closest('[data-field]');
      if (!f) return;
      if (f.tagName === 'INPUT') {
        e.preventDefault();
        var go = app.querySelector('[data-act="auth-send"], [data-act="auth-verify"]');
        if (go && !go.disabled) go.click();
      } else if (!e.shiftKey) {
        e.preventDefault();
        var s = app.querySelector('[data-act="edit-save"], [data-act="add-save"]');
        if (s && !s.disabled) s.click();
      }
    });

    init(); render();
  }

  /* =====================================================================
     ARTIFACT 2: WIDTHS (Clarity)

     The same QuestionRow at 375, 390 and 440, with the same long question
     in it. Nothing is truncated at any width; the row's height is what
     changes, and the number under each frame is measured from the DOM
     rather than written into the copy and hoped to still be true.
     ===================================================================== */

  /* Real devices, so the frame is a real screen rather than a crop of one:
     the height is the device's own, not a number that happened to fit. */
  /* THREE REAL VIEWPORTS, NAMED ACCURATELY.

     The old set was "375pt iPhone SE", "390pt iPhone 14/15/16" and "440pt
     iPhone Pro Max", and two of those three were wrong: 390 x 844 is the 13,
     14 and 15's non-Pro predecessor rather than the 15 or 16, and there has
     never been a 440pt Pro Max. A comparison whose whole claim is "these are
     real screens at their real heights" cannot get the screens wrong.

     The third one is Android now rather than a fourth iPhone, because the
     argument is that ONE rule set adapts, and a row of iPhones only proves it
     adapts across iPhones. It is labelled as a reference viewport rather than
     as a handset, since 412 x 915 is the density-independent size a great many
     Android devices report and not the badge on any particular one. */
  var WIDTHS = [
    { w: 375, h: 667, unit: 'pt', dev: 'se',      name: 'iPhone SE (4.7-inch)' },
    { w: 393, h: 852, unit: 'pt', dev: 'ios',     name: 'iPhone 15 / 16' },
    { w: 412, h: 915, unit: 'px', dev: 'android', name: 'Android reference viewport' }
  ];

  /* The rules the three of them share, stated once. They are read off the
     stylesheet rather than written here as decoration: --cu-row is 56, .cu-q
     pads 16 top and bottom, and every control in the row clears 44. */
  var SHARED_RULES = '56 min row &middot; 16 vertical padding &middot; 44 minimum touch target';

  /* Chosen so the comparison actually shows something. The middle one is the
     documented case: two lines at 375, one line at 440. The third is longer
     than any width can take in one line, and the point there is that it is
     still shown in full at all three. */
  var SAMPLES = [
    ['One line at 440', 'Has anything changed since my last test?'],
    ['Three lines, then two', 'How accurate is this test, and what’s the chance of an inconclusive result?'],
    ['Wraps at every width', SEED.longQ]
  ];

  function artWidths(root) {
    var wrap = root.querySelector('[data-widths]');
    var st = { text: SAMPLES[0][1], only: 'all' };
    var field = root.querySelector('[data-field="q"]');
    if (field) field.value = st.text;

    /* Below this there is no room for a side-by-side comparison, so the
       control stops meaning "which of the three to highlight" and starts
       meaning "which device am I looking at". "All" is hidden at this width
       rather than left as an option that produces three unreadable slivers. */
    var side = window.matchMedia('(min-width: 1100px)');
    function effectiveOnly() {
      return (!side.matches && st.only === 'all') ? '393' : st.only;
    }

    function render(keepCaret) {
      var caret = null;
      if (keepCaret) {
        var cur = root.querySelector('[data-field="q"]');
        if (cur) caret = cur.selectionStart;
      }

      /* ONE SCREEN AT A TIME ON A PHONE. Three frames side by side is a
         comparison you can only make on a desk. On a phone each one is a
         third of a third and none of them is a screen any more, so the
         width control stops being a filter over a row and becomes the
         choice of which device you are looking at. */
      var only = effectiveOnly();
      var single = only !== 'all';
      var list = single
        ? WIDTHS.filter(function (d) { return String(d.w) === only; })
        : WIDTHS;

      wrap.setAttribute('data-single', single ? '1' : '0');

      wrap.innerHTML = list.map(function (d) {
        return '<figure class="cu-w">' +
          '<figcaption class="cu-w__cap"><b>' + d.w + ' &times; ' + d.h + ' ' + d.unit + '</b>' +
            '<span>' + esc(d.name) + '</span></figcaption>' +
          '<div class="cu-w__fit" data-dev="' + d.dev + '" data-wfit="' + d.w + '" data-wh="' + d.h + '">' +
            '<div class="cu-app cu-w__app" data-dev="' + d.dev + '" style="--cu-w:' + d.w + 'px;height:' + d.h + 'px">' +
              appBar(SEED.title, SEED.whenShort, { back: 'noop', trail: 'gear' }) +
              '<div class="cu-scroll">' +
                /* A REAL SCREEN HAS CONTENT ON IT. Three rows in a 956pt frame
                   left most of the device empty, which read as a broken
                   prototype rather than as a tall phone. This is the actual
                   preparation screen, so the frame shows what the device would
                   show and the row being measured sits in its real context. */
                '<div class="cu-card"><div class="cu-sec"><b>Things to bring</b>' +
                  '<span>2 of 6 checked</span></div>' +
                  SEED.bring.slice(0, 4).map(function (t, k) {
                    return checkRow(t, k < 2, 'noop', k, { readonly: true });
                  }).join('') +
                '</div>' +
                '<div class="cu-card"><div class="cu-sec"><b>My questions</b><span>6 prepared</span></div>' +
                  '<div class="cu-q" data-measure="' + d.w + '">' +
                    '<span class="cu-q__t">' + esc(st.text || ' ') + '</span>' +
                    '<span class="cu-q__tools">' +
                      '<span class="cu-ico cu-ico--sm cu-ico--mute">' + ic('drag') + '</span>' +
                      '<span class="cu-ico cu-ico--sm">' + ic('kebab') + '</span></span></div>' +
                  questionRow({ q: SEED.questions[1], i: 1, as: 'div' }) +
                  questionRow({ q: SEED.questions[2], i: 2, as: 'div' }) +
                  questionRow({ q: SEED.questions[3], i: 3, as: 'div' }) +
                  questionRow({ q: SEED.questions[5], i: 4, as: 'div' }) +
                  '<button class="cu-row cu-row--add" type="button" data-act="noop">' +
                    '<span class="cu-row__ico">' + ic('plus') + '</span>' +
                    '<span class="cu-row__t">Add your own question</span></button>' +
                '</div>' +
                '<div class="cu-card"><div class="cu-sec"><b>' + ic('sparkle') + 'Suggested questions</b>' +
                  '<span>17 questions</span></div>' +
                  '<p class="cu-hint">Tap any question to add it to your list.</p>' +
                '</div>' +
                '<div class="cu-pad"></div>' +
              '</div>' +
              '<div class="cu-foot"><button class="cu-btn" type="button" data-act="noop">Start the conversation</button></div>' +
            '</div>' +
          '</div>' +
          /* THE CAPTION DESCRIBES THE SYSTEM, NOT THE DEVICE.

             It used to read "Row 80pt · button 343pt wide", which is three
             different numbers on three screens and reads as three separately
             tuned layouts. The opposite of what this is here to show. The
             rules are identical and stated identically; the only number that
             differs is the one being measured, and it differs because the text
             wrapped, which is the point. */
          '<p class="cu-w__read"><span class="cu-w__rule">' + SHARED_RULES + '</span>' +
            '<span class="cu-w__meas">This row: <b data-h="' + d.w + '">56</b></span></p>' +
        '</figure>';
      }).join('');

      fitWidths();
      measure();
      if (caret !== null) {
        var f = root.querySelector('[data-field="q"]');
        if (f) { f.focus(); f.selectionStart = f.selectionEnd = caret; }
      }
    }

    function measure() {
      WIDTHS.forEach(function (d) {
        var row = wrap.querySelector('[data-measure="' + d.w + '"]');
        var out = wrap.querySelector('[data-h="' + d.w + '"]');
        if (!row || !out) return;
        /* clientHeight, not getBoundingClientRect: it reports layout pixels
           (so the display transform does not have to be divided back out) and
           it excludes the 1px separator, which belongs to the list rather
           than to the row. What comes out is the component's own height. */
        out.textContent = row.clientHeight;
      });
    }

    /* ONE SCALE FOR ALL THREE. Fitting each frame to its own column would
       render 375 and 440 at the same on-screen width, which is the exact
       thing this artifact exists to show. So the three share a single scale
       and keep their true relative widths: the 375 frame is visibly narrower
       than the 440 one, because it is. Scaled, never reflowed, reflowing
       would show a layout the product does not have. */
    var GAP = 16;
    var fitting = false;   /* the clear-then-set below must not re-enter */

    /* One shared scale when the three sit together, so 375 really is narrower
       than 440 on screen. When one device is shown on its own it simply fits
       the column, because there is nothing left to compare it against and a
       shrunken lone phone is just small. */
    function fitWidths() {
      var boxes = wrap.querySelectorAll('[data-wfit]');
      if (!boxes.length) return;

      /* MEASURE THE ROOM, NOT THE FURNITURE.

         The three frames are laid out in max-content columns and their widths
         are written here as pixels, which means asking the row how wide it is
         while they are still in it is asking the frames how wide they made
         themselves. Whatever they answered last time is what they answer for
         ever, and when this first ran inside a closed accordion, the answer
         it kept was a 1,158px row inside a 720px window, with the whole case
         study scrolling sideways behind it.

         So the frames are emptied of width first. With nothing pushing, the
         row collapses to the width its column actually has, that is read, and
         only then are the frames given a size again. Reading clientWidth
         between the two forces the layout in between, which is the point. */
      if (fitting) return;
      fitting = true;

      var b0;
      for (b0 = 0; b0 < boxes.length; b0++) {
        boxes[b0].style.width = '';
        boxes[b0].style.height = '';
      }

      var avail = wrap.clientWidth;
      if (!avail) { fitting = false; return; }

      var single = boxes.length === 1;
      var s;

      if (single) {
        var w = +boxes[0].getAttribute('data-wfit') + 26;
        s = Math.min(1, avail / w);
      } else {
        /* Each chassis is wider than the screen it holds, so the three of them
           need the bezels counted or the outer two get shaved. */
        var sum = 0;
        for (var j = 0; j < boxes.length; j++) sum += +boxes[j].getAttribute('data-wfit') + 26;
        s = Math.min(1, (avail - GAP * (boxes.length - 1)) / sum);
      }

      for (var k = 0; k < boxes.length; k++) {
        var box = boxes[k];
        var bw = +box.getAttribute('data-wfit');
        var bh = +box.getAttribute('data-wh');
        box.style.setProperty('--cu-scale', s);
        box.style.width = Math.round(bw * s) + 'px';
        box.style.height = Math.round(bh * s) + 'px';
      }

      fitting = false;
    }

    function syncOnly() {
      var on = effectiveOnly();
      var btns = root.querySelectorAll('[data-act="only"]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-w') === on ? 'true' : 'false');
      }
    }

    if (side.addEventListener) {
      side.addEventListener('change', function () { syncOnly(); render(); });
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act');
      if (a === 'noop') return;
      used(root);
      if (a === 'sample') { st.text = SAMPLES[+b.getAttribute('data-i')][1]; syncField(); render(); return; }
      if (a === 'only') {
        st.only = b.getAttribute('data-w');
        syncOnly();
        render();
        say(root, effectiveOnly() === 'all' ? 'Showing all three widths.' : 'Showing ' + effectiveOnly() + ' points.');
        return;
      }
    });

    function syncField() {
      var f = root.querySelector('[data-field="q"]');
      if (f) f.value = st.text;
    }

    root.addEventListener('input', function (e) {
      var f = e.target.closest('[data-field="q"]');
      if (!f) return;
      used(root);
      st.text = f.value;
      var rows = wrap.querySelectorAll('[data-measure] .cu-q__t');
      for (var i = 0; i < rows.length; i++) rows[i].textContent = st.text || ' ';
      measure();
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { fitWidths(); measure(); }).observe(wrap);
    } else {
      window.addEventListener('resize', function () { fitWidths(); measure(); });
    }

    syncOnly();
    render();
  }

  /* =====================================================================
     ARTIFACT 3: MATCHING (Trust)

     The Questions tab after transcription. Four states per question:
     unanswered, matched, edited, dismissed. A match is an excerpt with a
     provenance badge and a route to the transcript it came from. A question
     with no defensible match stays unanswered, and says so.
     ===================================================================== */

  function artMatch(root) {
    var app = root.querySelector('[data-app]');
    var st, snack;

    function init() {
      st = {
        tab: 'q', open: -1, tx: -1, editing: -1, draft: '',
        qs: SEED.questions.map(function (q, i) {
          var m = SEED.matched[i];
          return {
            q: q,
            state: m ? 'matched' : 'unanswered',
            quote: m ? m.quote : null,
            at: m ? m.at : null,
            check: !!m
          };
        }),
        snack: null, undo: null
      };
      snack = makeSnack(root, render);
    }

    function render() {
      closeMenu(app);
      var answered = st.qs.filter(function (q) { return q.state === 'matched' || q.state === 'edited'; }).length;

      app.innerHTML =
        appBar(SEED.title, SEED.today, { back: 'noop', trail: 'kebab' }) +
        '<div class="cu-scroll">' +
          '<div class="cu-rec">' +
            '<b class="cu-rec__h">Your recording</b>' +
            '<div class="cu-file">' +
              '<span class="cu-file__ico">' + ic('wave') + '</span>' +
              '<span class="cu-file__t"><b>' + esc(fileMain().n) + '</b><span>12:34 · Transcribed</span></span>' +
              '<span class="cu-file__play" aria-hidden="true">' + ic('play') + '</span>' +
            '</div>' +
          '</div>' +
          tabs(st.tab, ['Questions', 'Notes', 'Follow-ups']) +
          '<div class="cu-card cu-card--tabbed">' +
            '<div class="cu-sec"><b>Your questions</b><span>' + answered + ' of ' + st.qs.length + ' matched</span></div>' +
            st.qs.map(qBlock).join('') +
          '</div>' +
          '<div class="cu-pad"></div>' +
        '</div>' +
        (st.tx >= 0 ? transcriptSheet() : '') +
        actionBar('Save session', 'noop') +
        snackbar(st) +
        '<span class="cu-live" data-live aria-live="polite"></span>';

      var f = app.querySelector('[data-field="draft"]');
      if (f) { f.focus(); f.selectionStart = f.value.length; }
    }

    function tabs(on, names) {
      return '<div class="cu-tabs" role="tablist">' + names.map(function (n, i) {
        var id = ['q', 'n', 'f'][i];
        return '<button class="cu-tab" type="button" role="tab" aria-selected="' + (on === id) +
          '" data-act="tab" data-t="' + id + '">' + n + '</button>';
      }).join('') + '</div>';
    }

    function qBlock(q, i) {
      var open = st.open === i;
      var badge = '';
      if (q.state === 'matched') badge = '<span class="cu-badge">' + ic('sparkle') + 'Matched from recording</span>';
      if (q.state === 'edited') badge = '<span class="cu-badge cu-badge--edit">Edited</span>';

      var head = '<div class="cu-qm__head">' +
        '<span class="cu-box"' + (q.check ? ' data-on="1"' : '') + '>' + ic('check') + '</span>' +
        '<span class="cu-qm__t">' + esc(q.q) + '</span>' +
        '</div>';

      var body = '';
      if (q.state === 'unanswered') {
        body = '<p class="cu-none">Not answered during this conversation.</p>';
      } else if (st.editing === i) {
        body = '<div class="cu-qm__meta">' + badge + '</div>' +
          '<div class="cu-edit cu-edit--wide">' +
            '<textarea class="cu-input" rows="4" data-field="draft" aria-label="Edit the matched excerpt">' + esc(st.draft) + '</textarea>' +
            '<span class="cu-edit__acts">' +
              '<button class="cu-ico cu-ico--sm" type="button" data-act="m-save" data-i="' + i + '" aria-label="Confirm">' + ic('check') + '</button>' +
              '<button class="cu-ico cu-ico--sm" type="button" data-act="m-cancel" aria-label="Cancel">' + ic('close') + '</button>' +
            '</span></div>';
      } else {
        body =
          '<div class="cu-qm__meta">' + badge +
            '<button class="cu-ico cu-ico--sm" type="button" data-act="dismiss" data-i="' + i + '" ' +
              'aria-label="Dismiss this match">' + ic('close') + '</button>' +
          '</div>' +
          '<p class="cu-label cu-label--said">What they said</p>' +
          '<blockquote class="cu-said">' + esc(q.quote) + '</blockquote>' +
          '<div class="cu-qm__acts">' +
            '<button class="cu-btn cu-btn--text cu-btn--auto cu-btn--sm" type="button" data-act="see-tx" data-i="' + i + '" ' +
              'aria-expanded="' + (open ? 'true' : 'false') + '">' +
              (q.at ? 'View transcript' : 'View transcript') + '</button>' +
            (q.state === 'matched' || q.state === 'edited'
              ? '<button class="cu-btn cu-btn--text cu-btn--auto cu-btn--sm" type="button" data-act="m-edit" data-i="' + i + '">Edit</button>'
              : '') +
          '</div>';
      }

      return '<div class="cu-qm" data-state="' + q.state + '">' + head + body + '</div>';
    }

    /* The transcript supports verification without taking over. It arrives
       as a sheet over the list, with the matched line marked, and it goes
       away again: the patient's own questions stay the primary view. */
    function transcriptSheet() {
      var i = st.tx;
      var q = st.qs[i];
      return '<div class="cu-scrim" data-act="tx-close"></div>' +
        '<div class="cu-sheet cu-sheet--tall" role="dialog" aria-modal="true" aria-label="Transcript" data-trap>' +
          '<span class="cu-sheet__grab" aria-hidden="true"></span>' +
          '<div class="cu-sheet__head">' + ic('msg') + '<b>Transcript</b>' +
            '<button class="cu-ico cu-ico--sm" type="button" data-act="tx-close" aria-label="Hide transcript">' + ic('close') + '</button>' +
          '</div>' +
          '<p class="cu-sheet__q">' + esc(q.q) + '</p>' +
          '<div class="cu-sheet__list cu-sheet__list--tx">' +
            SEED.transcript.map(function (l) {
              var hit = l.m === i;
              return '<p class="cu-line"' + (hit ? ' data-hit="1"' : '') + '>' +
                '<b>' + esc(l.s) + '</b><i>' + l.at + '</i><br>' + esc(l.t) + '</p>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (a !== 'noop') used(root);

      if (a === 'reset') { init(); render(); say(root, 'Reset.'); return; }
      if (a === 'noop') return;

      if (a === 'tab') { st.tab = b.getAttribute('data-t'); render(); return; }

      if (a === 'see-tx') {
        st.tx = i; render();
        var hit = app.querySelector('[data-hit]');
        if (hit) hit.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
        say(root, 'Transcript open, at the matched line.');
        return;
      }
      if (a === 'tx-close') { st.tx = -1; render(); return; }

      if (a === 'dismiss') {
        var was = st.qs[i];
        st.undo = { i: i, prev: { state: was.state, quote: was.quote, at: was.at, check: was.check } };
        st.qs[i] = { q: was.q, state: 'unanswered', quote: null, at: null, check: false };
        snack(st, 'Match dismissed', true);
        render();
        say(root, 'Match dismissed. It is no longer shown for this question.');
        return;
      }
      if (a === 'undo') {
        if (!st.undo) return;
        var u = st.undo;
        st.qs[u.i] = { q: st.qs[u.i].q, state: u.prev.state, quote: u.prev.quote, at: u.prev.at, check: u.prev.check };
        st.undo = null; snack(st, null); render();
        say(root, 'Match restored.');
        return;
      }

      if (a === 'm-edit') { st.editing = i; st.draft = st.qs[i].quote; render(); return; }
      if (a === 'm-cancel') { st.editing = -1; st.draft = ''; render(); return; }
      if (a === 'm-save') {
        var t = st.draft.trim();
        if (!t) return;
        st.qs[i].quote = t;
        st.qs[i].state = 'edited';
        st.editing = -1; st.draft = '';
        snack(st, 'Edited by you');
        render();
        say(root, 'Edited. This is no longer a direct excerpt, and the badge says so.');
        return;
      }
    });

    root.addEventListener('input', function (e) {
      var f = e.target.closest('[data-field="draft"]');
      if (!f) return;
      st.draft = f.value;
    });

    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (st.tx >= 0) { st.tx = -1; render(); }
    });

    init(); render();
  }

  /* =====================================================================
     ARTIFACT 4: PERMISSION AND UPLOAD (Trust)

     The recording panel on the happy path, from the default state through
     the permission dialog and the picker to a transcript. Carry never
     starts a recording, so there is no record button to find.
     ===================================================================== */

  function artPermit(root) {
    var app = root.querySelector('[data-app]');
    var panel;

    var scenario = function () {
      return { conn: 'fast', audio: 'valid', upload: 'success', transcribe: 'normal', match: 'full' };
    };

    function init() {
      if (panel) panel.clear();
      panel = makePanel({
        scenario: scenario,
        render: render,
        say: function (m) { say(root, m); }
      });
    }

    function render() {
      app.innerHTML =
        appBar(SEED.title, SEED.today, { back: 'noop', trail: 'kebab' }) +
        '<div class="cu-scroll">' +
          panel.panel() +
          '<div class="cu-tabs" role="tablist">' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="true">Questions</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Notes</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Follow-ups</button>' +
          '</div>' +
          '<div class="cu-card cu-card--tabbed">' +
            SEED.questions.slice(0, 4).map(function (q, i) {
              return questionRow({ q: q, i: i, as: 'div', check: false, drag: false, menu: false, tools: false });
            }).join('') +
          '</div>' +
          '<div class="cu-pad"></div>' +
        '</div>' +
        panel.overlay() +
        actionBar('Save session', 'noop') +
        '<span class="cu-live" data-live aria-live="polite"></span>';

      stateStrip(root, panel.states, panel.st.state);
      trap(app);
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (a !== 'noop') used(root);
      if (a === 'reset') { init(); render(); say(root, 'Reset.'); return; }
      if (a === 'noop') return;
      panel.act(a, i);
    });

    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (panel.st.state === 'permissionRequested') panel.act('perm-no');
      else if (panel.st.state === 'filePickerOpen') panel.act('pick-close');
    });

    init(); render();
  }

  /* A named-state readout beside a machine. Not decoration: it is how the
     reader knows the failure they are looking at is a state of the real
     component rather than a different screen. */
  /* The machines are named in code the way code is named. A reader should see
     what is happening, not the identifier it happens under. */
  var STATE_WORDS = {
    idle: 'Ready', phoneEntered: 'Sending code', codeSent: 'Code sent',
    verifying: 'Checking', authenticated: 'Signing in',
    codeIncorrect: 'Wrong code', codeExpired: 'Code expired',
    connectionError: 'No connection',
    empty: 'No recording', permissionRequested: 'Asking permission',
    filePickerOpen: 'Choosing a file', fileSelected: 'File selected',
    uploading: 'Uploading', uploaded: 'Uploaded',
    uploadInterrupted: 'Connection lost', uploadFailed: 'Upload failed',
    transcribing: 'Transcribing', transcriptionDelayed: 'Taking longer',
    transcriptionFailed: 'Transcription failed', transcribed: 'Ready to review'
  };
  function words(k) { return STATE_WORDS[k] || k; }

  function stateStrip(root, states, on) {
    var strip = root.querySelector('[data-strip]');
    if (!strip) return;
    var at = states.indexOf(on);
    strip.innerHTML = states.map(function (n, i) {
      return '<li class="cu-state" data-on="' + (n === on ? 1 : 0) + '" data-done="' +
        (at >= 0 && i < at ? 1 : 0) + '">' + words(n) + '</li>';
    }).join('') +
    (at < 0 ? '<li class="cu-state cu-state--off" data-on="1">' + words(on) + '</li>' : '');
  }

  /* Keep tab focus inside a dialog while one is open. */
  function trap(app) {
    var box = app.querySelector('[data-trap]');
    if (!box) return;
    var f = box.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])');
    if (f.length) f[0].focus();
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* =====================================================================
     ARTIFACT 5, CAPTURE AND REVIEW (Trust)

     One conversation, two interfaces. Switching does not swap a screenshot:
     the same data renders with capture affordances present or absent.
     ===================================================================== */

  function artModes(root) {
    var app = root.querySelector('[data-app]');
    var st;

    function init() {
      st = {
        mode: 'capture', tab: 'q', open: -1,
        checks: SEED.questions.map(function (_, i) { return !!SEED.matched[i]; }),
        fups: SEED.followups.map(function (f) { return f.done; }),
        txOpen: false
      };
    }

    function render() {
      closeMenu(app);
      var live = st.mode === 'capture';

      app.innerHTML =
        appBar(SEED.title, live ? SEED.today : 'FRIDAY, FEBRUARY 14, 2025',
               { back: 'noop', trail: live ? 'kebab' : 'gear' }) +

        '<div class="cu-scroll">' +
          '<div class="cu-rec">' +
            '<b class="cu-rec__h">Your recording</b>' +
            '<div class="cu-file">' +
              '<span class="cu-file__ico">' + ic('wave') + '</span>' +
              '<span class="cu-file__t"><b>' + esc(fileMain().n) + '</b><span>12:34 · Transcribed</span></span>' +
              '<span class="cu-file__play" aria-hidden="true">' + ic('play') + '</span>' +
            '</div>' +
            (live ? '' :
              '<button class="cu-disclose" type="button" data-act="tx" aria-expanded="' + st.txOpen + '">' +
                (st.txOpen ? 'Hide transcript' : 'View transcript') +
                '<span class="cu-ico cu-ico--sm cu-chev" data-open="' + (st.txOpen ? 1 : 0) + '">' + ic('downc') + '</span>' +
              '</button>' +
              (st.txOpen ? '<div class="cu-tx cu-tx--scroll">' +
                SEED.transcript.map(function (l) {
                  return '<p><b>' + esc(l.s) + ':</b> ' + esc(l.t) + '</p>';
                }).join('') + '</div>' : '')) +
          '</div>' +

          '<div class="cu-tabs" role="tablist">' +
            [['q', 'Questions'], ['n', 'Notes'], ['f', 'Follow-ups']].map(function (t) {
              return '<button class="cu-tab" type="button" role="tab" aria-selected="' + (st.tab === t[0]) +
                '" data-act="tab" data-t="' + t[0] + '">' + t[1] + '</button>';
            }).join('') +
          '</div>' +

          (st.tab === 'q' ? questionsTab(live)
           : st.tab === 'n' ? notesTab(live)
           : followTab(live)) +

          '<div class="cu-pad"></div>' +
        '</div>' +

        (live
          ? actionBar('Save session', 'save')
          : '<div class="cu-foot"><button class="cu-btn cu-btn--out" type="button" data-act="noop">' +
            ic('share') + 'Share this summary</button></div>') +

        '<span class="cu-live" data-live aria-live="polite"></span>';
    }

    function questionsTab(live) {
      return '<div class="cu-card cu-card--tabbed">' +
        (live ? '' : '<div class="cu-sec"><b>Questions</b><span>read-only</span></div>') +
        SEED.questions.map(function (q, i) {
          var m = SEED.matched[i];
          if (live) {
            return questionRow({
              q: q, i: i, as: 'checkrow', act: 'ask',
              check: st.checks[i], drag: true, menu: true
            });
          }
          var open = st.open === i;
          return '<div class="cu-qr">' +
            questionRow({
              q: q, i: i, as: 'button', act: 'open', expand: true, open: open,
              drag: false, menu: false, chevron: true
            }) +
            (open
              ? (m
                ? '<div class="cu-qm__ro"><p class="cu-label cu-label--said">What they said</p>' +
                  '<blockquote class="cu-said">' + esc(m.quote) + '</blockquote></div>'
                : '<p class="cu-none">Not answered during this conversation.</p>')
              : '') +
          '</div>';
        }).join('') +
        (live
          ? '<button class="cu-row cu-row--add" type="button" data-act="noop">' +
            '<span class="cu-row__ico">' + ic('plus') + '</span>' +
            '<span class="cu-row__t">Add your own question</span></button>'
          : '') +
      '</div>';
    }

    function notesTab(live) {
      return '<div class="cu-card cu-card--tabbed">' +
        '<div class="cu-sec"><b>Notes from your conversation</b>' +
          (live ? '' : '<span>read-only</span>') + '</div>' +
        (live
          ? '<div class="cu-notes"><textarea class="cu-input cu-input--notes" rows="7" ' +
            'aria-label="Notes from your conversation">' + esc(SEED.notes) + '</textarea></div>'
          : '<p class="cu-notes cu-notes--ro">' + esc(SEED.notes) + '</p>') +
      '</div>';
    }

    function followTab(live) {
      return '<div class="cu-card cu-card--tabbed">' +
        '<div class="cu-sec"><b>Things to do after</b><span>' +
          st.fups.filter(Boolean).length + ' of ' + st.fups.length + ' done</span></div>' +
        SEED.followups.map(function (f, i) {
          return checkRow(f.t, st.fups[i], 'fup', i, { readonly: !live });
        }).join('') +
        (live
          ? '<button class="cu-row cu-row--add" type="button" data-act="noop">' +
            '<span class="cu-row__ico">' + ic('plus') + '</span>' +
            '<span class="cu-row__t">Add a follow-up</span></button>'
          : '') +
      '</div>';
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (a !== 'noop') used(root);

      if (a === 'reset') { init(); syncMode(); render(); say(root, 'Reset.'); return; }
      if (a === 'noop') return;
      if (a === 'tab') { st.tab = b.getAttribute('data-t'); render(); return; }
      if (a === 'ask') { st.checks[i] = !st.checks[i]; render(); return; }
      if (a === 'fup') { st.fups[i] = !st.fups[i]; render(); say(root, st.fups.filter(Boolean).length + ' of ' + st.fups.length + ' done'); return; }
      if (a === 'open') { st.open = st.open === i ? -1 : i; render(); return; }
      if (a === 'tx') { st.txOpen = !st.txOpen; render(); return; }
      if (a === 'save') { setMode('review'); say(root, 'Session saved. It is now a read-only record.'); return; }
      if (a === 'mode') { setMode(b.getAttribute('data-m')); return; }

      if (a === 'menu') {
        openMenu(app, b, [
          { id: 'edit', icon: 'pencil', label: 'Edit question' },
          { id: 'top', icon: 'up', label: 'Move to top', off: i === 0 },
          { id: 'bottom', icon: 'down', label: 'Move to bottom', off: i === SEED.questions.length - 1 },
          { id: 'del', icon: 'trash', label: 'Delete question', danger: true }
        ], function () { render(); });
        return;
      }
    });

    function setMode(m) {
      st.mode = m; st.open = -1; st.txOpen = false;
      syncMode(); render();
      say(root, m === 'review'
        ? 'Review. Capture controls removed; the record is kept.'
        : 'Capture. Checkboxes, notes and follow-up controls available.');
    }

    function syncMode() {
      var btns = root.querySelectorAll('[data-act="mode"]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-m') === st.mode ? 'true' : 'false');
      }
      var note = root.querySelector('[data-modenote]');
      if (note) {
        note.textContent = st.mode === 'capture'
          ? 'You can check things off, write notes and upload.'
          : 'Saved. You can still read everything, but nothing invites a change.';
      }
    }

    init(); syncMode(); render();
  }

  /* =====================================================================
     ARTIFACT 6: THE PERFORMANCE LAB

     Six scenario controls, and they drive the real machines. Choosing
     "Interrupted" does not reveal a card describing an interrupted upload;
     it makes the next upload stop at 45% inside the same panel, with the
     file still selected.
     ===================================================================== */

  var CONTROLS = [
    { k: 'conn', label: 'Connection', opts: [['fast', 'Fast'], ['slow', 'Slow'], ['offline', 'Offline']] },
    { k: 'auth', label: 'Authentication', opts: [['correct', 'Correct'], ['incorrect', 'Incorrect'], ['expired', 'Expired']] },
    { k: 'audio', label: 'Audio', opts: [['valid', 'Valid'], ['unsupported', 'Unsupported'], ['corrupted', 'Corrupted']] },
    { k: 'upload', label: 'Upload', opts: [['success', 'Success'], ['interrupted', 'Interrupted'], ['failed', 'Failed']] },
    { k: 'transcribe', label: 'Transcription', opts: [['normal', 'Normal'], ['delayed', 'Delayed'], ['failed', 'Failed']] },
    /* "Full" was the wrong word and it made the prototype look broken. Every
       other control here names a fault against a no-fault default (Fast,
       Correct, Valid, Success, Normal), and matching's default is not "every
       question answered", it is "the model found everything it could
       defensibly find", which in this recording is three of six. Labelled
       Full, the screen underneath read "3 of 6 matched" and looked like it had
       failed to do what the control said. Labelled Normal, it reads as the
       designed result, which is the whole argument of the Trust section. */
    { k: 'match', label: 'Matching', opts: [['full', 'Normal'], ['partial', 'Fewer matches'], ['none', 'No reliable match']] }
  ];

  var HAPPY = { conn: 'fast', auth: 'correct', audio: 'valid', upload: 'success', transcribe: 'normal', match: 'full' };

  /* THE SUMMARY LINE IS ENGLISH, NOT STATE NAMES.

     "Connection: slow · Authentication: incorrect" is the shape of the object
     underneath, read aloud. Nobody looking at this cares what the keys are
     called; they care what is wrong with the world the product is running in.
     So each off-normal value carries the phrase a person would use for it, and
     the line under the controls is those phrases joined. */
  var PLAIN = {
    conn:       { slow: 'slow connection', offline: 'no connection' },
    auth:       { incorrect: 'wrong sign-in code', expired: 'expired sign-in code' },
    audio:      { unsupported: 'wrong kind of file', corrupted: 'damaged recording' },
    upload:     { interrupted: 'upload cut off', failed: 'upload failed' },
    transcribe: { delayed: 'slow transcription', failed: 'transcription failed' },
    match:      { partial: 'some answers found', none: 'no answers found' }
  };

  /* WHAT THE READER IS LOOKING AT, IN ONE SENTENCE.

     Keyed by the stage the run STOPS on, not by the control last touched. 
     Those are different whenever more than one condition is set. Two faults
     and the earlier one is a beat the flow passes through; the caption has to
     name the frame the phone is resting on, or it is describing a screen that
     has already gone. Every line says the observable thing and, where the
     design has one, what survived it. No state names: "uploadInterrupted" is
     what the machine calls it, not what happened. */
  var SUMMARY = {
    normal: 'Normal flow: upload, transcription and matching all completed.',
    slow:   'Slow connection: every step still finishes, and the upload says so while you wait.',
    auth: {
      offline:   'No connection: the sign-in code could not be sent, and the number you typed is kept.',
      incorrect: 'Wrong code: verification was refused, and the digits you entered are still in the field.',
      expired:   'Expired code: the code timed out, and a new one can be sent without starting over.'
    },
    audio: {
      unsupported: 'Unsupported audio: Carry rejected the selected file before upload.',
      corrupted:   'Damaged recording: the file uploaded, but the audio could not be read.'
    },
    upload: {
      interrupted: 'Upload cut off: the connection dropped partway, and the recording is still selected.',
      failed:      'Upload failed: the recording could not be sent.'
    },
    transcribe: {
      delayed: 'Transcription delayed: the recording uploaded successfully but processing is taking longer.',
      failed:  'Transcription failed: the upload is safe, and nothing was written from a partial transcript.'
    },
    match: {
      partial: 'Fewer matches: some questions were answered from the transcript and the rest left as written.',
      none:    'No reliable match: Carry could not confidently connect these questions to the transcript.'
    }
  };

  function artLab(root) {
    var app = root.querySelector('[data-app]');
    var st, auth, panel;
    var driveT = null, runId = 0;

    function scenario() { return st.sc; }

    /* =================================================================
       EVERY RUN OPENS WHERE ITS CONDITION LIVES.

       The six controls are one scenario, not six, and Carry has one order:
       connection, then sign-in, then the audio itself, then the upload, then
       the transcript, then the matching. So a run has exactly one honest
       starting point. The moment just before the earliest chosen condition
       becomes visible, and everything before that moment is preamble the
       reader did not ask for. Asking for a failed upload and being shown four
       seconds of sign-in, a permission dialog and a file picker first is the
       prototype answering a question nobody put to it.

       CONNECTION IS A MODIFIER, NOT A STAGE. Offline is a stage. It stops the
       sign-in dead, and nothing downstream can happen. Slow is not: it makes
       every leg take longer and has no failure of its own, so it decides the
       entry point only when no real fault is set, and it never keeps the run
       going past a fault that would otherwise be the last frame.
       ================================================================= */
    var STAGES = ['auth', 'audio', 'upload', 'transcribe', 'match'];

    /* The first stage the panel has a stake in. Split out because the sign-in
       scene, when it recovers, has to hand the panel the same answer. */
    function panelStage(sc) {
      if (sc.audio !== HAPPY.audio) return 'audio';
      if (sc.upload !== HAPPY.upload || sc.conn === 'slow') return 'upload';
      if (sc.transcribe !== HAPPY.transcribe) return 'transcribe';
      if (sc.match !== HAPPY.match) return 'match';
      return 'normal';
    }

    function entryStage(sc) {
      if (sc.conn === 'offline' || sc.auth !== HAPPY.auth) return 'auth';
      return panelStage(sc);
    }

    /* Is a real fault set anywhere after this stage? This is what decides
       whether a failure frame is the end of the run or a beat inside it. A
       recovery is worth watching when the scenario continues through it and
       misleading when it does not, recovering from the one condition the
       reader asked to see replaces their answer with the happy path. */
    function laterFault(sc, stage) {
      var f = {
        auth: sc.auth !== HAPPY.auth || sc.conn === 'offline',
        audio: sc.audio !== HAPPY.audio,
        upload: sc.upload !== HAPPY.upload,
        transcribe: sc.transcribe !== HAPPY.transcribe,
        match: sc.match !== HAPPY.match
      };
      for (var i = STAGES.indexOf(stage) + 1; i < STAGES.length; i++) {
        if (f[STAGES[i]]) return true;
      }
      return false;
    }

    function init(keepScenario) {
      stop();
      if (auth) auth.clear();
      if (panel) panel.clear();
      var sc = keepScenario && st ? st.sc : JSON.parse(JSON.stringify(HAPPY));
      var entry = entryStage(sc);
      st = { sc: sc, view: entry === 'auth' ? 'auth' : 'capture', tab: 'q' };
      auth = makeAuth({
        scenario: scenario,
        render: render,
        say: function (m) { say(root, m); },
        /* Sign-in only ever finishes when something downstream is still
           waiting to be shown, so the panel is placed at that thing rather
           than at the top of its own machine. */
        done: function () {
          panel.seed(panelStage(st.sc));
          st.view = 'capture'; render(); say(root, 'Signed in. Capture screen.');
        }
      });
      panel = makePanel({
        scenario: scenario,
        render: render,
        say: function (m) { say(root, m); },
        holdDelayed: function () { return !laterFault(st.sc, 'transcribe'); }
      });
      if (entry === 'auth') auth.seed(sc.conn === 'offline' ? 'phone' : 'code');
      else panel.seed(entry);
      syncControls();
    }

    /* NORMAL MEANS EVERY QUESTION FOUND ITS ANSWER.

       It used to mean SEED.matched, which is three of six, so the control
       said matching was working normally and the screen under it said three
       questions had gone unanswered, which reads as a broken prototype rather
       than as a scenario. Normal is the full table now; Fewer matches is the
       three the Trust section documents; No reliable match is none. */
    function matchedFor() {
      var m = st.sc.match;
      if (m === 'none') return {};
      if (m === 'partial') return SEED.matched;

      var all = {};
      Object.keys(SEED.matched).forEach(function (k) { all[k] = SEED.matched[k]; });
      Object.keys(SEED.matchedAll).forEach(function (k) { all[k] = SEED.matchedAll[k]; });
      return all;
    }

    function render() {
      var h;
      if (st.view === 'auth') {
        h = auth.view();
        stateStrip(root, auth.states, auth.st.err && auth.st.errKind === 'conn' ? 'connectionError'
          : auth.st.errKind === 'code' ? 'codeIncorrect'
          : auth.st.errKind === 'expired' ? 'codeExpired'
          : auth.st.state);
      } else {
        h = capture();
        stateStrip(root, panel.states, panel.st.state);
      }
      app.innerHTML = h + '<span class="cu-live" data-live aria-live="polite"></span>';
      /* THE PHONE IS A DEMONSTRATION, NOT A SECOND INTERFACE.

         Everything in it is driven from the rail, so nothing in it should
         take a tap, a caret or a Tab stop. A keyboard reader tabbing into a
         disabled phone-number field they cannot fill is being offered a
         control that does not exist. inert removes the whole subtree from
         hit-testing and from the tab order in one attribute; the CSS carries
         the same intent for browsers that do not have it yet. */
      app.inert = true;
      app.setAttribute('inert', '');
      app.setAttribute('aria-hidden', 'true');
      focusNow();
    }

    function capture() {
      var done = panel.st.state === 'transcribed';
      var table = matchedFor();
      var hits = Object.keys(table).length;

      return appBar(SEED.title, SEED.today, { back: 'lab-back', trail: 'kebab' }) +
        '<div class="cu-scroll">' +
          panel.panel() +
          (done ? matchNote(hits) : '') +
          '<div class="cu-tabs" role="tablist">' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="true">Questions</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Notes</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Follow-ups</button>' +
          '</div>' +
          '<div class="cu-card cu-card--tabbed"' + (done ? ' data-focus="answers"' : '') + '>' +
            (done
              ? '<div class="cu-sec"><b>Your questions</b><span>' + hits + ' of ' + SEED.questions.length + ' matched</span></div>'
              : '') +
            SEED.questions.map(function (q, i) {
              var m = done ? table[i] : null;
              if (!done) return questionRow({ q: q, i: i, as: 'div', check: false, drag: false, menu: false, tools: false });
              return '<div class="cu-qm" data-state="' + (m ? 'matched' : 'unanswered') + '">' +
                '<div class="cu-qm__head">' +
                  '<span class="cu-box"' + (m ? ' data-on="1"' : '') + '>' + ic('check') + '</span>' +
                  '<span class="cu-qm__t">' + esc(q) + '</span>' +
                '</div>' +
                (m
                  ? '<div class="cu-qm__meta"><span class="cu-badge">' + ic('sparkle') + 'Matched from recording</span></div>' +
                    '<p class="cu-label cu-label--said">What they said</p>' +
                    '<blockquote class="cu-said">' + esc(m.quote) + '</blockquote>'
                  : '<p class="cu-none">Not answered during this conversation.</p>') +
              '</div>';
            }).join('') +
          '</div>' +
          '<div class="cu-pad"></div>' +
        '</div>' +
        panel.overlay() +
        actionBar('Save session', 'noop');
    }

    /* Partial is not failure, and the interface has to say which it is, 
       otherwise a patient reads three blanks as "the system broke". */
    function matchNote(hits) {
      if (hits === SEED.questions.length) return '';
      if (hits === 0) {
        return '<div class="cu-fail cu-fail--soft" data-focus="match"><span class="cu-fail__ico">' + ic('warn') + '</span>' +
          '<span class="cu-fail__b"><b>No reliable matches in this recording.</b>' +
          '<span>The transcript is saved and you can read it in full.</span>' +
          '<em>Nothing was written for your questions; they stay as you left them.</em></span></div>';
      }
      return '<div class="cu-fail cu-fail--soft" data-focus="match"><span class="cu-fail__ico">' + ic('warn') + '</span>' +
        '<span class="cu-fail__b"><b>' + hits + ' of ' + SEED.questions.length + ' questions matched.</b>' +
        '<span>The rest weren’t covered clearly enough in the recording to quote.</span>' +
        '<em>They stay unanswered. You can add your own note or read the transcript.</em></span></div>';
    }

    /* WHERE THE RUN COMES TO REST.

       The mirror image of entryStage, and it has to agree with the autopilot
       frame for frame or the caption is a lie. Two rules produce it. A
       BLOCKING fault ends the run where it happens, because nothing after it
       can occur: no connection stops the sign-in, and a file that is the wrong
       kind or damaged stops the pipeline at the audio. Otherwise the run
       recovers from each fault it meets and carries on, so the LAST fault set
       is the one still on screen, which is why this walks the pipeline
       backwards where entryStage walks it forwards. */
    function terminalStage(sc) {
      if (sc.conn === 'offline') return 'auth';
      if (sc.audio !== HAPPY.audio) return 'audio';
      if (sc.match !== HAPPY.match) return 'match';
      if (sc.transcribe !== HAPPY.transcribe) return 'transcribe';
      if (sc.upload !== HAPPY.upload) return 'upload';
      if (sc.auth !== HAPPY.auth) return 'auth';
      if (sc.conn === 'slow') return 'slow';
      return 'normal';
    }

    function summary(sc) {
      var stage = terminalStage(sc);
      if (stage === 'normal' || stage === 'slow') return SUMMARY[stage];
      var key = stage === 'auth' && sc.conn === 'offline' ? 'offline' : sc[stage];
      return (SUMMARY[stage] && SUMMARY[stage][key]) || SUMMARY.normal;
    }

    function syncControls() {
      CONTROLS.forEach(function (c) {
        var offNormal = st.sc[c.k] !== HAPPY[c.k];
        var group = root.querySelector('[data-ctl-group="' + c.k + '"]');
        if (group) group.setAttribute('data-off', offNormal ? '1' : '0');
        var btns = root.querySelectorAll('[data-ctl="' + c.k + '"]');
        for (var i = 0; i < btns.length; i++) {
          var on = btns[i].getAttribute('data-v') === st.sc[c.k];
          btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
          /* Chosen and chosen-and-abnormal are different facts, and only the
             second one is the scenario. Marking them the same way made a rail
             of six selected buttons in which the two that mattered were
             indistinguishable from the four that were merely default. */
          btns[i].setAttribute('data-off', on && offNormal ? '1' : '0');
        }
      });
      var line = root.querySelector('[data-scntext]');
      if (line) line.textContent = summary(st.sc);
    }

    /* =================================================================
       THE AUTOPILOT

       Nobody should have to learn a prototype to read a case study. The
       controls on the left are the only thing to operate; changing one
       restarts the flow and the phone plays the scenario through on its
       own (sign in, choose a recording, upload, transcribe, match), and
       stops on the state that scenario produces.

       IT IS DRIVEN BY STATE, NOT BY A SCRIPT OF TIMESTAMPS. Every step
       below asks the two machines where they actually are and performs
       the single next thing a person would do from there. That matters
       because the machines have their own clocks: a slow connection
       triples the send, an upload ticks twenty times, and a timeline
       written next to them would drift out of step with the thing it was
       narrating. Asking instead of assuming also means each step is the
       real interaction: the autopilot presses Send code, it does not set
       a variable called codeSent.

       AND A FAILURE IS ONLY HALF THE STORY. Where a condition has a
       recovery (a cut-off upload resumes, a wrong code is resent) the
       autopilot pauses on the error long enough to read it, then takes
       the recovery and carries on, so the rest of the scenario still gets
       demonstrated. Where there is no recovery under the stated
       conditions. The connection is simply off, the file is not audio,
       the audio is damaged. It stops there, because pretending otherwise
       would be the one thing this section is arguing against.
       ================================================================= */

    /* =================================================================
       THE PREVIEW WINDOW, AND THE CAMERA IN IT

       On a desktop the phone simply fits beside its controls. On a phone it
       does not: 866 points rendered at a size anybody can read is most of the
       screen, so the controls that cause the behaviour scroll away before the
       behaviour arrives, and the module stops demonstrating anything.

       So below 900 the device gets a window rather than a page: a fixed
       share of the screen, with a floor and a ceiling so it survives a 568pt
       phone and a 932pt one. The phone is scaled to fit that window whenever
       the result is still legible; where it is not, the phone is taller than
       its window and the camera moves instead. Nothing here ever scrolls the
       portfolio page, and nothing asks the reader to scroll a miniature
       phone: the settings decide what matters, and what matters comes to the
       window.
       ================================================================= */

    /* THE WHOLE PHONE, ALWAYS.

       There was a camera here: below a readable scale the device stayed large
       and the window moved instead, panning to whatever the current condition
       was about. It worked, and it was the wrong trade. A prototype with its
       top sliced off reads as broken long before anybody notices it is framing
       the relevant part. The device is scaled to fit its window whole now, and
       the only thing that still moves is the phone's own scroller, which is
       the product's behaviour rather than the page's.

       The bezel is painted outside the app's box, so the window has to hold
       DEV_OH (the outer height, 866), rather than the 844 of screen. */
    var BEZ = 11;
    var panT = null, curScale = 1;

    function bound() { return root.querySelector('.cu-fit--bound'); }
    function wide() { return window.matchMedia('(min-width: 900px)').matches; }

    function boxHeight() {
      var vh = window.innerHeight || 800;
      return Math.max(340, Math.min(560, Math.round(vh * 0.6)));
    }

    function fitLab() {
      var el = bound();
      if (!el) return;
      var availW = el.clientWidth;
      if (!availW) return;

      var fitW = Math.min(1, availW / DEV_OW);
      var s, h;

      if (wide()) {
        s = fitW;
        h = Math.round(DEV_OH * s);
      } else {
        h = boxHeight();
        /* Both dimensions, no floor. Whichever runs out first decides, and the
           device is whole either way. */
        s = Math.min(fitW, h / DEV_OH);
      }

      curScale = s;
      /* The caption's width is the device's width, so it has to be published
         wherever the caption can read it. The device's own size is a
         transform, which contributes nothing to layout. Recomputed on every
         fit, because the scale changes with the viewport. */
      var pv = root.querySelector('.cu-preview');
      if (pv) pv.style.setProperty('--cu-devw', Math.round(DEV_OW * s) + 'px');
      el.style.setProperty('--cu-scale', s);
      el.style.height = h + 'px';
      /* Centre it in the window rather than hanging it from the top, so the
         spare height is split above and below the device instead of all
         landing under its feet. */
      el.style.setProperty('--cu-pan', Math.round((h - DEV_OH * s) / 2) + 'px');
      focusNow();
    }

    /* Which part of the product the current condition is about. */
    function focusKey() {
      if (st.view === 'auth') return 'auth';
      if (panel.st.state === 'transcribed') {
        return app.querySelector('[data-focus="match"]') ? 'match' : 'answers';
      }
      return 'upload';
    }

    /* Inside the phone, and nowhere else. If what matters is below the phone's
       own fold, the phone scrolls itself: animated, once, as part of the
       demonstration rather than as something to operate. The window itself
       never moves: it holds the whole device. */
    function focusNow() {
      var el = bound();
      if (!el) return;

      var target = app.querySelector('[data-focus="' + focusKey() + '"]') ||
                   app.querySelector('[data-focus]');
      if (!target) return;

      var pane = app.querySelector('.cu-scroll');
      if (!pane || !pane.contains(target)) return;

      clearTimeout(panT);
      panT = setTimeout(function () {
        var pr = pane.getBoundingClientRect(), tr = target.getBoundingClientRect();
        var inside = (tr.top - pr.top) / (curScale || 1);
        var to = pane.scrollTop + inside - 12;
        to = Math.max(0, Math.min(pane.scrollHeight - pane.clientHeight, to));
        if (Math.abs(to - pane.scrollTop) > 2) {
          pane.scrollTo({ top: to, behavior: reduced.matches ? 'auto' : 'smooth' });
        }
      }, ms(reduced.matches ? 0 : 120));
    }

    function stop() {
      clearTimeout(driveT); clearTimeout(panT);
      driveT = null; runId++;
    }

    function drive(wait) {
      clearTimeout(driveT);
      var mine = runId;
      driveT = setTimeout(function () {
        if (mine !== runId) return;
        step();
      }, ms(wait));
    }

    /* Long enough to read what happened, short enough that nobody thinks
       it has stalled. */
    var BEAT = 420, READ = 1500;

    function step() {
      var s = st.sc;

      if (st.view === 'auth') {
        var a = auth.st;

        /* Offline never gets past the first screen, and that is the point:
           the number is still in the field and the retry is right there. */
        if (a.err && a.errKind === 'conn') return;

        if (a.state === 'idle') {
          if (!a.phone) { auth.act('auth-demo'); return drive(BEAT); }
          auth.act('auth-send'); return drive(BEAT);
        }
        if (a.state === 'phoneEntered') return drive(BEAT);   /* its own clock */

        if (a.state === 'codeSent') {
          if (a.errKind === 'code' || a.errKind === 'expired') {
            /* WHEN THE SIGN-IN FAULT IS THE WHOLE SCENARIO, STOP ON IT.

               Otherwise a reader who chooses "Incorrect", looks away for two
               seconds and looks back finds a normal capture screen and has
               learned nothing. The error they asked to see has already been
               recovered from. The recovery is not hidden by stopping here: it
               is the "Resend code" sitting under the message, with the digits
               they typed still in the field.

               But if something else is also set, the sign-in fault is one beat
               in a longer scenario, so it plays and the flow carries on to the
               conditions waiting downstream. */
            if (!laterFault(s, 'auth')) return;
            auth.act('auth-resend');
            return drive(READ);
          }
          if (!a.code) { auth.act('auth-demo'); return drive(BEAT); }
          auth.act('auth-verify'); return drive(BEAT);
        }
        if (a.state === 'verifying' || a.state === 'authenticated') return drive(BEAT);
        return drive(BEAT);
      }

      var p = panel.st;

      if (p.state === 'empty') { panel.act('rec-upload'); return drive(BEAT); }
      if (p.state === 'permissionRequested') { panel.act('perm-yes'); return drive(BEAT); }
      if (p.state === 'filePickerOpen') { panel.act('pick-upload'); return drive(BEAT); }

      /* An unsupported file is rejected before anything moves, and choosing
         again is a person's decision, not a retry, so it settles here. */
      if (p.state === 'fileSelected' && p.err) return;
      if (p.state === 'fileSelected') { panel.act('rec-go'); return drive(BEAT); }

      /* A seeded 'uploaded' has no timer behind it. The step that would have
         scheduled transcription never ran. Ask for it. */
      if (p.state === 'uploaded' && p.needsTx) { panel.act('rec-start-tx'); return drive(BEAT); }

      /* Held means the delayed-transcription frame is the answer and the
         machine has stopped moving. Driving on would be a timer with nothing
         left to do. */
      if (p.state === 'transcribing' && p.held) return;

      if (p.state === 'uploading' || p.state === 'uploaded' || p.state === 'transcribing') {
        return drive(BEAT);
      }

      /* Both upload failures keep the file and offer the same move, and the
         second attempt succeeds. The shape of a real transient failure, and
         the reason the recovery is worth designing. It is worth WATCHING only
         when the run continues past it. When the cut-off upload is the thing
         the reader asked to see, resuming it hands them back the happy path
         and answers a different question; the recovery is still on screen, as
         the Resume button under the message, with the file still selected. */
      if (p.state === 'uploadInterrupted' || p.state === 'uploadFailed') {
        if (s.conn === 'offline') return;
        if (!laterFault(s, 'upload')) return;
        panel.act('rec-retry'); return drive(READ);
      }

      if (p.state === 'transcriptionFailed') {
        /* A damaged recording is not a retryable condition. The file is
           the problem, and the screen says so rather than spinning. */
        if (p.file && p.file.kind === 'corrupted') return;
        if (!laterFault(s, 'transcribe')) return;
        panel.act('rec-retry-tx'); return drive(READ);
      }

      /* transcribed. The matching scenario is already on screen. */
    }

    function restart() {
      init(true);
      render();
      syncControls();
      drive(260);
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act], [data-ctl]');
      if (!b || !root.contains(b)) return;

      var ctl = b.getAttribute('data-ctl');
      if (ctl) {
        used(root);
        st.sc[ctl] = b.getAttribute('data-v');
        /* The whole scenario replays from the beginning, because the point
           is the sequence: a slow connection and a wrong code together are
           not two separate demonstrations, they are one run in which the
           code screen is slow to answer and then rejects you. */
        restart();
        collapseIfTight();
        var phrase = (PLAIN[ctl] && PLAIN[ctl][st.sc[ctl]]) || 'normal';
        say(root, 'Scenario set to ' + phrase + '. Playing from ' + entryStage(st.sc) + '.');
        return;
      }

      var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (a !== 'noop') used(root);

      /* ONE BUTTON, BECAUSE THERE WAS ONLY EVER ONE BEHAVIOUR.

         Reset and "All normal" ran identical code and differed only in what
         they announced, which is two buttons teaching a reader that they do
         different things. Replay went further and contradicted the model: a
         scenario plays once and rests on its answer, and the only things that
         start another run are Reset and choosing a different condition. A
         button whose whole job is to restart something that is meant to be
         finished is an invitation to doubt that it is finished. */
      if (a === 'lab-reset') {
        st.sc = JSON.parse(JSON.stringify(HAPPY));
        restart();
        say(root, 'Conditions back to normal. Playing the normal run.');
        return;
      }
      if (a === 'lab-settings') {
        var on = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', on ? 'false' : 'true');
        say(root, on ? 'Scenario settings hidden.' : 'Scenario settings shown.');
        return;
      }
      if (a === 'noop') return;

      /* The phone is a demonstration, not a second interface to operate.
         Everything inside it is inert; the rail on the left is the control
         surface, and it is the only one. */
    });

    /* No input or keydown wiring here any more. There is nothing in the phone
       to type into: the autopilot fills the fields and presses the buttons,
       and the rail is the only thing a reader touches. */

    /* Paint the control rail from the same table the machines read. */
    var rail = root.querySelector('[data-controls]');
    if (rail) {
      rail.innerHTML = CONTROLS.map(function (c) {
        return '<div class="cu-ctl" data-ctl-group="' + c.k + '" data-off="0">' +
          '<p class="cu-ctl__l">' + c.label + '</p>' +
          '<div class="cu-ctl__opts" role="group" aria-label="' + c.label + '">' +
            c.opts.map(function (o) {
              return '<button type="button" data-ctl="' + c.k + '" data-v="' + o[0] + '" ' +
                'data-off="0" aria-pressed="' + (o[0] === HAPPY[c.k]) + '">' + o[1] + '</button>';
            }).join('') +
          '</div></div>';
      }).join('');
    }

    /* On a short phone the six control groups and a preview worth looking at
       do not both fit, so once a choice has been made the controls fold away
       and the summary (the sentence the preview is answering) stays. */
    var narrow = window.matchMedia('(max-width: 899px)');
    function collapseIfTight() {
      if (!narrow.matches) return;
      var t = root.querySelector('.cu-scntoggle');
      var rail = root.querySelector('[data-railbody]');
      var pv = root.querySelector('.cu-preview');
      if (!t || !rail || !pv) return;
      /* Fold only when they genuinely do not both fit. A phone tall enough to
         show the controls and the thing they control at the same time keeps
         them, because a tap you did not need to make is worse than a rail. */
      var need = rail.getBoundingClientRect().height + pv.getBoundingClientRect().height + 150;
      if (need <= window.innerHeight) return;
      t.setAttribute('aria-expanded', 'false');
    }

    init(); render(); syncControls(); fitLab();

    /* fitLab writes sizes inside root, and root is as tall as what it
       contains, so an observer on root that calls it synchronously is
       answering its own writes. That surfaced once per session, on the frame
       the route first reveals this section and its box goes from nothing to
       real. One frame of deferral takes the write out of the delivery pass;
       the guard also collapses a burst of observations into a single fit. */
    var labPending = 0;
    function fitLabSoon() {
      if (labPending) return;
      labPending = window.requestAnimationFrame(function () { labPending = 0; fitLab(); });
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(fitLabSoon).observe(root);
    }
    window.addEventListener('resize', fitLabSoon);

    /* IT STARTS WHEN IT IS LOOKED AT, NOT WHEN THE PAGE LOADS.

       The happy path runs itself the first time this scrolls into view, so
       the reader arrives to a phone that is already doing something rather
       than a sign-in screen waiting to be operated. Once. After that the
       rail is in charge. */
    if ('IntersectionObserver' in window) {
      var seen = false;
      var io = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) {
          if (!ents[i].isIntersecting || seen) continue;
          seen = true; io.disconnect();
          drive(500);
        }
      }, { threshold: 0.25 });
      io.observe(root);
    } else {
      drive(500);
    }
  }

  /* =====================================================================
     THE COMPONENT GALLERY: the same CSS, shown as itself.
     ===================================================================== */

  function gallery(scope) {
    var boxes = scope.querySelectorAll('[data-gal]');
    for (var i = 0; i < boxes.length; i++) {
      var kind = boxes[i].getAttribute('data-gal'), h = '';

      if (kind === 'buttons') {
        h = '<button class="cu-btn" type="button">Start the conversation</button>' +
            '<button class="cu-btn cu-btn--tonal" type="button">' + ic('folder') + 'Upload recording</button>' +
            '<button class="cu-btn cu-btn--out" type="button">Cancel</button>' +
            '<button class="cu-btn cu-btn--text" type="button">Resend code</button>';
      }
      else if (kind === 'rows') {
        h = '<div class="cu-card cu-card--bare">' +
              checkRow('Photo ID and insurance card', true, 'g', 0) +
              checkRow('A notepad and pen (or device for notes)', false, 'g', 1) +
            '</div>';
      }
      else if (kind === 'qrow') {
        h = '<div class="cu-card cu-card--bare">' +
            questionRow({ q: 'Should I be aware of any new symptoms?', i: 0, as: 'div', menu: false }) +
            questionRow({ q: SEED.longQ, i: 1, as: 'div', menu: false }) +
            '</div>';
      }
      else if (kind === 'badges') {
        h = '<span class="cu-badge">' + ic('sparkle') + 'Matched from recording</span>' +
            '<span class="cu-badge cu-badge--edit">Edited</span>' +
            '<span class="cu-chip">Not answered during this conversation.</span>';
      }
      else if (kind === 'menu') {
        h = '<div class="cu-menu cu-menu--static">' +
            '<button type="button">' + ic('pencil') + 'Edit question</button>' +
            '<button type="button">' + ic('up') + 'Move to top</button>' +
            '<button type="button" disabled>' + ic('down') + 'Move to bottom</button>' +
            '<button type="button" class="is-danger">' + ic('trash') + 'Delete question</button>' +
            '</div>';
      }
      else if (kind === 'panel') {
        h = '<div class="cu-rec"><b class="cu-rec__h">Your recording</b>' +
            '<p class="cu-rec__p">Transcribing the conversation...</p>' +
            '<div class="cu-prog"><i class="is-indet"></i></div></div>';
      }
      else if (kind === 'file') {
        h = '<div class="cu-card cu-card--bare"><div class="cu-file">' +
            '<span class="cu-file__ico">' + ic('wave') + '</span>' +
            '<span class="cu-file__t"><b>' + esc(fileMain().n) + '</b><span>12:34 · Transcribed</span></span>' +
            '<span class="cu-file__play">' + ic('play') + '</span></div></div>';
      }
      else if (kind === 'said') {
        h = '<div class="cu-card cu-card--bare"><div class="cu-qm" data-state="matched">' +
            '<div class="cu-qm__meta"><span class="cu-badge">' + ic('sparkle') + 'Matched from recording</span></div>' +
            '<p class="cu-label cu-label--said">What they said</p>' +
            '<blockquote class="cu-said">' + esc(SEED.matched[0].quote) + '</blockquote></div></div>';
      }
      else if (kind === 'timeline') {
        h = '<div class="cu-journey cu-journey--gal">' +
            '<span class="cu-journey__line"></span>' +
            '<span class="cu-journey__now">Now</span>' +
            '<span class="cu-journey__stop" style="left:26%"><i data-k="done"></i><b>Cycle 3 cleared</b><span>Feb 2025</span></span>' +
            '<span class="cu-journey__stop" style="left:74%"><i data-k="now"></i><b>Cycle 4 awaiting</b><span>May 2025</span></span>' +
            '</div>';
      }
      else if (kind === 'fail') {
        h = '<div class="cu-card cu-card--bare"><div class="cu-fail cu-fail--conn">' +
            '<span class="cu-fail__ico">' + ic('cloudx') + '</span>' +
            '<span class="cu-fail__b"><b>The connection dropped partway through the upload.</b>' +
            '<span>Your recording is still selected; you don’t need to find it again.</span>' +
            '<em>Resume when you’re back online, or leave this and come back.</em></span></div></div>';
      }

      boxes[i].innerHTML = h;
    }
  }

  /* ---------------------------------------------------------------------
     FITTING THE DEVICE

     The phone is always 390 x 844 internally. The middle of the documented
     range. When its column is narrower than the shell, the whole thing is
     scaled with one transform, never reflowed: reflowing would show a layout
     the product does not have. The sizing box takes the scaled height so the
     page reserves the right amount of room.
     --------------------------------------------------------------------- */

  var DEV_OW = 412, DEV_OH = 866;

  function fit(fitEl) {
    var avail = fitEl.clientWidth;
    if (!avail) return;
    var s = Math.min(1, avail / DEV_OW);
    fitEl.style.setProperty('--cu-scale', s);
    fitEl.style.height = Math.round(DEV_OH * s) + 'px';
  }

  function watchFit(scope) {
    /* The Performance lab sizes its own preview. It has a height budget and
       a camera, and the generic fit would overwrite both. */
    var boxes = scope.querySelectorAll('.cu-fit:not(.cu-fit--bound)');
    for (var i = 0; i < boxes.length; i++) {
      fit(boxes[i]);
      if ('ResizeObserver' in window) {
        new ResizeObserver(function (ents) {
          for (var j = 0; j < ents.length; j++) fit(ents[j].target);
        }).observe(boxes[i]);
      }
    }
    if (!('ResizeObserver' in window)) {
      window.addEventListener('resize', function () {
        for (var k = 0; k < boxes.length; k++) fit(boxes[k]);
      });
    }
  }


  /* =====================================================================
     THE MASTHEAD IMAGE: three moments, one phone

     Not an artifact and not interactive: the case study's opening picture.
     Three screens side by side that carry the whole arc in one look, what
     you write before the appointment, what happens to the recording after
     it, and the answers that come back: drawn by the same components as
     everything below, in the same device frame, so the first thing on the
     page is the real thing rather than a render of it.
     ===================================================================== */

  function artHero(root) {
    var wrap = root.querySelector('[data-hero]');
    if (!wrap) return;

    function screenPrepare() {
      return appBar(SEED.title, SEED.whenShort, { trail: 'gear' }) +
        '<div class="cu-scroll">' +
          '<div class="cu-card"><div class="cu-sec"><b>Things to bring</b>' +
            '<span>2 of ' + SEED.bring.length + ' checked</span></div>' +
            SEED.bring.slice(0, 4).map(function (t, i) {
              return checkRow(t, i < 2, 'noop', i, { readonly: true });
            }).join('') +
          '</div>' +
          '<div class="cu-card"><div class="cu-sec"><b>My questions</b>' +
            '<span>' + SEED.questions.length + ' prepared</span></div>' +
            SEED.questions.slice(0, 5).map(function (q, i) {
              return questionRow({ q: q, i: i, as: 'div', menu: false, tools: false });
            }).join('') +
          '</div><div class="cu-pad"></div>' +
        '</div>' +
        '<div class="cu-foot"><button class="cu-btn" type="button" data-act="noop">Start the conversation</button></div>';
    }

    function screenUpload() {
      return appBar(SEED.title, SEED.today, { trail: 'kebab' }) +
        '<div class="cu-scroll">' +
          '<div class="cu-rec"><b class="cu-rec__h">Your recording</b>' +
            '<p class="cu-rec__p">Transcribing the conversation&hellip;</p>' +
            '<div class="cu-prog"><i class="is-indet"></i></div>' +
          '</div>' +
          '<div class="cu-card cu-card--bare"><div class="cu-file">' +
            '<span class="cu-file__ico">' + ic('wave') + '</span>' +
            '<span class="cu-file__t"><b>' + esc(fileMain().n) + '</b><span>12:34 &middot; Uploaded</span></span>' +
            '<span class="cu-file__play">' + ic('play') + '</span></div></div>' +
          '<div class="cu-card"><div class="cu-sec"><b>My questions</b>' +
            '<span>' + SEED.questions.length + ' prepared</span></div>' +
            SEED.questions.slice(0, 5).map(function (q, i) {
              return questionRow({ q: q, i: i, as: 'div', menu: false, tools: false });
            }).join('') +
          '</div><div class="cu-pad"></div>' +
        '</div>';
    }

    function screenAnswers() {
      var m0 = SEED.matched[0], m1 = SEED.matched[1];
      function block(q, m) {
        return '<div class="cu-qm" data-state="matched">' +
          '<div class="cu-qm__head"><span class="cu-box" data-on="1">' + ic('check') + '</span>' +
            '<span class="cu-qm__t">' + esc(q) + '</span></div>' +
          '<div class="cu-qm__meta"><span class="cu-badge">' + ic('sparkle') + 'Matched from recording</span></div>' +
          '<p class="cu-label cu-label--said">What they said</p>' +
          '<blockquote class="cu-said">' + esc(m.quote) + '</blockquote></div>';
      }
      return appBar(SEED.title, SEED.today, { trail: 'kebab' }) +
        '<div class="cu-scroll">' +
          '<div class="cu-tabs" role="tablist">' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="true">Questions</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Notes</button>' +
            '<button class="cu-tab" type="button" role="tab" aria-selected="false">Follow-ups</button>' +
          '</div>' +
          '<div class="cu-card cu-card--tabbed">' +
            '<div class="cu-sec"><b>Your questions</b><span>6 of 6 matched</span></div>' +
            block(SEED.questions[0], m0) + block(SEED.questions[1], m1) +
          '</div><div class="cu-pad"></div>' +
        '</div>';
    }

    /* No captions. The three screens are in order and the order is legible from
       the screens themselves. A list of questions, a recording being read, the
       answers coming back. Labelling that is explaining a picture to someone
       already looking at it. */
    var SCREENS = [screenPrepare, screenUpload, screenAnswers];

    wrap.innerHTML = SCREENS.map(function (view) {
      return '<div class="cs-mastimg__one">' +
        '<div class="cu-w__fit cs-mastimg__fit" data-dev="ios" data-hfit>' +
          '<div class="cu-app cu-w__app" data-dev="ios" style="--cu-w:393px;height:852px">' +
            view() +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    /* Inert: this is a picture of the product, not a control surface. */
    var apps = wrap.querySelectorAll('.cu-app');
    for (var i = 0; i < apps.length; i++) {
      apps[i].inert = true;
      apps[i].setAttribute('inert', '');
      apps[i].setAttribute('aria-hidden', 'true');
    }

    var GAPH = 20;

    /* THE CALLBACK MUST NOT MOVE THE BOX IT IS WATCHING.

       This used to clear every child's width and height, measure, and then set
       them again. The row is as tall as its children, so the clear alone took
       it from three scaled phones to three unscaled ones and back. Two height
       changes per pass, on the element the ResizeObserver is watching. The
       observer was answering its own writes, which is what "ResizeObserver
       loop completed with undelivered notifications" means. Catching that
       error would have hidden the message and kept the second layout pass.

       The clear was never needed for the measurement: the row is a
       block-level flex container, so its width is its parent's and no child
       can widen it. What is left is one write pass, and only when the number
       has actually moved. A resize that lands on the same scale, which is
       most of them, writes nothing at all. */
    var lastHeroS = -1;
    function fitHero() {
      var boxes = wrap.querySelectorAll('[data-hfit]');
      if (!boxes.length) return;

      var avail = wrap.clientWidth;
      if (!avail) return;
      /* 393 of screen plus 22 of chassis, three times, plus the gaps. */
      var each = 393 + 22;
      var s = Math.min(0.74, (avail - GAPH * (boxes.length - 1)) / (each * boxes.length));
      if (Math.abs(s - lastHeroS) < 0.002) return;
      lastHeroS = s;

      for (var k = 0; k < boxes.length; k++) {
        boxes[k].style.setProperty('--cu-scale', s);
        boxes[k].style.width = Math.round(393 * s) + 'px';
        boxes[k].style.height = Math.round(852 * s) + 'px';
      }
    }

    fitHero();
    onWidth(wrap, fitHero);
  }


  /* =====================================================================
     WATCHING A WIDTH WITHOUT WATCHING YOURSELF

     Both fitters below have the same shape: measure the room a row has, then
     resize the phones inside it. A ResizeObserver pointed at that row is a
     loop by construction. The row is as tall as its phones, so every write
     moves the box that triggered the write, and the browser reports
     "ResizeObserver loop completed with undelivered notifications". Catching
     that error would leave the second layout pass in place and only hide the
     message.

     Nor does an ancestor help: every ancestor contains the phones too, so
     every ancestor's height moves with them.

     What cannot move is a box with no height. This puts an absolutely
     positioned strip across the row, out of flow, so it is not a flex item
     and contributes nothing; full width, so it reports exactly the room the
     row has; zero height, so no write inside the callback can ever change it.
     The observer watches that instead, and the feedback path is gone rather
     than suppressed.

     Without ResizeObserver it falls back to the window, which is what moves
     these widths in practice anyway.
     ===================================================================== */

  function onWidth(box, fn) {
    /* AND THE WRITE LEAVES THE OBSERVATION.

       The strip cannot be moved by the callback, but the callback still runs
       inside the browser's delivery pass, and a width that is mid-transition
       delivers on every frame of it, so a write made there is a layout change
       made during delivery, which is the other half of the same error. One
       frame of deferral puts the write after the pass has finished. It is the
       same rAF guard ap-fit.js and audit-proto.js use, and it coalesces a
       burst of observations into one fit rather than one per frame. */
    var pending = 0;
    function schedule() {
      if (pending) return;
      pending = window.requestAnimationFrame(function () { pending = 0; fn(); });
    }

    if (!('ResizeObserver' in window)) {
      window.addEventListener('resize', schedule);
      return;
    }
    /* The strip is positioned against the row, so the row has to be the
       containing block. relative with no z-index starts no stacking context
       and changes nothing that is drawn. */
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var probe = document.createElement('i');
    probe.className = 'wprobe';
    probe.setAttribute('aria-hidden', 'true');
    box.appendChild(probe);
    new ResizeObserver(schedule).observe(probe);
  }

  /* =====================================================================
     STATIC FRAMES. A device that is evidence rather than a control

     The hero, the two testing comparisons and anything else that shows a
     screen without inviting a tap all want the same thing: real components
     in a real frame, scaled to whatever room they are given, inert. This is
     that, once.
     ===================================================================== */

  function staticFrames(wrap, screens, opts) {
    if (!wrap) return;
    opts = opts || {};
    var W = opts.w || 393, H = opts.h || 852;
    var cap = opts.max || 0.74, GAP = opts.gap || 20;

    wrap.innerHTML = screens.map(function (view) {
      return '<div class="cs-frame">' +
        '<div class="cu-w__fit cs-frame__fit" data-dev="ios" data-sfit>' +
          '<div class="cu-app cu-w__app" data-dev="ios" style="--cu-w:' + W + 'px;height:' + H + 'px">' +
            view() +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var apps = wrap.querySelectorAll('.cu-app');
    for (var i = 0; i < apps.length; i++) {
      apps[i].inert = true;
      apps[i].setAttribute('inert', '');
      apps[i].setAttribute('aria-hidden', 'true');
    }

    /* Same shape as fitHero above, and the same reason: the clear is dropped
       because it moved the row it was measuring, and the scale is written only
       when it has changed. */
    var lastFrameS = -1;
    function fitFrames() {
      var boxes = wrap.querySelectorAll('[data-sfit]');
      if (!boxes.length) return;
      var k;
      var avail = wrap.clientWidth;
      if (!avail) return;
      /* The screen plus the 22 of chassis it paints outside itself. */
      var each = W + 22;
      var s = Math.min(cap, (avail - GAP * (boxes.length - 1)) / (each * boxes.length));
      if (Math.abs(s - lastFrameS) < 0.002) return;
      lastFrameS = s;
      for (k = 0; k < boxes.length; k++) {
        boxes[k].style.setProperty('--cu-scale', s);
        boxes[k].style.width = Math.round(W * s) + 'px';
        boxes[k].style.height = Math.round(H * s) + 'px';
      }
    }

    fitFrames();
    onWidth(wrap, fitFrames);
  }

  /* =====================================================================
     TESTING: the order that changed, and the source cue that followed

     Two comparisons, four screens, no interaction. The first pair is the
     preparation screen before and after the sequence change; the second is
     a matched answer before and after the source cues were strengthened.
     Both are built from the same components as everything else, so what is
     being compared is the arrangement rather than the drawing.
     ===================================================================== */

  function prepCard(order) {
    var bring =
      '<div class="cu-card"><div class="cu-sec"><b>Things to bring</b>' +
        '<span>0 of ' + SEED.bring.length + ' checked</span></div>' +
        SEED.bring.slice(0, 3).map(function (t, i) {
          return checkRow(t, false, 'noop', i, { readonly: true });
        }).join('') +
      '</div>';

    var mine =
      '<div class="cu-card"><div class="cu-sec"><b>My questions</b>' +
        '<span>' + SEED.questions.length + ' prepared</span></div>' +
        SEED.questions.slice(0, 3).map(function (q, i) {
          return questionRow({ q: q, i: i, as: 'div', menu: false, tools: false });
        }).join('') +
        '<div class="cu-row cu-row--add" data-static="1">' +
          '<span class="cu-row__ico">' + ic('plus') + '</span>' +
          '<span class="cu-row__t">Add your own question</span></div>' +
      '</div>';

    var sugg =
      '<div class="cu-card"><div class="cu-sec"><b>' + ic('sparkle') + 'Suggested questions</b>' +
        '<span>17 questions</span></div>' +
        SEED.suggested.slice(0, 3).map(function (c) {
          return '<div class="cu-cat"><div class="cu-cat__h" style="cursor:default">' +
            '<span><b>' + esc(c.name) + '</b><span>' + c.qs.length + ' questions</span></span>' +
            '<span class="cu-ico cu-ico--sm cu-chev" aria-hidden="true">' + ic('downc') + '</span></div></div>';
        }).join('') +
      '</div>';

    var parts = { bring: bring, mine: mine, sugg: sugg };
    return appBar(SEED.title, SEED.whenShort, { trail: 'gear' }) +
      '<div class="cu-scroll">' +
        order.map(function (k) { return parts[k]; }).join('') +
        '<div class="cu-pad"></div>' +
      '</div>' +
      '<div class="cu-foot"><button class="cu-btn" type="button" data-act="noop">Start the conversation</button></div>';
  }

  function artOrder(root) {
    staticFrames(root.querySelector('[data-frames]'), [
      function () { return prepCard(['bring', 'mine', 'sugg']); },
      function () { return prepCard(['mine', 'sugg', 'bring']); }
    ], { max: 0.62 });
  }

  /* The two states of a matched answer. Before: the words, with nothing
     saying where they came from. After: the excerpt, the source, the moment
     it was said, and a way into the transcript to check it. */
  var THIN = [
    'Your results are stable and this is the third clear set in a row.',
    'Testing continues every three months for now, moving to four-month intervals next year.'
  ];

  function sourceCard(strong) {
    function one(i) {
      var m = SEED.matched[i];
      return '<div class="cu-qm" data-state="matched">' +
        '<div class="cu-qm__head"><span class="cu-box" data-on="1">' + ic('check') + '</span>' +
          '<span class="cu-qm__t">' + esc(SEED.questions[i]) + '</span></div>' +
        (strong
          ? '<div class="cu-qm__meta"><span class="cu-badge">' + ic('sparkle') +
              'Matched from your recording</span><span class="cu-qm__at">' + esc(m.at) + '</span></div>' +
            '<p class="cu-label cu-label--said">What they said</p>' +
            '<blockquote class="cu-said">' + esc(m.quote) + '</blockquote>' +
            '<div class="cu-qm__go"><span class="cu-btn cu-btn--text">' + ic('right') +
              'View in transcript</span></div>'
          : '<p class="cu-qm__thin">' + esc(THIN[i]) + '</p>') +
      '</div>';
    }
    return appBar(SEED.title, SEED.today, { trail: 'kebab' }) +
      '<div class="cu-scroll">' +
        '<div class="cu-card cu-card--tabbed">' +
          '<div class="cu-sec"><b>Your questions</b><span>6 of 6 matched</span></div>' +
          one(0) + one(1) +
        '</div><div class="cu-pad"></div>' +
      '</div>';
  }

  function artSource(root) {
    staticFrames(root.querySelector('[data-frames]'), [
      function () { return sourceCard(false); },
      function () { return sourceCard(true); }
    ], { max: 0.62 });
  }

  var BUILD = {
    hero: artHero,
    order: artOrder,
    source: artSource,
    prepare: artPrepare,
    widths: artWidths,
    match: artMatch,
    permit: artPermit,
    modes: artModes,
    lab: artLab
  };

  PF.initCarryUI = function (scope) {
    scope = scope || document;
    var nodes = scope.querySelectorAll('[data-cu]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el._cuDone) continue;
      el._cuDone = true;
      var fn = BUILD[el.getAttribute('data-cu')];
      if (fn) fn(el);
    }
    gallery(scope);
    watchFit(scope);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { PF.initCarryUI(); });
  } else {
    PF.initCarryUI();
  }

})(window.PF);


