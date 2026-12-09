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
