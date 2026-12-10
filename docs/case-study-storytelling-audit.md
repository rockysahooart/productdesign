# Case-study storytelling audit (2026-12-10)

Every case study is read against the Double Diamond: **Discover** (what I learned and from whom),
**Define** (the problem I chose to solve, and the rules I set), **Develop** (the options and decisions),
**Deliver** (what shipped or was handed over) and the evidence that follows. Read from production as of
`d549f9c`. Nothing below proposes new research, metrics, quotes or outcomes; where evidence is missing it
becomes a question for the owner (end of this file).

Severity: **High** breaks the story for a skimming reader; **Medium** weakens a stage or makes a jump the
reader has to bridge; **Low** is wording or consistency.

## One row per case study

| Study | How it is built | Discover | Define | Develop | Deliver / evidence | Issues (severity) |
|---|---|---|---|---|---|---|
| **SBL** | Fixed stage, 11 states (`DECKS.sbl`) | The problem: scattered, dense screens | Engineering owned the backend; I owned how bankers work. Modernize, don't reinvent | Same screens; one status panel; every blocked step says why; underwriting conditions | Side by side; pilot +55% / −30% (internally reported) | **Medium** the problem headline says "more applications" with no cause; the page's own cause ("as lending demand grew") was dropped. **Medium** "Side by side" (what I delivered) sat after the pilot, so the result came before the thing it measured. **Medium** no research, tradeoff or validation of my own (stated honestly; owner gap). **Low** role and duration repeated on states 1 and 3. **Low** section names (The problem, Approach, Decisions) differ from every other study. |
| **Craigslist** | Fixed stage, 13 states | The two-sided loop; about 15 research participants | Narrowed to used-car shopping; three rules | Home, Browsing, Results, Listing | Coded prototype; saved-search concept; timed tests, no values | **Medium** "I set three rules for myself": the rules are in the visual, but the headline doesn't say what they are for, and the subtitle talks about the iOS kit. **High** the outcome ("consistently faster") has no figures, and the copy promises to add them later. **Medium** the $4 "illustration, not a forecast" occupies space that reads as validation. **Medium** the research headline describes a mood ("they hesitated") and leaves the actual finding to the subtitle. **Low** section names. |
| **Carry** | Fixed stage, 14 states | Patients lose the conversation; PatientX already owned the shell | One journey, appointment untouched; three rules | No generated answers; upload is a choice; failure states; long questions; testing iteration | First build in Playground, never shipped; prototype 85–90% / 80–90% (ranges) | **Medium** the outcome figures sat between Testing and Delivery, so "never shipped" arrived after the success numbers and read as an anticlimax rather than context. **Medium** "A long question is never cut off" opened its subtitle on a different decision (opt-in suggestions). **Low** "Testing" is a separate label although testing is how Develop iterated. **Low** section names. |
| **Specimen** | Fixed stage, 14 states | The kit as it arrived | (implicit) the costliest mistakes read last; the specimen travels loose | Reordered sheet; one changing value; six rejection marks; foam insert | Panels A and B; manufactured kits; ≈20% faster (internally reported); $75K–$90K modelled | **High** the second problem (the specimen travelling loose) was stated in the middle of the decisions, after three lid fixes, so the insert arrived without its problem. **Medium** no explicit Define stage: both problems were filed under findings or decisions. **Low** section names. |
| **Audit** | Fixed stage, 16 states | The library passed its own check yet slowed providers; three roles; four workflows | The question every screen had to answer; privacy as a constraint | One row; ranking; status wording; error copy; colour never alone; old vs new | Build spec; AI-tool demonstration; documentation, not a release | **Medium** "I replaced four rows with one" (the main decision) came after three of its own details, which were filed under *Findings*. **Medium** "Some of the inconsistency started at handoff" is a finding but sat in Handoff. **Medium** no adoption evidence (stated honestly; owner gap). **Low** section names. |
| **OptiFlow** | Its own board (`vf/boards/OptiFlow.html`): five parts, slides and rail | Three roles; one letter through the pipeline | The moment a reviewer disagrees | Four situations; what is mine | Ticket record; correction cycle; 70% / 5× (internally reported, system-level) | **Medium** the 6–10 participant evaluation's findings are never reported (owner gap). **Low** the outcomes lead the page, before the problem; acceptable for a results-first layout. Left unchanged: the owner holds OptiFlow until its redesign resumes. |
| **TexCivic** | Standalone page (`texcivic/`) | Seven barriers; survey; product review; one in ten found a bill | Relevance, and search fails without a question | Set aside build one; six IAs; 52 → 4 areas | Launched 1,870 bills; 35/50 tasks; comprehension gap; targets | **Low** none structural: the strongest Double Diamond of the set, with a negative result reported plainly. Untouched. |
| **PNC** | External (Framer) | not on this site | | | | Out of reach from this repository; not audited. |
| **First United Bank** | External (Framer) | not on this site | | | | Out of reach from this repository; not audited. |
| **Cryptography Explained** | Card and external demo only | none on site | | | | No case study exists (owner decision 2026-12-09: skipped). |

## Patterns across the studies

1. **No shared structure on the progress column.** Fourteen different section names across five fixed
   stages (The problem, The brief, Research, What I found, Who uses it, Findings, Constraint, Approach,
   Decisions, Testing, Delivery, Handoff, Outcome, Reflection). A reader comparing two studies can't tell
   where they are in the second one.
2. **Results before the thing they measure** (SBL, Carry).
3. **Problems stated after their fixes** (Specimen's base, Audit's handoff gap).
4. **Headlines that promise what the subtitle doesn't deliver** (SBL's "more applications", Carry's long
   question).
5. **Voice.** The first-person, plain voice holds everywhere; no AI-sounding filler found. The weakest
   lines are the ones that hedge into a promise ("I'll add the averages once...").

## Remediation shipped (deploy 53, `e05a5f8`, tag `rollback/pre-story-dd`)

- Every fixed stage now uses the same seven sections, in this order: Overview, Discover, Define, Develop,
  Deliver, Outcome, Reflection. A study only shows the ones it has evidence for.
- **SBL**: the problem headline restored to the page's own cause (lending demand grew); the duplicate role
  line removed; *Side by side* moved before the pilot.
- **Craigslist**: the three rules headline names what they are for (comfort, clarity and effort, the page's words); the research headline names the finding; the $4
  illustration removed from the stage (it stays on the full write-up); the outcome no longer promises
  future figures.
- **Carry**: the outcome figures moved after the handoff; the long-question subtitle leads with the
  long question.
- **Specimen**: both problems are stated in Define, before any fix.
- **Audit**: the handoff gap joins the findings; the single row leads Develop, before its details.

## Polish shipped (deploy 54, `e642a8f`, tag `rollback/pre-story-polish`)

Measured by computed style on all five stages at 1440 and 390:
- **Muted tone.** `--dk-muted` was the lede's colour, equal to the headline's on every page and brighter
  than it on Craigslist (237 vs 230), so the stage's three tones collapsed into one. It is now the ink
  mixed 64% into the background: 6.8:1, AA at the 12–13px it sets.
- **Page rules leaking into the stage.** Carry, Specimen and Audit added 7.5px under each progress item;
  Audit's numbered lists used the page's own face at 15px instead of the stage's 21px; Craigslist's
  display line carried a 64px margin; context paragraphs were spaced on two pages only. All five now
  measure identically.
- Type, the crossfade timing and the region grid were already shared by construction (`deck()`), and
  match across the studies; nothing changed there.
- Not changed: on phones, Carry's outcome cards scale whole to the column and are too small to read
  without *Full size*. That is the owner's "artifacts scale whole, never cropped" rule working as
  designed; a text-only (`fluid`) version would need the owner's call.

## Questions for the owner (evidence gaps; not filled)

1. **SBL**: what were the baseline and the period for +55% and −30%? Did you do any research or test any
   alternatives yourself (even informal banker walk-throughs)? If yes, a Discover state can say so.
2. **Craigslist**: can the timed-test averages be published? If not, should the outcome state say plainly
   that they stay private, as SBL's does?
3. **Carry**: how many patients took part in total, and did you moderate any sessions yourself?
4. **Specimen**: where do the $3.5K and $1K–$30K estimates on the page come from?
5. **Audit**: did engineering adopt the row pattern? Who else was on the design side?
6. **OptiFlow**: what did the 6–10 participant evaluation find? What are the baselines for 70% and 5×?
7. **PNC and First United Bank**: they live on Framer and were not audited. Do you want the same pass
   on them?
