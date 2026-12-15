# CLAUDE.md

Portfolio of Sarthak (Rocky) Sahoo, Product Designer. Live at
<https://www.rockysahoo.space/> via GitHub Pages (`CNAME`, `.nojekyll`).
Remote: `https://github.com/rockysahooart/productdesign.git`, default branch `main`.

A single-page, hash-routed, framework-free site: hand-written HTML, CSS and
ES5-flavoured JavaScript. No npm, no bundler, no CI, no build step in the repo.

Detail lives in `docs/`:

- [docs/portfolio-architecture.md](docs/portfolio-architecture.md): files, routing, modules, `/slop/` generation, deployment
- [docs/design-system.md](docs/design-system.md): type, tokens, clay surfaces, responsive bands, hero thread, cards
- [docs/current-state.md](docs/current-state.md): what ships today, open items, reversed decisions, handoff discrepancies

## Files

| path | what it is |
|---|---|
| `index.html` | The whole site (~2.57 MB): all CSS inline, every view's markup, the blocking head scripts, the loader. |
| `assets/app-1.js` | The application (~565 KB), concatenated modules marked `/* ===== js/<name>.js ===== */`. |
| `assets/app-2.js` | Secondary behaviour (OptiFlow walkthrough, peek, …). |
| `assets/*.webp/png` | Content-hashed images. |
| `slop/index.html` | **Generated** from `index.html`. Never hand-edit. |
| `slop-audit.pdf` | Static download. |
| `CNAME`, `.nojekyll`, `social-preview-v2.png`, `.gitignore`, `README.md` | Leave alone. |

## Running it

Serve the repo root over HTTP (the `/slop/` page uses absolute paths):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. A known, pre-existing 404 is `/favicon.ico`.

## Canonical environment

This checkout (`~/Documents/productdesign-claude`) and the GitHub repository are
the canonical project environment. There is no other source of project context.

**Not part of the workflow:** the stale clone at `~/Downloads/GitHub/productdesign`
(far behind `origin/main`, with old local edits) and the old local build folder
`~/Documents/Claude outputs/candidate-build/`. Don't read from them, edit them or
commit from them, except to resolve a specific discrepancy the owner names.

## Deployment

Pushing to `origin/main` deploys: GitHub Pages rebuilds from `main`. The normal flow:

1. Inspect the current repo state (`git fetch`, `git status`, read the code).
2. Make the minimum sufficient change.
3. If `index.html` changed, regenerate `slop/index.html`: `python3 tools/buildslop.py` (`--check` reports whether it is stale).
4. Test it, by measurement (see below).
5. Review `git diff`. **For application changes, show the owner what changed before committing.**
6. Stage only the intended files, by name. Never `git add -A`; don't touch unrelated files.
7. Commit, then push to `origin/main`. GitHub Pages deploys.

Push with the owner's existing local git credentials. Never enter, request or
store a credential. Don't produce an upload manifest unless the owner asks for one.

## How to work here

- **Smallest change that fully solves the problem.** No refactors, renames,
  helper extraction, reformatting, ES5→ES6, or comment tidying alongside a fix.
  Propose broader changes and wait for agreement.
- **Prove it, don't inspect it.** Layout, timing and behaviour claims are
  settled by measurement in a real browser (rects at each width, animation
  clock timings, computed `visibility`, `scrollWidth` vs `innerWidth`, console
  and network errors). Screenshot anything visual and look at it.
- **Find the cause before fixing.** Name it (overflow, mask, stacking context,
  percentage against the wrong axis…). Never fix clipping by hiding, fading or
  cropping more.
- **The comments are the design record.** Read them before changing the code
  they sit on; when you change a rule, update its comment in the same voice
  (why, and what it replaced). Never strip them as verbose.
- **Never invent content**: research, metrics, outcomes, quotes, decisions. Ask.
- **"Natera" appears only in *Where I've been*, the Trusted By bubbles** (owner's request, 2026-10-20) **and act two's *Where have you worked?* answer, which reads that timeline** (owner's brief, 2026-10-24). Redact it anywhere else; never substitute another name.

## Do not touch without asking

- The two blocking `<head>` scripts (slop redirect; theme + stage arming). Their position before first paint *is* the feature. The stage is armed for every visitor, reduced motion included (owner's brief, 2026-10-24).
- **Dark only (owner, 2026-12-15: "remove light mode too"; replaced dark first, 2026-11-21).** The blocking head script always sets dark and clears any stored `vf-theme`; `toggle()` in `assets/vf/app.js` builds no theme switch. The `-light` boards stay in the repo, unused. Never add a `matchMedia` color-scheme listener.
- **The thread measure rule.** The hero player measures its column once. Never change the column's inline size between states. The landing states centre it by changing the grid's *outer* tracks so the middle one keeps its width; keep it that way.
- The three-column project-browser split and aspect-locked embeds. Never widen the visual column; scale `.slot > img`, never `.slot`.
- The message pace, `--msg-pace` on `.hero__thread` (0.7), read by both CSS and `js/thread.js`. Change the speed there, never per value.
- The three landing states, INTRO → CONVERSATION → PORTFOLIO at every width (`data-landing`: intro → ready on `pf:cta`, where the introduction clears (480ms), the box stands empty (720ms) and the conversation begins in the same place, nothing else laid out however many turns → work only on an explicit choice: Browse more, Projects or About in the navigation, a deep link). No cascade, no scroll or focus hatch, no reveal timer after ready; reduced motion gets the same states without movement. `CEILING_MS = 26000` only if the introduction never ends; loader safety nets `setTimeout(mark, 8000)` / `setTimeout(dissolve, 6000)`.
- Project order (owner, 2026-12-15, consumer work first): Carry, TexCivic, SBL (PNC), OptiFlow, then the rest, set in `ninth()` in `assets/vf/app.js` over the Landing board's `D.nums`. First United has no case study on the site and is not listed. Older notes: the browser reads `data-rank` on the slides (carousel, ultrawide grid, the list); `PF.PROJECTS` drives case-study prev/next; the phone `#work` order repeats it. Change them together (see the architecture doc).
- Act two, the conversation after the introduction (`js/ask.js`, `PF.ASK`): authored and deterministic, no free text. Every answer is drawn from text already on the site; what it shows is read off the page (a project's slide, *Where I've been*, Off the clock, the Music menu). Never add an answer that is not true of the work, never copy page data into `PF.ASK`, and keep every question a question about the designer. See [docs/design-system.md](docs/design-system.md#the-conversation-after-the-introduction-jsaskjs-css35-askcss).
- Canonical external URLs: PNC `https://spiky-experiences-472785.framer.app/case-study`, First United Bank `https://spiky-experiences-472785.framer.app/fub`, identical at every entry point.
- No external runtime requests: fonts, scripts and images are self-hosted. No CDN, no Google Fonts.
- Anything on the reversed-decisions list in [docs/current-state.md](docs/current-state.md#reversed-decisions--do-not-reinstate).

## Testing before committing a site change

Run the harness. It serves the working tree, drives the local Google Chrome
headless over CDP (standard library only, no installs), and exits non-zero on
any failure:

```bash
python3 tools/check.py
```

Sections can be run alone (`routes theme seq hatch keys copy pace ask nav uw`), and
`--shots DIR` writes screenshots to look at. It covers at minimum:

1. Routes: `/`, `#top`, `#work`, `#contact`, `#/about`, `#/carry`, `#/optiflow`, `#/audit`, `#/specimen`, `/slop/`. Zero console errors, zero 4xx (except `/favicon.ico`).
2. Theme: dark-OS and light-OS fresh visits, stored dark, stored light, toggle and reload, OS flipped mid-visit. Zero dark frames on any fresh visit.
3. Sequence: intro shows only the conversation (centred at ≥960); `pf:cta` moves to ready, the introduction clears and the conversation opens in the same place, nothing else laid out and the gate holding; Browse more opens everything (≥960: settled within 450ms exactly as a deep-linked page). Below 960 the same, with nothing staged laid out until then. Thread width constant throughout.
4. Exits and non-exits: deep links, Projects / About / Browse more open the portfolio; several turns with previews, scrolling and reduced motion do not; replay while deciding and after work; hard refresh.
5. Widths 390, 768, 900, 1024, 1280, 1440, 1512, 1920, 2560, plus 960, 1100, 1279, 1366, 2399, 2400: no horizontal overflow at any stage; above 960 the conversation is centred on the first screen while it is alone, and the final layout is untransformed.
6. Keyboard: Tab never lands inside a staged block before it is shown.
7. Regenerate `/slop/`; `buildslop.py` refuses to write if a relative reference survives.

Screenshot anything visual and look at it.

Don't leave throwaway scripts in the repo root.

## Git

- Commit and push only when asked. A push to `main` is a production deploy.
- One logical change per commit; docs commits separate from behaviour commits.
- Never commit secrets or anything from outside the repo.

## In flight

See [docs/current-state.md](docs/current-state.md#open-items). Summary: no favicon.

Recently shipped (see [docs/current-state.md](docs/current-state.md#recently-shipped)):
the recruiter pass (`eb5e71e`: four-line summaries and decisions on every case study,
Resume link, half-length loader, axe WCAG 2.2 AA clean on 10 routes) and case studies
as pages, dark only, copy cut by about 30% (`2752896`).
