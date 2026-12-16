# Current state

As of 2026-12-15 on `main` (the sections below Recently shipped describe older states and are kept as the record).

## What ships today

- Hero: a self-playing chat thread. Message 1 `Hello Team.` (plain text);
  message 2 "I'm Sarthak Sahoo, a Product Designer based in Austin, TX" with the
  workspace illustration; message 3 "I've designed *human-centered* products in an
  AI-saturated world." with the hands illustration, reaction chips, then the
  invitation (now Browse more, inside the conversation).
- Three states at every width (INTRO → CONVERSATION → PORTFOLIO, `data-landing`
  intro → ready → work). **Intro**: after the loader the message animation plays
  alone. **Conversation** (on `pf:cta`): the introduction clears (480ms), the box
  stands empty (720ms), and the conversation begins in the same place; nothing else
  on the page is laid out, however many turns. **Portfolio**: only an explicit
  choice opens it: Browse more in the conversation, Projects or About in the
  navigation, or a deep link. The phone cascade is gone; reduced motion gets the
  same states without the movement. See
  [design-system.md](design-system.md#landing-states-jsrevealjs-css16-revealcss).
- The conversation (js/ask.js): "I believe design is how we make decisions visible,
  understandable, and easier to act on.", "Where would you like to start?", three
  questions, Browse more, and nothing else. *What are you currently working on?* is
  the cryptography explainer, marked in progress, with its own three follow-ups.
  Answers are shown by kind: a project as a large film still with its caption; a
  flow of connected thoughts drawn one link at a time and ending on the project; the
  employers from *Where I've been*; the illustration; the decks and where to listen.
- Navigation as a quiet companion: on desktop a row of five text links in the
  conversation's own box (Start here, Projects, Illustration, Music, About); below
  960 the same five in a menu beside the theme switch, fixed to the top corner
  (js/sitenav.js).
- Trusted By (four logo bubbles: CVS Health, Natera, PNC, CG Infinity) is built but
  not shown since the decision state was retired. Worked With (`.hero__clients`, below 960): CVS Health, CG Infinity, PNC, First United.
- Natera appears in the *Where I've been* timeline and, at the owner's request
  (2026-10-20), in the Trusted By bubbles, and (2026-10-24, the owner's brief named it)
  in act two's *Where have you worked?* answer, which reads that timeline.
- Project order and URLs: see [portfolio-architecture.md](portfolio-architecture.md#pfprojects-display-order-everywhere).
- `/slop/` is published and consistent with the rules (og:type `article`,
  canonical `…/slop/`, PDF at `/slop-audit.pdf`, zero relative `assets/` references).

## Open items

1. `social-preview-v2.png` (the og:image) still shows the old "Hello Team :)" greeting.
2. `PF.PROJECTS` lists Scale as `soon` with no route; its slide links to `/scale-market`.
3. No favicon; `/favicon.ico` 404s. Pre-existing.
4. Act two's lines (`PF.ASK` in js/ask.js) are drawn from text already on the site:
   the cards, the case studies (Carry's testing and AI-boundary sections, OptiFlow's
   review loop), Off the clock, and the owner's own wording for the philosophy line and
   the four steps of *How do you approach complicated problems?*. They are the
   owner's to rewrite in their own words.
5. Ultrawide: the Figma ideation's evidence shelf (cards beside the conversation that
   fly into the grid) was not built. Flows stay inside the conversation's column on
   every width (the measure rule); on desktop they step across it.
6. The quick links are hidden once the page is open between 960 and 1799 and from
   2400 up, where the margin would meet the cards; the page is its own navigation
   there.
7. TexCivic's case study (`/texcivic/`) sets its headlines in Inter 400: Figma's display
   face, Schibsted Grotesk (OFL), is not in the repository. Adding it needs the owner's
   go-ahead to download the font files.
8. `python3 tools/check.py` (every section) stops in `copy`, which still reads the old
   `.hero__thread` landing; `routes`, the section the deploys use, passes.
9. The OptiFlow prototype slot (`ecs`) keeps its one-time setup on the iframe element,
   as TexCivic's did; leaving a project reloads its frame (measured on TexCivic), so its
   setup may not run again on return. Not measured on OptiFlow.
10. `tools/check.py theme` still expects a light toggle; the site is dark only since 2026-12-15.
11. First United has no case study on the site (only the Framer page); the owner skipped it in the 2026-12-15 order. Its result (business-account creation time -70%) is not shown anywhere yet.
12. axe passing is not a WCAG conformance claim: no manual screen-reader or keyboard audit has been run since the recruiter pass.

## Recently shipped

- **2026-12-15: Case studies read as a vertical slideshow** (`b1774c8`, rollback `rollback/pre-slides`). Owner: everything was "grouped too close" and the boxed cards looked like "ai slop". On the five page-mode studies every state is at least one screen tall with its content centred and 12vh of air above and below (216 to 300px between states at 1440, was 64 to 112); a new section adds a rule; no snapping. The decisions and trade-offs move below the first visual as their own slide (serif headline, numbered rows). Summary and decisions are hairline rows with no boxes, tints or rounded corners, OptiFlow's summary included (its layout otherwise unchanged). Measured at 1440 and 390: no horizontal overflow, no console errors; routes harness passes.
- **2026-12-15: Recruiter pass** (`eb5e71e`). For recruiters who give the site under 30 seconds. The Loading plays 2.2× (6.4–6.6 s → 3.2–3.3 s, measured; `vf/frame.html` untouched: `loading()` raises every animation's playbackRate and wraps the frame's `setTimeout`). Hero: "I'm [portrait] Rocky, a Product Designer based in Austin, TX." with a new subtitle. Every case study opens with Problem / Role and team / What shipped / Result (owner's numbers exactly: PNC submissions +55%, completion time -30%; OptiFlow manual review -70%, with its whole-system qualifier; TexCivic 70% vs 10%, with the two studies behind it), then *Decisions and trade-offs* ending in a before/after, every line drawn from the study (`DEC` in app.js; OptiFlow's board, including its `CS5_PRE` copy; `texcivic/index.html`). Order: Carry, TexCivic, SBL, OptiFlow, then the rest. Resume (the owner's PDF, `/Sarthak-Sahoo-Product-Designer.pdf`, published as is at the owner's word) is the solid pill in every header and the phone menu; Book a call is a quiet link. axe-core 4.14 (WCAG 2.0–2.2 A/AA tags): 0 violations on 10 routes at 1440 and 390, after fixing OptiFlow prototype contrast, label-in-name (a runtime pass puts visible text first), and phone prototypes (inert scaled previews; Full size shows them 1:1, panned). Copy sheet: side-session notes, `recruiter-pass-2026-12-15.md`.
- **2026-12-15: Case studies read as pages; dark only; copy cut by about 30%** (`2752896`). The five deck studies open as a scrolling page (the stage is one click away); the light theme and its toggle are gone; case-study copy 3,893 → about 2,760 words, About about 25% shorter, qualifiers kept.
- **2026-12-12: Landing, the five logos move again** (`7ca04b3`, rollback `rollback/pre-logo-marquee5`). Owner: "it's a logo marquee, not static". The row below becomes a seamless marquee (`.w05-lgrow` > `.w05-lgt`: the list, then an aria-hidden copy, translateX -50% -> 0 over 34s, the old marquee's speed for this shorter set), 520 px wide on desktop (x scale), the column's width on phones; faded ends; hover, focus, the site's pause and reduced motion hold it. Same marks, order, place and spacing.
- **2026-12-12: Landing, a static five-logo row** (`32f7526`, rollback `rollback/pre-logo-row`). The identity line ("Sarthak Sahoo · Product Designer · Austin, TX"), its Odia name and the "Previously worked with" label are gone; both names stay in the header. The marquee is replaced on the Landing by a still row (moving again the same day, above) of Natera, PNC, Cognizant, First United and CVS Health (`.w05-lgrow`, assets/vf/w05.js buildHero), 40 px under the supporting line as the introduction's last element, at every range including phones and tablets (the airport fits below it). Each mark is the board's own mask with its normalised height, one ink at .72. The column settles up to 56 px lower where there is room above the pill; between 1024 and ~1300 View Projects sits under the row, left of the pill. The board's marquee stays in place, hidden and out of the tab order. Measured at 375 through 3440 wide: no overlap, no horizontal overflow. Figma not updated.
- **2026-12-11: Landing, labelled logo group** (`046354c`, rollback `rollback/pre-logo-group`; superseded the next day). A "Previously worked with" label over the marquee, 32 px under the identity line (was 65), marks at .74, and heights optically normalised in tools/vfinal_build.py LOGOS: 38 x aspect^-0.45 x (ink coverage / 0.30)^-0.25, still in use by the row above. A full `vfinal_build.py` run rewrites every board (they have drifted from the builder), so only the six Landing boards' `--h` values were changed.
- **2026-12-11: TexCivic scroll, stages visual, headings.** `4092f43` removes the proximity scroll snapping (owner: "scroll is too sensitive"; every page is one viewport tall, so each flick snapped a page). `190f06e` re-exports `cs-2525.webp` after fixing the stage titles' overlap in Figma (414:2525). `0edce21` (rollback `rollback/pre-tc-titles`) rewrites 17 chapter headings to lead with reader outcomes and accuracy from the visuals and Figma 371:2279 (Homepage Discovery Redesign); the redesign's figures are measured on the build, so they read "in my redesign". Before and after: [texcivic-title-proposals.md](texcivic-title-proposals.md). Open: whether that redesign is live; Contents names unchanged.
- **2026-12-11: TexCivic, one viewport per page** (`d1b1bdd`, rollback `rollback/pre-tc-pages`). The owner's second brief replaced the spacing-only rhythm, whose gaps let the next section show on short screens. The cover (white, title set large) and Contents (12/11 grid) are full-viewport pages; each chapter is one page per idea, `min-height: 100dvh`, with type and visuals sized from both viewport axes (`--u`, and `--avail` measured by the page script), a reading width capped at 2376 px on ultrawide and 2560 on 4K, and proximity snapping from 1024. Measured at 1280x720 through 5120x1440 and 3840x2160: every page is exactly one viewport except the FAQ. The texascivic.org link is ink (cover) or white (cobalt), underlined with its arrow; no cobalt link. Figma not updated for this pass.
- **2026-12-11: TexCivic editorial rhythm** (`1c8c5c3`, rollback `rollback/pre-tc-rhythm`). `/texcivic/` drops the rule above each section; spacing alone separates the story (`--gap-out` between sections, `--gap-in` between ideas, both in `dvh`). Three moments sit on full-width TexCivic cobalt (#254FA0, Figma `ec/cobalt`) with white words: the problem (04), the finding that set the direction (08) and the closing reflection. No visual sits on cobalt. texascivic.org is a text link with a drawn diagonal arrow, cobalt on paper and white underlined on cobalt. Figma: V4wcL2bzXqhitRq1bHBD1g, frame 452:2736 (revised 1440, beside the original 414:2333, with a note comparing them); the phone frame 416:3925 was not revised.
- **2026-12-10: Plain-English copy pass** (deploy 56). Every fixed-stage state explains the situation before the decision and stands on its own; OptiFlow and TexCivic got copy-only fixes. Before and after: [case-study-copy-pass.md](case-study-copy-pass.md).
- **2026-12-10: Owner-confirmed evidence** (deploy 55). Audit: I was the only designer, and engineering shipped the row pattern. Carry: teammates moderated and I observed. SBL: no primary research, internal platform, relationship bankers. Specimen's cost figures were narrowed to what the internal data covers. No exact values were recovered; see [case-study-evidence-record.md](case-study-evidence-record.md).
- **2026-12-10: Storytelling pass on the five fixed stages** (deploys 53–54). Every stage uses the
  same seven sections in Double Diamond order (Overview, Discover, Define, Develop, Deliver, Outcome,
  Reflection); problems come before their fixes and deliverables before their results; headlines say
  what their subtitles show. The stage's muted tone and its spacing no longer vary with each page's
  CSS. Audit, owner questions and what was left alone:
  [case-study-storytelling-audit.md](case-study-storytelling-audit.md). Rollback:
  `rollback/pre-story-dd`, `rollback/pre-story-polish`.
- **2026-12-10: Five case studies as fixed stages.** SBL, Craigslist, Carry, Specimen and
  Audit are each one persistent viewport stage (`deck()` and `DECKS` in assets/vf/app.js).
  Each state has an eyebrow, a headline that states a finding or decision, a subtitle, an
  optional context line and one visual. A vertical progress column jumps straight to any
  section. Scrolling crossfades the states in place and reverses on the way back up, with
  no carousels, parallax or large movement; reduced motion has no transitions.
  - **Copy.** It is first person and written from each page, its FAQ and its own artifacts,
    with no em dashes. Each story has its own length: 11, 13, 13, 14 and 16 states.
  - **Live demos and tables** are moved into the stage rather than copied, so they still
    work, and *Full write-up* puts them back in the original page.
  - **Alternatives.** *Read as a page* gives a non-animated reading of the same states, and
    *Skip to questions* goes straight to the twelve-question FAQ, which follows the stage.
    Both are kept in sessionStorage `vf-dk-mode` and survive Back/Forward.
  - **Phones** keep the stage. Artifacts are scaled whole, never cropped, with a *Full
    size* inspection, and *Details* shows the whole text.
  - **Rollback.** Each study has a rollback tag, `rollback/pre-deck-<study>`.
  - **Storyboards.** Figma page 1126:2 holds one section per study; the library row is
    1131:121.
  - **OptiFlow** keeps its own slides.
  - **Scope.** Cryptography and Scale were skipped: the brief said nine projects, the owner
    said seven.
- **2026-12-10: Phones fit wide artifacts instead of panning** (`fitwide()`, dcb42a6).
  Below 768px, the one artifact in a sideways-scrolling box is scaled whole to the
  column. This covers SBL's state table, Craigslist's hero comparison, the Carry and Audit
  tables and OptiFlow's pipeline. Wider screens are untouched.
- **2026-12-09: Questions a hiring manager might ask.** Every on-site case study (SBL,
  Craigslist, Carry, OptiFlow, Specimen, Audit, TexCivic) ends with the same twelve
  questions in three groups, each answered in two or three first-person sentences drawn
  from that case study, with one visual read off the same page (a clone, inert, scaled to
  420 px tall at most, with View larger in a dialog). It is the only accordion: `expand()`
  in app.js opens every other `details` and `.acc` for good, and `fold()` (More detail) is
  retired but kept. Answers and visual selectors live in `assets/vf/faq.js`
  (`window.VF_FAQ`); TexCivic carries its own copy in its page, in its own type and cobalt.
  Several open at once, none closes another; without script TexCivic's stay open.
  No authentic visual distinct from the others exists for SBL Q9, Craigslist Q4, Q9, Q12
  and OptiFlow Q1, Q6: those answers stand alone. Cryptography Explained and Scale have no
  case study on the site, so no FAQ. Figma: page 1110:2. Rollback: `rollback/pre-faq-01`.

- **2026-12-09: TexCivic, the ninth project.** Projects shows TexCivic as 09 at every
  width: a records-room illustration (Figma bPL6MGssvoxu8FVo2wGaRU, page 912:2), its
  story, then TexCivic itself, live and opened on "I rent", with the room dimmed behind
  it. The story replays every 9 s unless the visitor is using the product (input in the
  last 8 s, or focus inside it); a change of project cancels it; reduced motion shows the
  finished scene. The CTA opens `/texcivic/`, a page of its own built from Figma
  V4wcL2bzXqhitRq1bHBD1g, "03 · Portfolio Case Study" (frames 414:2333, 416:2333,
  416:3925); every word is the frame's, and each visual is the frame's own group exported
  as 2x WebP. Five labels in that file wrapped mid-word because of non-breaking spaces or
  a 1 px box; they were fixed in Figma before export. Back returns to Projects on TexCivic
  (from Projects), or to `/` on direct entry. Rollback: `rollback/pre-texcivic-01`.

- **2026-10-26: ultrawide isolation.** At 2100 and up the profile column was laid
  out (invisible) beside the centred conversation, and *Schedule a call* was visible
  next to the intro and the conversation at every desktop width. Both now wait for
  the portfolio state. `tools/check.py uw` covers 2100, 2400 and 2560.

- **2026-10-24: a minimal, direct entry.** Conversation-only until the visitor
  chooses the portfolio, at every width (the phone cascade, its scroll and focus
  hatches, and reduced motion's opt-out are gone). Quick links moved from the far
  left margin into the conversation's box and cut to five; the conversation lost its
  "Start here" and "Ask next" labels and Ask something else; Browse everything is
  Browse more. Current work is the cryptography explainer, marked in progress.
  Figma: section 09.

- **2026-10-24: act two.** The conversation became a second act in the same place
  rather than a continuation under the introduction: clear, empty beat, philosophy
  line, then a guide whose questions read as questions about the designer
  (*What are you currently working on?* among the first three). Answers by kind:
  film-still projects, animated flows with measured SVG connectors, employer logos,
  illustration, music. Desktop quick links; below 960 a fixed menu paired with the
  theme switch. `tools/check.py ask nav` covers it. Figma: section 08.

- **2026-10-23: the conversation after the introduction.** The passive See the work
  ending became an authored assistant (`js/ask.js`, `css/35-ask.css`, `PF.ASK`): the
  question, low-saturation gradient prompts, the visitor's choice as a tinted note,
  answers that acknowledge the question, evidence cards that reuse each project's
  slide (title, copy, link and live preview), path-dependent follow-ups, folding
  history, Browse everything through the existing gate. Desktop and ultrawide scroll
  inside the thread box; below 960 the conversation grows with the page. Reduced
  motion answers at once. `tools/check.py ask` covers it. Figma: *Portfolio Assistant —
  Wireflows & Interaction*, section 07. All copy is drawn from site text; the owner
  should still read every line (open item 4).

- **2026-10-20: LiveFront copy.** Title "Redesigning Craigslist for faster used-car
  discovery"; the description frames it as a paid product design brief with LiveFront
  (deliberate wording: not a design challenge, take-home or shipped client work).
  `PF.PROJECTS` context and README match.

- **2026-10-20: LiveFront challenge as project 01.** "Redesigning Craigslist's iPhone app
  for clearer used-car search", from the Figma file; a drawn, looping HTML/CSS phone
  (`css/34-livefront.css`), CTA "view project" to the public deck. The lower Key Industry
  Projects section is hidden at ≥960. README.md is the repository's portfolio page.

- **2026-10-20: See the work is the only gate.** The decision state (identity, and on
  laptops the browser, assembling at the invitation) is replaced by `ready`: the
  invitation and nothing else. The press opens everything in one 320ms transition.

- **2026-10-20: project order.** Carry, Cryptography, OptiFlow, Specimen Kit, Design
  System Audit lead; Design Governance, PNC, Missing Information, Scale follow. The
  carousel now sorts by `data-rank`, which fixes it disagreeing with the ultrawide grid
  (DSA and Cryptography had been swapped between the two).
- **2026-10-20: optical lift and ultrawide shift.** Desktop intro/decision sit a third
  of the free height from the top. Ultrawide centres the conversation for the intro
  only and moves it to its established place as the decision begins.

- **2026-10-20: browser in the desktop decision state; sequence 30% faster.** At
  960–2099 the Project Browser arrives with the decision state (finalpart.jpg) and
  See the work opens the rest. The message sequence is paced by one `--msg-pace: 0.7`
  read by both CSS and `thread.js`.

- **2026-10-20: three landing states.** Implemented from `finalpart.jpg` (decision)
  and `finalstate.jpg` (work). Structural centring replaced the `--solo-x`/`--solo-y`
  transforms; See the work became a real gate; the Trusted By 2×2 bubbles were added;
  the unused `px-smiley` sprite went too.

- **2026-10-20: landing page.** Message 1 is `Hello Team.`; the smiley, its sprite
  symbol, sizing, bob animation and greeting data (`'Hello Team :)'` in
  `js/thread.js`) are gone. While the conversation is alone on desktop and
  ultrawide it is centred down as well as across (later replaced by the structural
  landing states above). `<html>` defaults
  to `data-theme="light"` in the markup, so a dark-OS visit with scripts off is
  light too. `tools/buildslop.py` and `tools/check.py` added.

- **`b38798c` (2026-10-19): OptiFlow walkthrough labels use colons.** The label
  strings in `assets/app-2.js` changed from `—` to `:` so they match the static
  markup. Approved by the owner after the [app-2.js audit](#assetsapp-2js-audit-2026-10-19) below.

## `assets/app-2.js` audit (2026-10-19)

The repo copy (40,826 bytes) was compared with the copy in the retired
`candidate-build` folder (40,709 bytes, last modified 2026-09-17 02:07, about
three hours after the repo version was committed in `e460fa8`). Both are 1,000 lines.

- **With comments stripped, the only differences are the label strings in four
  assignments in `ofw.js`** (the OptiFlow walkthrough), where `—` becomes `:`:
  `197 — Authorization Missing` / `PR — Patient Responsibility` in the feedback
  panel (`[data-fbtag]`), the snackbar (`[data-snacktext]`, `Removed: …` /
  `Added: …`), and the two `.ofw-t` tag chips the add sequence writes. No logic,
  timing, selector or control-flow change.
- Every other difference is comment punctuation in `ofw.js`, `peek.js` and
  `bim.js`. That pass also introduced a few comment blemishes (two trailing
  spaces, a lost indent before `(4, 2, 1)`, `bim.js.` for `bim.js —`). Harmless.
- **Visible consequence (before the fix):** `index.html` already used the colon
  style in the walkthrough's static markup (`PR: Patient Responsibility`,
  `197: Authorization Mis…`, `M62: Missing Auth Co…`), but `app-2.js` overwrote
  those labels with the em-dash form once the walkthrough ran, so the same tag
  switched punctuation mid-sequence.
- **Resolution: shipped in `b38798c`.** Only the label strings changed (5 lines,
  across the 4 assignments); the comment-punctuation edits were not adopted.
  Verified in the browser: across the Add and Remove sequences every tag,
  feedback and snackbar label used colons, with no em dashes and no console errors.
  The repo's `app-2.js` now matches the candidate's code exactly; only comments differ.

## Reversed decisions — do not reinstate

These were built and then explicitly rolled back. If you find traces, flag them;
if any doc describes them as current, that doc is wrong.

1. The broad copy-simplification pass across the Project Browser and bento cards. The brief copy in the design-system doc is what survives.
2. The earlier desktop/ultrawide progressive-reveal staging (`html:not(.pf-work)` plus a single-column `.hero-card`). The current sequence is a later, different design. (Its First United Bank URL was kept.)
3. Centring or width-capping the stage-1 hero by changing the conversation column's
   width. Superseded in part: the intro is now centred by changing the *outer* tracks,
   which keeps the middle track's width exactly; anything that changes that width is
   still out.
4. Revealing on messages 1 and 2. Replaced by the single `pf:cta` cue.
5. The `matchMedia` system-theme listener and media-scoped `theme-color` metas.
6. `transition: opacity 0s linear 86400s` as a one-way illustration hold. Replaced by state-gated `msg-reveal`.
7. Scaling `.slot` to contain an overflowing embed. Scale `.slot > img`.
8. Revealing anything on `pf:cta` at ≥960 (the "decision" state: identity, Trusted By,
   and on laptops the browser, assembling at the invitation). The invitation shows
   See the work and nothing else; only the press opens the page.

## Handoff discrepancies (code wins)

Found when checking the original handoff document against the repo on 2026-10-19:

- `index.html` (2,574,392 bytes), `slop/index.html` (2,574,295), `assets/app-1.js`
  (565,496) and 46 of the 47 asset files are byte-identical to the old candidate
  build. `assets/app-2.js` differed; see the audit above. The repo is production.
- `index-1.html` is **not** in the repo (deleted in `bbb9309` / `c969442`).
- `social-preview.png` is **not** in the repo (deleted in `a49ce61`). Only
  `social-preview-v2.png` remains, and both pages' `og:image` point at it.
- `robots.txt` and `sitemap.xml` are **not** in the repo (so not deployed); copies exist only in the old candidate build.
- `README.md` and a commented `.gitignore` exist; the handoff didn't mention them.
- Besides Be Vietnam Pro and Cormorant Garamond, the file self-hosts Fraunces,
  a Playfair Display subset, Sora and Inter (case-study/embeds).
- The spacing scale runs to `--s-7` (144px), not `--s-6`.
- Theme resolution and stage arming are one head script, not two; the loader sits at the top of `<body>`, not in `<head>`.
- `msg-clay` keyframes animate transform and box-shadow as well as opacity.
- The handoff described deployment as manual uploads through the GitHub web UI
  with an upload manifest. **Superseded:** the owner now pushes from this
  checkout, and a push to `origin/main` deploys.

## Local copies that are not part of the workflow

- **Canonical:** `~/Documents/productdesign-claude`, a clean clone tracking `origin/main`.
- `~/Downloads/GitHub/productdesign` is a **stale clone** (1 ahead / 127 behind
  as of 2026-10-19, modified `index.html`, untracked `social-preview-v2.png`).
  It is not used, not reconciled and not a source of truth. Don't commit from it.
- `~/Documents/Claude outputs/candidate-build/` is the **retired build folder**
  from the manual-upload era. It's only a reference for the `app-2.js` audit above.
