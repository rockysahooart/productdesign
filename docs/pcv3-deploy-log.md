# PCV v3: deploy log

The isometric project scenes, with each project's own artwork standing inside them, shipped to production incrementally (owner's standing authorisation, 2026-12-08: design, implement, test, deploy, verify, continue).

**Sources**
- Figma `bPL6MGssvoxu8FVo2wGaRU`:
  - desktop reference: page 912:2, section 924:2, *Set 3 · Scenes labelled with the real artifacts*;
  - mobile: page 949:345, frames `Mobile PCV v3 · …` (964:2 … 964:4222);
  - backdrop exports: `Export · backdrop …`, with the artwork hidden.
- **Rollback:** tag `rollback/pre-pcv3`, which is a141fab, production before this work.

## Deploy 1 · f67928c · phones and tablets (2026-12-08)

**What changed**
- On phones and tablets, each project in the Projects accordion now shows a 3:2 isometric scene (`assets/vf/pcv3/scene-NN.jpg`, 1080 × 720).
- Each scene is recomposed from its Set 3 desktop scene by camera framing: a uniform scale and a crop, with no vertical squash.
- The board's own `.art` (poster, live prototype or SVG) is moved, whole, into the scene's slot and scaled to fit.
- No glass plinth under a scene.
- Desktop is unchanged.
- Files: `assets/vf/app.js` (`PCV3` and its `fit()` branch), `assets/vf/w05.css` (PCV v3 block), `assets/vf/w05.js` (plinths skip scenes); `tools/bust.py` re-run.

**Per project**

| Project | Artwork in the slot | Moving? |
|---|---|---|
| 08 SBL | static poster | no |
| 01 Craigslist | `.pf-live` | live, interactive |
| 03 Cryptography | `.pf-prev` | live, animated |
| 02 Carry | `.pf-prev` | live, animated |
| 05 Specimen | photograph | no |
| 10 Scale | `iframe.sw-live` walkthrough | live, animated |
| 06 DSA | `.dsa3` SVG | no |
| 04 OptiFlow | static poster | no |

No prototype was lost. The internals of every prototype are untouched: same iframes, same observer pause.

**Tested (device emulation in Chromium, not hardware)**

Viewport fit at 375 × 667, with the row scrolled to sit under the 68px header:

| Element | Position (px) |
|---|---|
| Row | 68–144 |
| Scene | 144–362 |
| Title ends | 446–477 |
| Impact line ends | 546–577 |
| CTA ends | 619 |

- At 375 × 667 the title used to start at 911px. It now ends by 477px.
- At 768 × 1024: scene 560 × 373, impact line ends at 709px.

Other checks:
- In every project, the artwork sits inside its scene.
- No horizontal overflow: `scrollWidth` equals `innerWidth` at 375 and 768.
- No filters and full opacity on `.art`.
- Zero console errors.
- Desktop at 1440: no `.pcv3` elements, the Orbit is unchanged.
- `vf/frame.html` is unchanged against 7e06a1f, so the Loading is protected.

Verified on production after the deploy, emulating 375 × 667:
- `app.js?v=bfc3eeea20` served;
- all eight figures carry the scene;
- the four live iframes are visible;
- Carry with its row open shows 2 of 2 animations running, and 0 running once it closes, so it pauses.

**Remaining issues**
- **Not tested on hardware.** No physical iPhone testing was possible from here; everything above is emulation.
- **Real Safari is shorter.** With its toolbars, an SE shows about 550–580px. The title still fits; on the longest two-line titles the last line of the impact line may sit under the toolbar.
- **The last row can't reach the top.** When OptiFlow, the last row, is opened, the page end stops it scrolling to the top, so its impact line falls below the fold until you scroll. Its title is visible.
- **Desktop.** The Orbit still shows the artwork alone on the 05W city stage; it does not have the Set 3 scene yet. The next increment is below.

**Design team review**

*Simulated personas; opinions, not evidence.*

- **Iris (visual):** the scenes carry the Set 3 warm-dark ramp toward the artwork, and the figures stay readable at 327px. Specimen's mint photograph is the loudest block. It is authentic, so it stays.
- **Theo (HTML and animation):** the artwork is moved, not copied. Live frames keep the board's observer, and closed rows pause.
- **Ada (hierarchy):** the order now reads number and name, then the scene, then the title, then the impact line, without a scroll.
- **Kenji (responsive):** one 3:2 rule from 327 to 560px wide, and no per-device offsets.
- **Felix (QA):** the measurements above. Hardware is not covered.
- **Paul (system):** phone and tablet now share the Set 3 language; desktop is the gap.

## Deploy 2 · 2026-12-08 · 6c843bf · Specimen (05) and SBL (08) everywhere

Rollback: `git revert 6c843bf` (or tag `rollback/pre-pcv3` for everything PCV v3).

**What changed.** `app.js scene3()` converts the board's 05 and 08 artworks before mount, on the desktop board (`.stage`) and the phone board (`.arts`), into the 3:2 Set 3 scene with the artifact in its Figma slot (frames 964:2 and 964:3204). The SBL slot is the original PNC prototype (`pf-prev` k4, dark, `DIAG.pnc` layer; NAT[4] patched to 1200×720 at runtime, unused by any other slot). Specimen's slot is the 1400×1989 kit photograph, the only authentic artwork in the repo (no animated prototype exists). Glass, shadow, plinth and brackets stay in the DOM because the board's `top0`/`glass()`/`r5*` code reads them, and are hidden. `w05.js placeArt()` gives a 3:2 scene the column between index and panel (32 px clear, ≤1.6× the box). Grid cards 05 and 08 use `assets/vf/pcv3/card-05.jpg` / `card-08.jpg` (Figma exports). The other six projects, the Landing VFINAL and `vf/frame.html` are unchanged.

**Measured (local, then production).**
- Desktop 1170×731, 1440×900, 2560×1440: scene clear of index and panel; `scrollWidth = innerWidth`; zero console errors on the current build.
- SBL live in the Orbit: 3–7 animations running when selected; 0 running, iframe `visibility: hidden` after selecting Carry. Carry still live.
- Phones 375×667 and 390×844: art fills the 3:2 figure (327×218 / 342×228), titles at the same rows as deploy 1 (bottom 446–477 at 375), SBL running while its row is open, 0 when closed.
- Home route unchanged, no errors.

**Limits.** Emulation only (built-in browser), no hardware. The Orbit page has no light variant to check. The OptiFlow last-row scroll item from deploy 1 is still open.

**Team review (simulated personas; opinion unless marked evidence).**
- Iris (visual), opinion: the two scenes now read as one family with the phones; the dark PNC card is small at Grid size.
- Theo (animation), evidence: prototype internals untouched; play/pause measured as above.
- Kenji (responsive), evidence: no overflow at any width tested.
- Felix (QA), evidence: zero errors on the current build, desktop and phone, local and production.
- Paul (system), opinion: 05 and 08 now differ from the six city-plinth arts on desktop; consistent once those move too (on hold by brief).

## Deploy 3 · 2026-12-08 · 0ec29f0 · SBL as the exact Set 3 frame

Rollback: `git revert 0ec29f0` (returns deploy 2's live PNC slot).

Owner: "the sbl lending scene doesnt need the animation, just use the exact visual from Set 3 · Scenes labelled with the real artifacts". SBL (08) is now Figma 924:2515, 'Scene+ · Securities-Based Lending' (1920 × 1080, title, banker console and collateral-account captures with their labels and leaders), as one still image, `assets/vf/pcv3/set3-08.jpg`, in a 16:9 box in the Orbit, the phone accordion and the Grid card. The PNC prototype slot and the NAT[4] runtime patch are removed. `card-08.jpg` (deploy 2) is no longer referenced but is kept.

Measured: Orbit 1440×900, the image loads at 1920 px, no iframe, `scrollWidth = innerWidth`, zero errors (local and production). Phone 375×667, the figure is 327×184 (16:9), with the title below it at 352–443. Specimen is unchanged. Emulation only.

## Deploy 4 · 2026-12-08 · b997aa5 · desktop Orbit, all eight as Set 3 frames

Rollback: `git revert b997aa5`.

Owner: "the orbit is only for desktop. i also dont see the rest of the projects updated on the orbit" → "Swap all eight now". On the desktop board every project's visual is its exact Set 3 frame (Figma section 924:2: 924:5, 924:334, 924:562, 924:1247, 924:1615, 924:1826, 924:2515, 924:3143), exported at 1920 × 1080 as `assets/vf/pcv3/set3-NN.jpg` (230–410 KB each, about 2.5 MB for all eight), and shown as one still image in a 16:9 box. Craigslist, Carry, Cryptography, OptiFlow and Scale no longer run their live prototypes in the Orbit; their case studies keep them. Carry's Orbit "Explore" button went with its prototype. The Grid cards use the same frames. Phones and tablets are unchanged: Specimen keeps its 949:345 slot composition, SBL its Set 3 still, and the other six their deploy 1 scenes and live prototypes.

Measured: at 1440×900 all eight load at 1920 px, with no Orbit iframes, no overflow and zero errors, locally and in production. 1170×731 and the 2560 Grid were checked by screenshot. At 375×667, Craigslist is still the live scene. Emulation only.

Note: the separate "Orbit as an isometric wheel" session is redesigning the same desktop Orbit on its own branch; merging it will need to reconcile with this.

## Deploy 5 · 2026-12-09 · 19649c0 · Projects on black

Rollback: `git revert 19649c0`. Owner: "on the projects page, eliminate the city background and replace it with black for now". The Projects page draws no city; its ground is black. Landing is unchanged.

## Deploy 6 · 2026-12-09 · 36d54e6 · Craigslist's two Set 3 screens live

Rollback: `git revert 36d54e6`. Owner's correction "Preserve Both Set 3 Screens". The board's Craigslist art runs two instances of the case study's own iPhone prototype (Home at 0 s; Cars & trucks at 1.25 s) in the two Set 3 rects (`twin()`, LIVE2).

## Deploy 7 · 2026-12-09 · 907be98 · desktop: full-viewport scenes replace the Orbit

Rollback: `git revert 907be98`, or tag `rollback/pre-scenes` (= 36d54e6).

Owner steer "Full-Viewport Project Scenes Replace the Persistent Orbit", plus the correction "Preserve Both Set 3 Screens" and the "Title legibility pass". On a desktop (W05.range 'd', ≥1170×731) the settled Projects page shows one project at a time, as its Set 3 frame across the viewport. No wheel, no plinth. Details are in the `scenes()` comment in `assets/vf/app.js`.

- **Backdrops.** `scn-NN.jpg`, exported from Figma clones 967:*/968:*. The title is hidden, and so is the static capture wherever a screen runs live.
- **Relit title band.** Every environment surface within the band (frame x 80–1040, y 60–350, falloff 190) is darkened toward #0E0C0A, highlights more than shadows (up to 62%). Large planes get a shading gradient. Bubbles, labels, leaders and screens are untouched, and there is no overlay.
- **Live screens.**

| Project | First screen | Second screen |
|---|---|---|
| Craigslist | live | live |
| Scale | live | live |
| Carry | live | Set 3 capture: its checked state never applies |
| Cryptography Explained | live: the owner's encryption-coffee-shop film page, self-hosted unchanged as `assets/vf/ecs/film.html`, identical to deployed bc9b5f7 | Set 3 capture: a paused moment its own Play does not resume |
| OptiFlow | live: the case-study walkthrough | Set 3 capture: the reason dialog is only passed through |

  Specimen, DSA and SBL are their approved Set 3 frames.
- **Navigation.** All projects (Grid), previous/next, a numbered rail, arrow keys and horizontal swipe. The wheel no longer changes project over a scene. Transitions run 420 ms; reduced motion swaps instantly.
- **Case studies.** The View case study pill forwards to the panel's own link, so the case study's Back returns to the same project.

Measured (emulation):
- Transitions: 334–368 ms, worst frame 18–41 ms, with the pane visible.
- Fit: no screen crosses the header or the bar, and `scrollWidth = innerWidth`, at 1170×731, 1440×900, 1920×1080, 2560×1080 and 2560×1440.
- Travel and navigation: Landing → View Projects takes about 0.9 s, then the scene appears. Carry → case study → Back lands on Carry. Grid → Scenes keeps the project. ←/→/↓ step.
- Below the desktop range: 1024×768 used the accordion at this deploy.
- Errors and requests: no 4xx and no external requests while cycling all eight scenes.
- Harness: `tools/check.py routes` passes. The `theme` section still asserts the old forced-light rule, which was replaced by Dark first on 2026-11-21, so it fails on main as well. That is stale, not a regression.
- Production: verified with three scenes live.

## Deploy 8 · 2026-12-09 · 18db621 · phones: portrait scenes, left to right

Rollback: `git revert 18db621`, or tag `rollback/pre-mscenes` (= 907be98).

Owner addendum "Full-Viewport Mobile Projects with Horizontal Navigation". Below the desktop range the Projects page is one portrait scene at a time, recomposed from Figma 949:345, not the desktop layout shrunk. The accordion is hidden while the scenes are up. Details are in the `mscenes()` comment.

- **Composition.** Top to bottom:
  1. The project's number and category, its title and its line, on the frame's own dark band. The words never sit on illustration, so legibility comes from the composition and the scene needs no relighting here.
  2. The scene: the frame's own 'scene' and 'scene fade', exported on #15120F as `mscn-NN.jpg`, from clones 975:*.
  3. One large screen standing in front of the scene's lower half.
- **Screens.** Two-screen projects get a switch, labelled with the frame's own labels.
  - Live: Craigslist and Scale both screens; Carry, Cryptography Explained and OptiFlow the first.
  - Cryptography runs in its own phone layout, unscaled, and can scroll inside itself.
  - Everything else is the frame's real capture, exported 3× without its shadow as `mcap-*.jpg` from clones 976:*.
  - Only the screen in view runs.
- **Navigation.** Previous / Next, '02 / 08' with eight marks, and arrow keys. A swipe counts only if it:
  - starts on the scene or the words, never inside a screen or on a button;
  - starts more than 24 px from either edge, which belongs to the browser's back and forward;
  - travels 56 px, at least 1.6× more across than down.
  
  The incoming scene slides in from its side while the old one recedes (380 ms); reduced motion swaps instantly.
- **Header and case studies.** The header and menu stay above the scenes. Case-study Back returns to the project (sessionStorage `mscn`).

Measured (emulation):
- No overflow at 375×667, 390×844, 430×932 or 1024×768. Titles and lines are never clipped.
- Screen sizes at 390×844: phones 192×416, landscape screens 358 wide. At 375×667, phones are 146–159 wide; the words tighten below 740 px tall.
- Swipe tests at 375×667: left → next, right → previous. A vertical drag, a start at the edge, a start on a button and a 50 px drag all do nothing.
- The screen switch shows one screen and sets `aria-pressed`. The menu opens over the scenes.
- Landing → View Projects → scenes works. Carry → case study → Back lands on Carry. Desktop is unchanged (no `#mscn` is built there).
- Production: verified at 390×844, all eight stepped, 5 instances built, no 4xx.
- The Loading animation is untouched (`git diff 7e06a1f -- vf/frame.html` is empty).

**Limits.**
- Emulation only, no hardware. iOS Safari's toolbar resizing and safe-area insets are untested on a device.
- OptiFlow and SBL are desktop applications, so their text stays small at phone width. They are shown flat and unfiltered; their case studies carry them at size.
- 1024×768 tablets get the portrait composition, centred, with the scene at most 760 wide.

**Team review (simulated personas; evidence = measured above, opinion = judgment).**

The question asked was whether the scenes beat the Orbit.

- **Paul** (system), opinion: yes, for the brief's own reason. The work is the first thing seen at a usable size: Craigslist's phones went from about 0.4× to 217×470 at 1440, and the visitor never operates a wheel to reach it. The risk is sameness across eight full-bleed scenes. The Set 3 compositions differ enough to carry it.
- **Iris** (visual), opinion: the relit title band reads as the room's own shadow, not a scrim. Crypto's bubbles stay bright. On phones the band-then-scene order of 949:345 keeps the titles calm. The scene's hard top edge on phones is the Figma composition's, kept on purpose.
- **Mara** (motion), opinion and evidence: desktop scenes move in depth (emerge from behind), phones move across (from the side they come from). The two are related but distinct, as briefed. Timings measured above.
- **Theo** (engineering), evidence: prototypes are read from the site at runtime and never copied or edited. Each builds 480 ms after its scene settles, so no parse lands mid-transition. Hidden instances pause.
- **Kenji** (responsive and gestures), evidence: the fit and swipe matrix is above. iframes receive their own touches, so a prototype's scroll or tap can't page the project.
- **Ada** (accessibility), evidence:
  - Scenes are groups with an 'n of 8' label. The counter is a polite live region.
  - The screen switch uses `aria-pressed`, and its buttons are named with the full labels.
  - Every control is at least 44 px except the switch (34 px tall).
  - Focus rings are visible, and reduced motion is honoured.
  
  Opinion: the eight marks are decorative (aria-hidden); the counter carries position.
- **Felix** (QA), evidence: routes harness passes; no console errors from the scenes (the only errors are the pre-existing dc.js `top0`/`num` ones from earlier loads); no 4xx. Production verified after both deploys.
- **Recruiter persona**, opinion: titles say what was done in plain words, and View case study is always in the same place.
- **Hiring manager persona**, opinion: the live prototypes on the first screen prove craft faster than stills did.
- **Senior UX lead persona**, opinion: the desktop app captures (SBL, OptiFlow) are still small on phones. A tap-to-enlarge would help, but it is new interaction, so it's for the owner to decide.

The Orbit is superseded on desktop by deploy 7, and the phone accordion by deploy 8. Both are still in the code, unreachable while the scenes are up.

## Deploy 9: scene bounds and full-viewport phone illustration (511e34f, e7ff15f; 2026-12-09)

Rollback tag: `rollback/pre-scene-bounds` (2f2c044).

Owner briefs: "CRITICAL FIX | Full-Viewport Scene Cropping & Rendering Audit" and "ADDENDUM | Stronger Title Contrast Through Environmental Lighting".

**Audit (measured, production 1440x900, before the fix)**
- Every backdrop loaded and decoded at 1920x1080. There was no mask, and the scene had no overflow clip. Nothing failed to render.
- Cause: `geo()` used cover sizing (`u = max(W/1920, H/1080)`) and pinned the right edge at x 1880. Visible source x range per scene:

  | Scenes | Visible x |
  |---|---|
  | 08, 02, 10 | 181–1909 |
  | 05, 04 | 177–1910 |
  | 01, 06 | 122–1920 |
  | 03 | 148–1920 |

- At 1512x982 the left loss grows to about 244 px. Oncology lost its packing table and the room's left wall; Craigslist lost its bench and fence.
- Phone: the scene was a panel, and the screen covered most of it. Oncology's room sat almost wholly behind the kit.

**Fix**
- Desktop: per-project scene bounds `SB` in Set 3 coordinates. Each scene is fitted between the header and the bar and never cropped.
- The environment is `sbl-NN.jpg` (2880x1620): the approved export with its scene continued past each edge (Figma 912:2, "Bleed · NN", 984:*).
- Titles keep one type size. The number rail gets the bar's control surface.
- Phone: `mbg-NN.jpg` (1080x2338, Figma 949:345 section 977:2, environment 983:*) is the background of the whole screen.
- The approved crop sits under the words, uncut. The screen covers at most the scene's floor. The screen switch moved under the words.
- Craigslist is tucked so the shopper stays clear at 390x844.

**Verification**
- Every scene's bounds stay inside the window and every live slot clears the bar. No horizontal overflow, no 4xx.
  - Desktop at 1170x731, 1280x800, 1440x900, 1512x982 (production) and 1920x1080.
  - 2560x1080: the room scenes' environment ends before the window edges, so their sides fade into the page colour.
- Phone at 390x844, 375x667 and 1024x768.
- Contrast, worst pixel under the text against the drawn backdrop:

  | Viewport | Eyebrow | Title | Subtitle |
  |---|---|---|---|
  | Desktop 1440x900 | ≥ 6.1:1 | ≥ 7.6:1 | ≥ 4.7:1 (p95 ≥ 7.4:1) |
  | Phone 390x844 | ≥ 6.8:1 | ≥ 15.4:1 | ≥ 12.0:1 |

- Craigslist's phone eyebrow was 4.4:1 before. It was fixed in the scene itself: a deeper relight plus a soft radial shadow inside the environment (Figma 987:2). No overlay is added over the work.
- The routes harness passes. `git diff 7e06a1f -- vf/frame.html` is empty.

**Known trade-off**
- On a 375x667 phone, the screen keeps at least 36% of the height. Craigslist's screen then overlaps the shopper's lower half.

## Deploy 10: phones show the illustration only (2a40ae6; 2026-12-09)

Brief: "MAJOR MOBILE DESIGN STEER | Illustration-Only Projects, Interactive Case Studies". Rollback tag: `rollback/pre-mobile-illustration` (19dd589).

**What changed (phones and tablets, below the desktop range)**
- Each Projects scene now shows only its isometric illustration, its words (index, title, subtitle), the header and the bar (Previous/Next, progress marks, the CTA).
- The screens, captures, the screen switch and the live frames are removed from the phone code, not hidden. `MSC` now only gives each scene's height. Nothing is mounted, so nothing runs.
- New backdrops `assets/vf/pcv3/mill-NN.jpg` (1620x4425, the 1080x2950 Figma frames at 1.5x) come from 949:345, section "Mobile v2 · illustration only" (989:*). The caption labels are left out. The environment is relit darker above (header and words) and below (bar). Design System Audit's sheets are not relit.
- Layout: the scene crop is centred between the words and the bar and is never cut. The portrait reaches the window's edges where it is tall enough. Where the window is wider than the portrait (tablets), its sides fade softly into the page colour.
- Fixed: a quick back-and-forth could leave the screen empty, because a scene's exit animation finished after it had come back. Fixed: on a 768x1024 tablet, the page's closing block showed through over the bar.
- `mbg-NN.jpg` and `mcap-*.jpg` are now unused. They stay in the repository and are not deleted.

**Verified (measured)**
- At 375x667, 390x844, 412x915, 430x932 and 768x1024: all eight scenes sit between the words and the bar, nothing is cut sideways, and there is no horizontal overflow.
- There are 0 iframes under `#mscn`.
- Text contrast at 390x844, worst pixel under the eyebrow, title and subtitle: 6.8 to 7.1:1.
- Twenty random rapid Previous/Next taps end on one visible scene, with the counter and marks matching.
- Case studies at 390px:
  - Craigslist: its live embed is running (11 animations).
  - Carry: its `cu-embed` prototypes are present.
  - OptiFlow: its walkthrough figure is present.
  - Cryptography Explained and Scale: the CTA opens their live experiences, unchanged.
- Desktop at 1440x900: the desktop range, the scenes and both live slots for Securities-Based Lending are unchanged.
- The routes harness passes. `git diff 7e06a1f -- vf/frame.html` is empty.
- Production: the new `app.js?v=8e16e76f8d` is live, all eight `mill-` images return 200, and there are no console errors.

**Team review (simulated personas: opinions, not scores; only the owner sets scores)**
- Iris (illustration). *Evidence:*
  - The illustration fills the phone.
  - The full rooms are visible.
  - The labels are gone.

  *Opinion:* The darkened sky and floor read as the scene's own light, not as an overlay. Craigslist's back row is still the busiest area behind the eyebrow.
- Kenji (mobile). *Evidence:*
  - The safe box is inside at every tested size.
  - The bar and CTA stay in view.
  - Swipe uses 24px edge guards, so it doesn't conflict with the browser's back gesture.

  *Opinion:* On tablets in portrait, the scene could be larger. It is capped at the window's width, so the illustration sits in about the middle third.
- Ada (accessibility). *Evidence:* contrast is at least 6.8:1; each scene keeps `role="img"` with its description; the slide group has a label; reduced motion skips the slide.

  *Opinion:* Fine as it is.
- Theo (prototypes). *Evidence:* the case-study prototypes are as listed above, unchanged by this deploy.

  *Opinion:* The overview no longer previews the work, so the CTA carries more weight.
- Felix (regression). *Evidence:* desktop, Loading, Landing and the routes are unchanged.

  *Opinion:* None.
- Paul (hiring readiness). *Opinion:* The overview is calmer and faster on phones. Whether the missing product preview costs recruiter attention is the owner's call.

## Deploy 11: quiet animated leaders, scene edits, View Projects lands on the scene (184f224; 2026-12-09)

Owner's notes, with screenshots. Rollback tag: `rollback/pre-scene-polish` (26123b2).

**Scenes (desktop; Figma 912:2 bleed frames re-exported as `sbl-NN.jpg`)**
- The dashed leaders, their 18px anchors and Cryptography Explained's Wi-Fi signals are hidden in the backdrops. They are now drawn in code (`WIRE` in `app.js`, `.pscn-wire` in `w05.css`):
  - a 1.25px dash at 34% opacity (signals 26%, Eve's red 42%), with a 5px anchor;
  - the dash drifts towards the screen, and stays still under reduced motion.
- Securities-Based Lending:
  - The banker console capture is removed.
  - The collateral account moves up beside the monitors (Figma y 870 → 470).
  - One leader runs from the monitor to the collateral account.
- Carry, Oncology Specimen Kit, Scale and Design System Audit have no leaders.
- Oncology Specimen Kit: the 17 shipping boxes are 50% smaller, each scaled about its own footprint. This applies to the phone backdrop too (`mill-05.jpg`).
- Design System Audit:
  - The four dashed guides are removed, also on the phone (`mill-06.jpg`).
  - The layer panel is 180px lower, so it no longer sits under the subtitle.

**View Projects transition (desktop)**
- Measured cause:
  - From 400ms the journey faded in the project board that the scenes replace: the index, the carousel with the old capture, and the Scenes/Grid switch.
  - When the journey ended, the scene view hid all of that and faded in over it. The visitor saw two destinations, one after the other.
- Fix:
  - The board stays hidden while the journey runs.
  - The project's environment is decoded as the journey starts.
  - The scene crossfades in as the camera lands (500–950ms).
  - The scene's geometry is measured at the header's landing place, so nothing shifts when the journey ends. Before the fix it moved about 20px.
  - The way back fades the scene out first.

**Verified**
- Headless Chrome at 1440x900, 1920x1080 and 1280x800: the words' position is identical mid-journey and at rest.
- All eight scenes were screenshotted, and the way back to Home was checked.
- The routes harness passes. `git diff 7e06a1f -- vf/frame.html` is empty.
- Production (`app.js?v=e751ed0194`): the journey lands on the scene with its leader, the board stays hidden, and there are no console errors.
- Not measured on real hardware: the headless frame timings are not a GPU measurement.

## Deploy 12 — de53789 (2026-12-09): final design review, Projects heading and focus

- Final review found that after View Projects focus fell to `<body>` and Projects had no h1 (desktop and phone).
- Each scenes view now carries a visually hidden h1 "Projects"; the journey focuses it (one frame later on phones).
- Verified on production at 1440x900 and 390x844, including reduced motion. Rollback: `rollback/pre-review-a11y` (bef2a55).
- The rest of the review is documentation only. The case-study number contradictions (Carry, Specimen, OptiFlow, SBL) are left for the owner's copy pass.

## Deploys 13–18 (2026-12-09): case-study credibility refinement

- Copy-only revisions from the owner's evidence interview. Each one separates observed, internally reported, projected and target figures, and separates his role from team outcomes. No em dashes, nothing labelled "verified".
- SBL `ff5e25d` (rollback `rollback/pre-cs-sbl`): PNC engagement framing, workstream sole designer, +55% / −30% labelled internally reported.
- Carry `2ee21d4` (`rollback/pre-cs-carry`): three separately measured pilot figures, the projection removed, testing credited to teammates.
- Specimen `c47b968` (`rollback/pre-cs-specimen`): scoped outcomes (internally reported, initiative result, projected), and the instructions went into manufactured kits.
- OptiFlow `bcc8b89` (`rollback/pre-cs-optiflow`): supporting designer to a design lead, observed in production, 70% and 5× as two distinct internally reported measures.
- Craigslist and Audit `425d36f` (`rollback/pre-cs-craigslist-audit`):
  - Craigslist: independent LiveFront challenge, about 15 research participants and about 11–15 usability participants, no timings quoted.
  - Audit: ≈20% and ≈25% removed; ≈15% labelled a design target.
- Crypto `7bbc844` (`rollback/pre-cs-crypto`): category line "Interactive explainer · Startup contract".
- New evidence labels: Internally reported, Initiative result and Scope (solid border); Design target (dashed border).
- Verified on production in dark and light at 1440 and 390, every expected phrase present and none of the superseded ones:
  - no overflow
  - no console errors
  - no visible em dash
  - `git diff 7e06a1f -- vf/frame.html` empty
- The claim register and open evidence gaps are in the owner's handoff folder, not committed.

## Deploy 19 — 59bf09d (2026-12-09): final credibility pass, the owner's 28 answers

- What changed:
  - SBL: results reframed as an internal controlled pilot.
  - OptiFlow: exact metric definitions (cases requiring manual review; documents per reviewer per hour, same window).
  - Specimen: the labor projection scoped to the tasks the instructions improved (about $7.50–$9.00 a kit, arithmetic only; model not reproduced). Foam insert manufactured but not engineered by him. Team standardized.
  - Carry: about 11–15 participants, prototype evaluation only.
  - Craigslist: consistently faster on the timed tasks, no averages quoted.
  - Audit: findings observed, standards proposed, nothing implemented claimed.
  - Scale card: "MVP tested with users".
- Verified on production on 24 page checks (six cases, dark and light, 1440 and 390). Rollback: `rollback/pre-cs-final28`.

## Deploys 20–26 (2026-12-09): full environment refinement, six scenes

- Brief: expand six illustrations from isolated dioramas into complete, physically coherent isometric environments. The core composition, the characters and the story all stay the same. Designed in Figma first, then exported as vector SVG (no flattening). Craigslist and the Design System Audit are excluded and unchanged.
- Figma structure, file `bPL6MGssvoxu8FVo2wGaRU`:
  - Each desktop bleed frame (page 912:2) gains two editable groups: "Environment · floor beyond the room" inserted under the room's floor, and "Environment · the building around the room" appended in front. Their ids are in root plugin data `env/<code>`.
  - The phone portraits (page 949:345) carry scaled clones of both groups, recorded in `envm/<code>`.
  - OptiFlow has no room, so its back group sits under the diagram's platforms and its front group stays clear of every platform and label.
- What each scene became (only `sbl-NN.svg` and `mill-NN.svg` changed; the `st-NN-*` story layers and the paint order in `ST` are untouched, which was confirmed when each one was lifted):
  - SBL `1c7dbb0` (`rollback/pre-env-08`): one room of a wealth-management floor, with the window wall, meeting room, open plan, lounge and corridor.
  - Crypto `51e63b3` (`rollback/pre-env-03`): the café continues past the corner, with its chequered floor, panelled window wall, and more of its own tables and stools.
  - Carry `a24f1d4` (`rollback/pre-env-02`): one door off a clinic corridor, with exam-room doors, handrails, waiting chairs and reception.
  - Specimen `359c39c` (`rollback/pre-env-05`): one bay of a specimen lab, with cold storage, racks of kits, walk lanes, a prep bench and a cart.
  - Scale `3b30b2b` (`rollback/pre-env-10`): one corner of a home, with boards running into the living room, a bookcase, a night window, a record shelf and a doorway.
  - OptiFlow `f8e0af5` (`rollback/pre-env-04`): the workflow diagram on an operations floor, with a gridded floor, server racks and idle desk pods. `c782401` (`rollback/pre-env-04m`) removes the rack row from the portrait, because at 768 it sat behind the title.
- Rules kept:
  - No connectors restored on Carry, Specimen, Scale or the Audit.
  - Prototypes are not overlaid or darkened, and titles stay clear.
  - Nothing in the environments states a fact about the work.
- Verified:
  - Local: 390, 768, 1440 and 2560.
  - Production: all eight scenes at 1440x900 and 390x844, plus 768x1024 and 2560x1080 for SBL, Carry and OptiFlow. No console errors.
  - Each live `sbl-NN.svg` matches the committed file byte for byte. Craigslist and the Audit are unchanged.
  - `git diff 7e06a1f -- vf/frame.html` is empty.
- Known compromises:
  - At 1440, the Specimen cart, the Scale sofa and the café's front tables sit low, behind the bottom navigation (as the SBL corridor already did).
  - On OptiFlow, a dim desk pod sits behind the title. The title stays legible.
- Design-record comments in `assets/vf/app.js` (desktop backdrops and phone portraits) updated in `89ae672` (`rollback/pre-env-comments`) after TexCivic landed.

## Projects: navigation, order, lighting and design refinement (2026-12-09), eight deploys before deploy 27

- Brief: "PROJECTS | Navigation, Project Order, Lighting & Design Refinement", plus three mid-brief additions from the owner: TexCivic as a full environment; softer, broader shadows; and Projects 06 and 07 as full environments. Figma first throughout (file `bPL6MGssvoxu8FVo2wGaRU`, desktop bleed frames on 912:2, phone portraits on 949:345).
- `b5956c5` (`rollback/pre-texcivic-first`): TexCivic is project 01, and Projects opens on it.
  - `ninth()` puts id 11 first in `D.nums` and in `this.sel`, and inserts its slide before the old first.
  - Every printed position (rail, list, gallery, `.pnn`) is renumbered from the new order. The other eight keep their order as 02-09.
- `4906071` (`rollback/pre-cta-under-summary`): View case study moves out of the bar and sits under the summary, on desktop (`.pscn-hd .pscn-cta`) and on the phone (appended into `.mscn-hd` by `chrome(n)`).
- `263c721` (`rollback/pre-bubbles`): the speech bubbles move clear of the relocated CTA, with tails re-anchored to the speaker. The Carry patient's bubble moves +170 x; Cryptography's Alice moves (-82, +79). The `ST` origins follow.
- `c87c95a` (`rollback/pre-topleft-light`): light from the top left.
  - The right-side "artifact scrim" (right 1300 px at 80-92%) is hidden in every scene.
  - The full-width title band becomes one radial pool behind the words plus a header-deep fade (measured 290-415).
- `54f3c8d` (`rollback/pre-texcivic-hall`): TexCivic's reading room now stands in an archive hall.
  - Behind: stone floor, two storeys of wall meeting at a corner, windows and clerestories, a gallery ledge and seven stacks.
  - In front: reading tables with banker's lamps, a card catalogue, a reference desk and a plant.
  - Files: `sbl-11` and `mill-11` only; `ST['11']` is unchanged.
- `c635d41` (`rollback/pre-soft-light`): softer, broader darkness, after the owner asked for "more subtle, broader, and more atmospheric".
  - Measured cause: the pool held 90-95% to half its radius, then fell to 15% within the next 40%, a hard-edged blot.
  - Now the pool is 35% wider and taller and eases from 82%. The header fade is 40% deeper but starts at 62%.
  - Files: nine scrim layers (`st-01-z1`, `st-02-z1`, `st-04-z6`, `st-05-z4`, `st-06-z8`, `st-08-z3`, `st-10-z1`, `sbl-03`, `sbl-11`).
- `d23ad4d` (`rollback/pre-figure-fixes`): figure fixes.
  - An ear drawn over long hair or a hood is hidden for SBL's client, Cryptography's Eve and Scale's student. SBL's client is all hair from behind.
  - Carry's doctor had a second, larger tablet painted over the hand. The figure's own tablet is hidden, and the hand sits on the near corner.
  - The ties on SBL's banker and Craigslist's dealer were hairline slivers that read as a red outline; each is now a knot and blade.
  - The same layers are patched by position in `sbl-08/02/03/10/01` and `mill-08/02/03/10`.
- `1a56c5a` (`rollback/pre-onc-scale-building`): Oncology and Scale get the building above and behind the room.
  - On the shared grid, P = (1020 + .866(a-b), 680 + .5(a+b) - h): floor slabs every 340 and upper storeys with night windows. Oncology gets lab bands and ducts; Scale's home gets tall windows and crown moulding.
  - Spliced in above the base ground of `sbl-05/10` and `mill-05/10`. Those two phone portraits take a soft top fade behind the words.
  - The phone portraits were then superseded by deploy 27's full-viewport compositions.
- Verified:
  - Every deploy was checked locally by screenshot at 1440x900, 1920x1080, 2560x1080/1440, 768x1024 and 390x844.
  - Production was checked after `c635d41`, and again across all nine projects at 1440, 2560, 320 and 430 after deploy 28. There are no console errors.
  - `tools/check.py routes`: 0 failures. `git diff 7e06a1f -- vf/frame.html` is empty.
- Not done / known:
  - The harness sections `copy`, `theme`, `nav`, `uw` and `keys` throw on selectors from the pre-VFINAL landing (e.g. `.hero__thread`). They throw identically at `e55f446`, before this brief, so the harness needs updating; that is out of scope here.
  - Design System Audit (08) stays a sheet composition without a room, as decided in deploys 20-26.

## Deploy 27 — 3aec647 (2026-12-09): phone projects as full-viewport environments

- Brief: on a phone, each project's illustration is the whole environment behind the header, words, View case study, marks and navigation, with no rectangular edges or empty bands. Designed in Figma first, then exported as vector.
- Figma: page 949:345, section `Mobile v3 · full-viewport environments` (1089:2), one 1800x3800 bleed frame per project (1089:3 SBL, 1089:1126 Craigslist, 1089:3219 Crypto, 1089:4458 Carry, 1089:5640 Specimen, 1089:6629 Scale, 1089:7480 Audit, 1089:7638 OptiFlow, 1089:8266 TexCivic). The v2 scene box sits at 360,1600 (1080x851; 1138 for the Audit).
- What each portrait gained (all editable vector groups):
  - Ground to every edge, plus iso floor seams where the floor is plain (SBL, Crypto, Carry, Specimen, Scale, Audit).
  - Architecture past the top edge: the building above the room plus three and six more storeys (SBL, Crypto, Carry, Specimen, Scale); storeys above the archive hall at 0.9 (TexCivic); the operations floor's building (OptiFlow); a studio around the sheets (Audit); the block around the lot at 0.45, with walls along both edges of the lot (Craigslist).
  - Light: one broad, soft falloff toward the upper left and a light one under the navigation. The v2 ambient shade, title fades and Craigslist's header shadow are gone (owner, mid-brief: "reduce shadows intensity throughout"). On the Audit the falloff sits under the sheets, so they are never relit.
- Craigslist: the yellow ring around the highlighted car was removed (owner, mid-brief: "remove it on all resolutions and widths"). It was only in the phone portraits, v2 989:1537 and v3. The desktop frame has only a hidden leader, which is not exported; checked at 1440 and 1920.
- Code: `lay()` in `assets/vf/app.js` draws `mfv-NN.svg`. The scene box fits between the words and the bar at the window's width or less, then the bleed is never smaller than the window, so the side and top masks are gone. `w05.css` gives the words a soft text shadow and makes the art `pointer-events: none`. `mill-NN.svg` stays in the folder, unused.
- Verified:
  - Local: all nine at 390x844; TexCivic, Craigslist and Audit at 320x568, 375x667, 430x932; Craigslist at 1440x900.
  - Production: TexCivic, Craigslist and Audit at 390x844, and Craigslist at 1920x1080. No console errors (except the known favicon 404), and the live `mfv-NN.svg` matches the committed files.
  - `git diff 7e06a1f -- vf/frame.html` is empty.
- Rollback: `rollback/pre-mfv`.
- Known compromises:
  - On wide, short windows in the phone range, the bleed's minimum size can push the scene slightly under the words.
  - The floor below each scene, behind the navigation, is plain ground with seams, without new furniture.
  - The Audit's studio walls are the shared building, not a bespoke studio.

## Deploy 28 — 86247c3 + 3aec647 (2026-12-09): the Scale device demo in Direction 3.0

- Brief: the two phones in the Scale scene (project 07, id `'10'`) play the latest Scale design. Appearance comes from Figma "Flows — Direction 3.0" (Underground file, 407:439); behaviour comes from the live MVP.
- Source: the MVP's own screens, not drawings. The MVP repository at `0aeadb1` ("Direction 3.0") was built locally; its bundles are byte-identical to the deployed prototype. The real flow ran in that build: Leo publishes Acoustic Guitar Foundations at $260 (the README's acceptance steps 1–3). Alex then goes Discover → Guitar → Leo Park → See course details → Choose a weekly time → Thursdays at 5:00 PM → Continue to review → Buy with Apple Pay → Confirm → You're booked. Each screen's markup and the MVP's stylesheet were captured.
- `assets/vf/scale3/walk.html` (`86247c3`): nine screens, with the MVP's fonts and photos inlined, so there are no requests.
  - It replays the flow with the board walkthrough's own engine: the same `__walk` API, play/pause messages and seek.
  - Transitions are the MVP's own. A push slides only the new screen's content in from 28% at 0.4 opacity over 300 ms. The payment sheet rises over 350 ms under its scrim.
  - The loop is 19.97 s (it was 23.2 s) and returns to Discover by a cross-fade, with no flash.
  - The tap is bone on the dark ground.
  - Reduced motion holds on Leo's profile.
- `assets/vf/app.js` (shipped inside `3aec647`): `protoDoc('walk')` fetches the new file. The second phone starts at 10.5 s, on Pick your weekly time (it was 9.8 s). The motion-control comment now reads ~20 s. The boards' pre-3.0 walkthrough (`iframe.sw-live`) is untouched and still used by the landing boards. Phone positions, sizes and the scene are unchanged; phones still get the illustration only.
- Figma vs MVP (the MVP is followed):
  - Figma's S12 sheet shows Ukulele in Four Weeks at $140 under a $260 review; the MVP shows $260.
  - Search from the Guitar tile shows "Filters · 1" and a Guitar chip in the MVP, not in Figma's S05.
  - The MVP's S10 reveals Where and the schedule after a time is picked; Figma shows them from the start.
- Verified:
  - Local and production at 1280, 1440, 1920 and 2560: both phones play the new UI, 10.5 s apart.
  - A 1:1 crop at 2560 is sharp, and every tap lands on its control.
  - Leaving project 07 pauses both phones, and returning restarts them in step.
  - At 390x844, no Scale prototype is mounted.
  - `tools/check.py routes`: 0 failures. Production has no console errors except the known favicon 404.
  - `git diff 7e06a1f -- vf/frame.html` is empty.
- Rollback: `rollback/scale3-walk-file` (before `86247c3`); `rollback/pre-mfv` (before `3aec647`).
- Note: the `app.js` lines went out inside the phone deploy (`3aec647`), because both sessions shared the worktree's `app.js`.

## Deploys 29–30 (2026-12-09): the rest of the buildings, connectors, corner shades, landing title

- `6d2894b` (`rollback/pre-sbl-crypto-carry-building`), owner: "i dont see the changes in 02, 04, 05", plus mid-task requests.
  - SBL (02), Cryptography (04) and Carry (05) now get the building above and behind the room, on the shared grid, as Oncology and Scale did (`1a56c5a`). The office tower is darkened to its glass room (x0.62), the cafe uses domestic storeys (x0.9) and the clinic uses lab storeys. Figma 1096:2, 1096:205, 1096:445; desktop backdrops `sbl-08/03/02`.
  - Carry's doctor: the tablet covered the near forearm, so the hand read as a lone blob. The forearm is drawn again over the tablet (Figma 1097:2).
  - Cryptography: Bob's and Eve's bubble tails were long slivers with a black stroke. They are now short, unstroked wedges aimed at each head, like Alice's (`st-03-b/c`; Figma 1098:2, 1098:3).
  - Connectors ("just a connector to the right place"), drawn in code (`WIRE`):
    - Carry: from the patient's phone to the upload screen.
    - Oncology: from the kit on the bench to the kit, ending high enough to clear the fridges in the front layer.
    - Scale: from the side-table phone to the discover screen.
  - SBL ("remove the popup and the connector for project 02"): the collateral card and its leader are gone. `OVL` drops '08' and `ovl-08.svg` is kept; Figma 1007:2 and its leader are hidden.
  - Corner shades: TexCivic (in `sbl-11`, Figma 1098:4) and Oncology (in its top layer `st-05-z4`, Figma 1099:2) get a broad radial shade from the bottom-right corner (88% easing to 0 over 1500x1020), so the shelves and racks fade into the distance.
- `23cb91a` (`rollback/pre-no-title-light`): the Landing title no longer reacts to the cursor. The backlit headline (`heroLight`) is not called; its function and CSS are kept.
- Verified on production at 1920x1080:
  - all six changed scenes, by screenshot;
  - hovering the Landing title adds 0 light layers (it added 3 before).
  - `check.py routes` passes; the first deploy attempt hit a Chrome connection drop (EOFError) and passed on retry. `git diff 7e06a1f -- vf/frame.html` is empty.
- Not changed: the phone backdrops (`mfv-NN.svg`, deploy 27) keep their own compositions; the new buildings, the forearm and the corner shades are desktop only.

## Deploy 31 — 197bb55 (2026-12-09): the same fixes on the phone

- Owner: "Yes, phones too". The phone portraits (`mfv-NN.svg`, deploy 27) already had their buildings, so only the fixes carry over:
  - `mfv-02`: Carry's doctor gets the forearm over the tablet.
  - `mfv-03`: the three bubble tails become the desktop wedges, mapped onto the phone (x0.915254 - 79.32, y0.915254 + 1215.6).
  - `mfv-11` and `mfv-05`: TexCivic and Oncology get a corner shade on the visible bottom right of a phone (radial at 1520,2760, 700x760, 86% easing to 0).
  - Figma 1100:2–7 in the Mobile v3 section (1089:2).
- Connectors and popups stay desktop only; phones show the illustration alone.
- Verified locally at 320x640, 390x844 and 430x932, and on production at 375x812. No console errors. Rollback: `rollback/pre-phone-fixes`.

## Deploy 32 — fbfd734 (2026-12-09): the Landing sculpture dimmed

- Owner: "reduce the brightness coming out of the abstract animation on the landing page ... way more dim", so the headline leads.
- `w05.css`: on the Landing and through the journey, the VFINAL sculpture and its base get `filter: brightness(.48)`. The warm glow round the base drops from .25 to .09, and the up-light from .315 to .11.
- The sculpture's geometry, timing and motion are unchanged, and so is the Projects view. Rollback: `rollback/pre-dim-sculpture`.

## Deploy 33 — d077fb8 (2026-12-09): corner fade, Cryptography floor, Scale phones, Craigslist timing

- **Corner fade on every scene** (owner: "the bottom right corners to fade out ... of all illustrations", then TexCivic again). The SVG shades sat on the scene's own corner (2880,1520), which is off screen at most window proportions. They are replaced by one `.pscn-fade` layer per scene (app.js `build()`/`place()`, w05.css). It is centred on the window's bottom-right corner, sized 62% x 95% of the window, and runs from #15120F at .94 down to 0. It sits over the room and its story layers and under the product, connector and labels. The shades are removed from `sbl-11` and `st-05-z4`, and hidden in Figma (1098:4, 1099:2). The phone scenes `mfv-01/02/03/04/06/08/10` get the phone shade that `mfv-11/05` already had (radial at 1520,2760, 700x760).
- **Cryptography**: a flat gradient floor (the room's base and the floor plate's radial, without the 65 checker tiles in the room or the 204 beyond it), and no empty stools (the high tables stay). Figma desktop 984:2815, phone 1089:3220. Three desk tops removed by mistake on the phone frame were restored (1103:2-4).
- **Scale**: the two walkthrough phones are 25% larger (250x541 to 312x676), 70 px further left, 30 px apart. The scene box was widened to 1844, and the leader ends inside the first phone.
- **Craigslist**: the two phone prototypes enter with the room (`WITH_ROOM`), not after the story and its pause.
- Verified locally at 1920, 1512 and 2560, and live at 1920 and 390 with no console errors. Rollback: `rollback/pre-corner-fade`.

## Deploys 34-38 (2026-12-09): TexCivic on a laptop and a phone, real phones in every Project Display Scene

Terms (owner, 2026-12-09): a **Project Display Scene (PDS)** is the whole composition. It holds the **illustrated environment** (the artwork), the **product display** (the interface, in a popup or a device), annotations, connectors and their sequence. The terms apply to all nine projects.

- **857c55f, 924a788, 944e5b0 · TexCivic.** The tall popup "does not clearly communicate what I designed". The product now shows on a laptop and a phone at once, both live snapshots of the site:
  - **Laptop** (`tc`): the 1280 px layout at "What applies to you?", with I rent chosen and its plain-language bills.
  - **Phone** (`tcm`), in front of the laptop's lower-left corner: the 390 px home page, "Explore legislation relevant to your life".
  - **History:** first drawn in CSS, then arranged as the owner's reference, and finally the owner's own artwork (`Downloads/blank device mock.svg`), split into `pcv3/tc-laptop.svg` (viewBox 650 150 1100 880) and `pcv3/tc-phone.svg` (560 430 340 600). It is placed at 0.9 (mock x,y to 0.9x + 296, 0.9y + 3.3). The keyboard angle is the artwork's own.
  - **Dim:** the room's dim is .34 (was .46), so the scene is not over-darkened.
  - **Connector:** now ends at the phone (`M1062 990 L1350 920`).
- **6476192, then this deploy · a phone body round every phone screen** (owner: "a realistic iPhone device treatment ... consistent device realism across all relevant projects", then "use iphone 16 pro as reference").
  - **Which phones:** Craigslist ×2 (`lfx`), Carry ×2 (`carry` and its "after" capture, `ph: 1`), Scale ×2 (`walk`).
  - **How:** each gets an `.pscn-phone` under its screen (app.js `build()` and `place()`, w05.css), entering and looping with its screen.
  - **iPhone 16 Pro:** a black border 1.75% of the screen's width and a natural titanium band 2.1%. Left side: the Action button and volume keys. Right side: the side button and the flush Camera Control.
  - The screens already draw their status bar, Dynamic Island and home indicator, so the UI is untouched.
  - Scale's pair is 54 px apart (scene box to 1870), so the rims do not touch.
- **Not on phones yet:** the phone Projects view (`mscenes`) shows its own portrait scenes and was not changed.

## Deploy 39 (2026-12-09): first-person subtitles, TexCivic lowered, connector pulsing

- **df22af3 · subtitles.** The owner approved the nine first-person subtitles, written for hiring managers in at most 4 sentences from the case studies' own figures.
  - Eight are in the six VF2-2-Landing boards (`.pf`).
  - TexCivic's is in app.js (`NINTH.line`).
  - Carry, the Design System Audit and OptiFlow run 5 to 9 lines at 1440 and on a 390 phone. They fit, but they are the longest.
- **TexCivic.** Both devices are lowered by 50 (laptop y 188.3, phone 440.3). The connector now ends at 1350,968.
- **TexCivic connector.** It is brighter (opacity .95, 2 px) and pulses: a 1.6 s opacity swell with a soft gold glow over the usual drift. The change is scoped to `[data-n="11"]`, and reduced motion stops both.

## Deploys 40-41 (2026-12-09): TexCivic subtitle B, Securities-Based Lending devices

- **e3b63d1 · TexCivic subtitle.** The owner rewrote it as option B, three sentences: the purpose, the problem (search only helps people who know what to ask; missed laws and misinformation), and how it was designed (around relevance) and built (Claude Code on GitHub Actions, Supabase and Vercel). It closes on 35 of 50 tasks without help. It does not mention cost.
- **Securities-Based Lending (project 02).** The owner supplied the device visual: `Downloads/Mockup 07 · Pending Review.png`, 3928 × 2296 on a transparent background.
  - It shows the Pending Review queue on a monitor and the V6-11 underwriting findings on a laptop.
  - It is kept as `pcv3/sbl-devices.png` (2000 wide) and placed with a new slot kind `pic` in app.js SC '08', `r: [900, 190, 1030, 602]`.
  - The image is drawn whole: no frame, crop, dim or filter.
  - The phone Projects view is unchanged.

## Deploy 42 (2026-12-09): subtitles halved

The owner's "Subtitle Reduction" brief: two sentences each, purpose first, then process and impact.

- All nine went from 46–82 words to 36–44, drawn from the 28 confirmed answers (`design-handoff/case-study-decks/EVIDENCE-BASELINE.md`).
- Every distinction is kept:
  - SBL: a controlled pilot, credited to the workstream.
  - OptiFlow: reported by the team, credited to the whole system.
  - Audit: a target, never measured.
  - Specimen: internal timing.
  - Carry: prototype tests.
- Placement:
  - Eight are in the six VF2-2-Landing boards.
  - TexCivic's is in app.js. Its old wording is kept in the comment there.
- Fit: checked at 390 and 1440. Every subtitle runs 4 or 5 lines.
- Cryptography Explained's audience is developers. The owner confirmed this on 2026-12-09 ("Keep developers"), although the evaluation was with students. Don't change it.

## Deploy 43 (2026-12-09): SBL live screens, slimmer phones, protected zones, Oncology connector

Commit `1a4d0e8`, rollback tag `rollback/pre-sbl-live-guard`.

- **Securities-Based Lending (02), live and inward.** The owner asked to move the picture inward so the device isn't cut, and to animate what is on the screens.
  - The slot moved to `r: [840, 210, 960, 561]` and is now kind `sbl`.
  - Both screens run the owner's demo, self-hosted in `assets/vf/sbl/` (the built GitHub Pages files with the base path rewritten; no external requests). They are inert iframes with the demo bar hidden.
  - The monitor loop: Pending Review, a search for `SBL-24-1089`, cleared, sorted by requested amount, scrolled. The laptop loop opens Navarro Logistics' record, then an approved one.
  - The laptop does not show the Daniel Okafor V6-11 screen from the still mockup; the demo has no direct route to it.
  - With reduced motion, the screens hold on Pending Review.
- **Phones.** Bezel 1.2% of the screen width (was 1.75%), corner margin 0.7% (was 2.1%), a 0.5px hairline edge, a lighter shadow (.38) and dimmer buttons. This applies to Craigslist, Carry and Scale alike.
- **Protected zones (`guard()` in app.js).** The text column keeps a fixed type size while the scene scales, so at 16:10 and narrower, bubbles rose into the title, subtitle and CTA.
  - The fix: after `head()`, each scene is shifted right and down (or left, up to 160, when a product would leave the window) by the least distance that keeps the `ANN` bubbles and labels, the device slots and the phones clear of the text block (+20), the header band and the rail (+14).
  - It is computed from layout values rather than live rects, because the scene is still sliding in when it runs.
  - A bubble's pointer stays on its person because the whole scene moves.
  - Checked: Cryptography's left bubble is clear of View experience, and Carry's is clear of the subtitle, at 1280 × 800 and 1440 × 900, including the entrance frames.
- **TexCivic's "The official record" label** (`st-11-e.svg`) moved 190 left, off the phone.
- **Oncology connector**, an owner-requested exception: it now runs from the checked kit on the conveyor, curving over the terminal, to the kit's left edge (`M1223 982 C1300 880 1500 800 1739 788`).
- **Harness.** routes passes. The keys, nav and uw sections throw on clean `main` too, and theme still expects the forced-light theme that was reversed on 11-21. Those failures predate this change; the harness needs updating.

## Deploy 44 (2026-12-09): TexCivic shelves, lamp, "policy"

Commit `b4ec580`, rollback tag `rollback/pre-tc-shelves`.

- **Archive shelving** (`sbl-11`, `mill-11`, `mfv-11`): each shelf was only a 3.6-unit front strip, so the tops of the boxes beneath showed through the board above, and the top row stood above the case.
  - Each board now has a top surface (`#241E19`, 57.68 × 33.3 deep, the case's own depth), drawn just before the board, over the row beneath.
  - The case top is drawn again after the boxes.
  - Box positions are unchanged.
- **Connector**: arcs over the desk lamp (`M1062 988 C1110 905 1230 900 1350 968`) instead of running through its shade.
- **Case study** (`texcivic/index.html`): "when Texans miss a policy that applies to them", in the heading and the FAQ answer (owner).
- **Figma** (file `bPL6MGssvoxu8FVo2wGaRU`): mirrored. Six `shelf surface` vectors and the case-top clone are in each archive group: desktop 1052:1363 (1122:2-8), phone v2 1054:1159 and v3 1089:8750 (1122:9-22). The connector has no Figma layer; it is drawn by app.js `WIRE['11']`.

## Deploy 45 (2026-12-10): TexCivic, everything at once

Commit `68cbc06`, rollback tag `rollback/pre-tc-static`.

- **TexCivic (01)** shows its whole scene at once: no staged sequence, no loop (`STATIC = { '11': 1 }` in app.js; `seq()` returns after the enter animation). Owner: "i dont want the sequence for project 01, show everything at once."

## Deploy 46 (2026-12-10): TexCivic devices recaptured

Commit `9b42770`, rollback tag `rollback/pre-tc-recapture`.

- **Snapshot** (`assets/vf/tc/`): the live texascivic.org front page and its build, captured Dec 10, 2026 (12:37 AM CST), replace the edition of Dec 9. New in the devices: collapsible topics, "Show more bills".
- The offline patch is unchanged except the clock. Every `/_next/` reference and the turbopack runtime's base point at `/assets/vf/tc/_next/`.
- The old build's chunks were removed with it; the case study's two fonts (`texcivic/index.html`) are still in the new build.
- Checked: no external requests, no console errors, ticking a topic works on the laptop and the phone in the scene.

## Deploy 47 (2026-12-10): Cryptography, one animation

Commit `4bccb19`, rollback tag `rollback/pre-crypto-one`.

- **Cryptography (03)**: one square slot, `[1300, 230, 600, 600]`, `k: 'dh'`, plays the Diffie-Hellman thumbnail loop its Orbit card played (the third home preview in `vf/site.html`, 800 × 800, unchanged). Owner: "the popup should only be one animation: the previous animated PCV".
- It replaces the live film (`ecs`) and the Set 3 capture "Three people, one Wi-Fi". `assets/vf/ecs/film.html` stays in the repo, unused by the scene.
- The two leaders are unchanged; they meet the square's near edge (x 1780 in wire space).
- **Figma** (file `bPL6MGssvoxu8FVo2wGaRU`, Set 3 frame 924:562): mirrored. New rect 1124:2 at 1300, 230, 600 × 600 (radius 10, the captures' shadow) filled with a still of the loop rendered from the site; the two captures 935:387 and 935:389 are hidden, not deleted.

## Deploy 48 (2026-12-10): View Projects lands on the scene; Back and Forward

Commit `c2e71f3`, rollback tag `rollback/pre-direct-scene`. Owner: "CRITICAL MOBILE BUG | Remove Legacy Projects List From Transition".

- **Cause (phones and tablets).** The phone journey (`w05.js` mBuild) faded the old list's title and rows in at 400-650 ms. The scene (`app.js` mscenes) switched on only once the state reached `projects`, after the journey, and then faded in from transparent over 280 ms, over a Landing already faded out. Recorded at the device's frame rate: the list showed in 43 animation frames and two frames were near black.
- **Fix.**
  - The scene is laid out as soon as the journey heads to Projects, on the project the visitor will land on, and crosses in over the Landing's fade (150-650 ms). On the way back it fades out first, as on desktop.
  - The journey no longer animates the old rows.
  - Once the scene is mounted, the rows are its words and links only, never rendered (`html.mscn-ready`, `display: none`).
  - The first project's portrait is decoded while the Landing idles.
  - The Landing's Illustration / Music links (`.mnav`) fade with the copy. With the list no longer laid out, they had risen into the scene.
- **Back and Forward (all widths).** The SBL frames' navigation was the tab's: our hash steps and the prototype's `pushState`. Measured: 2 entries on opening Projects, 6 on reaching SBL, and about 4 more every 20 s of its loop, so Back stayed on Projects. Desktop's View Projects added 3 entries, and Back did nothing.
  - The steps now use `location.replace` with the frame's own address (`sblHash`). A relative URL resolves against the portfolio and loaded it into the frame.
  - The frames' `pushState` is a `replaceState`. The prototype never calls `history.back()`.
  - The laptop loop still passes through the same four states.
- **Verified** (local and production), checking every animation frame for any visible part of the old list and every screencast frame for luminance:

  | Run | Old-list frames | Near-black frames |
  |---|---|---|
  | Phone 390 and tablet 768: in, Back, Forward, second entry | 0 | 0 |
  | Phone under reduced motion | 0 | 0 |
  | Desktop 1440, with and without reduced motion | 0 | 0 |
  | Direct `/projects` loads | 0 | 0 |

  - All nine projects are reachable on the phone.
  - All nine desktop scenes add 0 history entries, and Back from Projects returns to the Landing.
- Not covered: real iOS Safari (only Chrome's device emulation was available here).

### Deploys 49–51: performance pass (2026-12-10)

- **49, `8d67248`** (tag `rollback/pre-lazy-art`): project artwork images load lazily. The phone board no longer requests the hidden artworks and wheel at all; their addresses are kept in `data-vf-src`.
- **50, `2e0c24b`** (tag `rollback/pre-tc-share`): the TexCivic laptop and phone frames share one download of `edition.json` (427 KB) instead of two.
- **51, `551e809`** (tag `rollback/pre-woff2`): Newsreader, Geist, Instrument Serif and Noto Sans Oriya are served as lossless WOFF2, with the TTF kept as fallback. Text renders pixel-identical (0 differing pixels at 2×).

Measured on production, cold cache, before and after (phone: 390 px, 4× CPU slowdown; desktop: 1440 px):

| Page | Requests | Transferred | FCP | LCP | TBT |
|---|---|---|---|---|---|
| Phone `/` | 49 → 33 | 3525 → 1671 kB | 1240 → 824 ms | 1280 → 844 ms | 781 → 624 ms |
| Phone `/projects` | 48 → 33 | 3574 → 1737 kB | 1360 → 996 ms | — | 836 → 718 ms |
| Desktop `/` | 60 → 58 | 6406 → 5912 kB | 300 → 332 ms | 532 → 348 ms | 197 → 175 ms |
| Desktop `/projects` | 125 → 133 | 8424 → 7855 kB | 580 → 572 ms | 816 → 800 ms | 271 → 207 ms |

- Run-to-run noise is about ±15% on timings and request counts. Only the byte and request reductions on the phone are well outside it.
- Checks run: the routes harness passes (local and production); there were 0 legacy-list frames and 0 near-black frames in the View Projects transitions (phone, desktop and reduced motion); the nine-scene history sweep and direct `/projects` loads passed; rotating and resizing left no blank images; the desktop Grid shows all its images.
- Not changed, for the owner to decide:
  - Desktop keeps each visited scene's prototypes alive (about 100 frames after visiting all nine scenes). Releasing distant ones would cut memory, but revisiting would then rebuild them.

### Deploy 52: phone portrait SVGs (2026-12-10)

- **`35bde4a`** (tag `rollback/pre-svg-opt`), with the owner's go-ahead. Every `mfv-*.svg` was changed in three ways:
  - Figma's inside-stroke masks became clip paths of the same shape (863 masks in `01`, none left in any file).
  - Path and shape coordinates were rounded to 2 decimals.
  - Unreferenced layer-name `id`s were dropped.
- Gzipped size fell about 10%.
- For `mfv-01`, measured on a phone at 4× CPU slowdown:
  - main-thread time when the portrait arrives: 464 → 212 ms
  - paint: 91 → 36 ms
- Dropped frames (over 33 ms) across 8 project switches: 14 → 6.
- Pixel comparison at 780 px and at the native 1800 px: at most 0.01% of pixels differ, all on antialiased stroke edges. At 3× zoom the most-changed area is indistinguishable.

### Deploys 53–54: case-study storytelling and polish (2026-12-10)

- **53, `e05a5f8`** (tag `rollback/pre-story-dd`): the five fixed stages follow the Double Diamond; states reordered and headlines corrected, no new claims.
- **54, `e642a8f`** (tag `rollback/pre-story-polish`): one stage spec on every page; muted tone 64% ink.
- Checks run: the routes harness passes; each stage shows the same seven sections at 1440 and 390, with no console errors and no horizontal overflow; computed styles are identical across the five; screenshots looked at for Specimen, Craigslist, Audit and Carry. `vf/frame.html` is unchanged against `7e06a1f`. Production serves `?v=ec63e47278`.

### Deploy 55: owner-confirmed case-study evidence (2026-12-10)

- **`e2db185`** (tag `rollback/pre-evidence`): SBL, Craigslist, Carry, Specimen and Audit carry the owner's confirmed answers, in their stages, full write-ups and FAQs. OptiFlow and the Framer studies are untouched. Every claim and its source: [case-study-evidence-record.md](case-study-evidence-record.md).
- Checks run: the routes harness passes; all five stages are free of errors and overflow at 1440 and 390; screenshots looked at for SBL Define (phone) and Audit Outcome (desktop). `vf/frame.html` is unchanged.

### Deploy 56: plain-English copy pass (2026-12-10)

- **`e6f851a`** (tag `rollback/pre-copy-pass`): the five fixed stages, plus OptiFlow and TexCivic copy only. Before and after: [case-study-copy-pass.md](case-study-copy-pass.md).
- Checks run: the routes harness passes; no headline or subtitle clips at 1440×900, 1280×720, 390×844 or 360×640 (measured against each state's own text box); nothing scrolls sideways; there are no console errors; screenshots looked at (SBL on a phone at 360, Audit on a laptop at 1280). `vf/frame.html` is unchanged.
