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
