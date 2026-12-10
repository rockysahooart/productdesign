# Case-study evidence record (2026-12-10)

Written after the owner answered the seven questions in
[case-study-storytelling-audit.md](case-study-storytelling-audit.md). Shipped in deploy 55 (`e2db185`,
rollback `rollback/pre-evidence`).

## Where I looked for the original records

- `design-handoff/case-study-decks/` (EVIDENCE-BASELINE, per-study status files and content JSON). These
  record the gaps; they say outright that no original report, model or timing record was inspected.
- A Spotlight search of the home folder for the projects' names and metrics. It found only résumés and
  portfolio builds, no research or pilot records.
- Google Drive: the connector refused (it needs reconnecting with more access). Not searched.
- The Craigslist presentation deck (Figma Slides `DqjndHMaCEq9apsosLnSE0`): the Figma tools can't read
  Slides files.

**No exact baseline, follow-up value, sample size, date or timing was recovered.** In the table below, a
claim's source is either a page already on the site or the owner's confirmation in this brief
(2026-12-10). Missing values are marked unavailable and not inferred.

Kinds: **M** measured · **IR** internally reported, measured · **P** projected or modelled · **T** design
target · **Q** observed qualitatively · **O** owner-confirmed fact (no artifact seen).

## SBL (PNC, on-site study only; the Framer page is untouched)

| Claim on the site | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| Bankers moved between disconnected tools, spreadsheet-based tasks and a legacy third-party platform | Owner brief; SBL board §01 (fragmented workflows, expiring vendor arrangement) | n/a | Analyzed the existing workflows | O | none | Yes |
| PNC was bringing the workflow into its own internal platform; the direction was set before my part | Owner brief; SBL board §01 | n/a | Designed the application experience on top of it | O | none | Yes |
| I didn't run primary user research; I analyzed existing workflows and stakeholder research | Owner brief | n/a | Mine | O | The stakeholder research itself isn't published | Yes |
| Relationship bankers are the direct users; underwriting reviewers and borrowers are downstream | Owner brief | **User counts unavailable.** The résumé's "1,200+ bankers" has no documentation, so it isn't used | Mine | O | Counts | Yes, without counts |
| +55% successfully submitted applications, −30% application completion time | SBL board §03; owner confirms exact values and dates exist | **Baselines, sample, tasks and dates unavailable** | Workstream result, not my design alone | IR (controlled pilot, not production-wide) | The values behind the percentages. The Framer page's 47 → 27 min (−43%) conflicts with −30% | Yes, as qualified |
| Applications reached underwriting sooner | Owner brief, consistent with −30% completion time | none | Workstream | O, from IR | No separate measure of time to underwriting | Yes |

## Craigslist (LiveFront design challenge)

| Claim | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| The redesigned flows were consistently faster in timed tests with about 11–15 people | Craigslist board; owner confirms exact averages exist and may be published | **Averages, units, task list, per-task counts and conditions unavailable** | I ran the tests and the redesign | IR | Everything quantitative. No aggregate percentage is stated, and none should be | Yes (qualitative) |
| About 15 research participants | Craigslist board | about 15 | Mine | Q | The presented deck says "aggregated reports from 10 users" (handoff status file) | Yes, as "about" |

Change made: the stage, board and FAQ no longer promise that the averages will be added later.

## Carry

| Claim | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| 11–15 patients in moderated sessions onsite, plus a parallel Maze study | Owner brief (total = the usability-test group) | 11–15, a range, not narrowed | Teammates moderated; I observed, synthesized and turned findings into the next iteration | O | Exact count | Yes |
| ≈85–90% completed preparation tasks unassisted; ≈80–90% understood an answer was quoted; question-building ≈20–35% faster | Carry board | ranges | Collaborative evaluation; my design under test | IR (prototype evaluation) | The exact Maze exports are gone | Yes |
| First build in Playground; never shipped; no reduction in clinic contacts claimed | Carry board | n/a | Mine | O | none | Yes |

Change made: "about 11 to 15" became "11 to 15"; "teammates ran" became "teammates moderated, I observed";
the role now lists session observation. Nothing says I interviewed or moderated.

## Oncology specimen kit

| Claim | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| ≈$3.5K: from internal cost data associated with a rejected specimen or a repeat collection | Owner brief | $3,500. **Unit (per specimen, case or event) unavailable** | None (context) | O | Unit; cost categories; historical vs estimated; **whether approved for public use** | **Owner to confirm approval** |
| ≈$1K–$30K: costs across different failure and processing scenarios | Owner brief | $1,000–$30,000. **Which scenario sits where is unavailable** | None (context) | O | As above | **Owner to confirm approval** |
| ≈20% faster handling on the tasks my instructions changed | Specimen board | ≈20% | Mine (instructions and graphics) | IR (before and after timing) | Baseline values | Yes |
| ≈0.5 points fewer specimens rejected on arrival | Specimen board | ≈0.5 pt | The wider packaging program, not mine alone | IR | Baseline | Yes |
| $75K–$90K per 10,000 kits | Specimen board | modelled | Instruction-affected tasks only | P (labour savings, not realized) | Model inputs | Yes |
| Two senior designers and me, with operations and engineering partners; I specified the foam insert and didn't engineer it | Specimen board | n/a | As stated | O | none | Yes |

Change made: the page used to call $3.5K "assay value protected per kit" (the cost of the test itself), and
it mapped the range to stored tissue versus a new procedure. Neither is in the owner's confirmation, so
both now say only what the internal data covers. The figures stay separate; nothing adds them up.

## Design system audit

| Claim | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| I was the only designer on the audit | Owner brief | n/a | Mine | O | none | Yes |
| Problems found: same action as button, link or menu item; statuses naming a system state; errors without a cause; colour-only status | Audit board | 4 workflows, 4 repeated problems | Mine | Q (my observation) | none | Yes |
| Engineering built the row pattern into production | Owner brief | n/a | I designed and specified it; I didn't code it | O | **No production screenshot available.** The before and after on the page is my reconstruction, not production | Yes |
| Status copy, error rules and contrast pairings | Audit board | 3.95:1 measured on the submission error | Mine | M (contrast); shipping status unknown | Which of them shipped | Yes, as recommendations |
| ≈15% less rework per release | Audit board | target | Mine | T, never measured | none | Yes, as a target |

## OptiFlow (presentation unchanged by instruction; proposals only)

| Claim | Source | Values | My part | Kind | Uncertainty | Public? |
|---|---|---|---|---|---|---|
| ≈70% fewer cases requiring manual review | OptiFlow board | **Baseline and follow-up counts unavailable** | Whole system; I designed the review interactions as the supporting designer | IR | Denominator (cases per what period) | Yes, as qualified |
| ≈5× documents cleared per reviewer per hour | OptiFlow board | **Counts unavailable**; same reviewers, comparable documents, comparable hourly windows | Whole system | IR | Different denominator from the 70%; kept separate | Yes, as qualified |
| A 6–10 person evaluation: participants completed the review tasks, with measurable improvements | Owner brief | **Which measures improved, and by how much, unavailable** | Supporting designer; the design lead owned direction | O | Everything quantitative | Yes, qualitatively |

**Proposed copy, not applied** (OptiFlow keeps its presentation until the owner says otherwise):
- After the evidence note on the masthead, add: "A usability evaluation with 6 to 10 reviewers found
  that participants completed the review tasks. I'll report the measures once I can show their values."
  Better still, publish the measures once the owner supplies them.
- Leave "≈70%" and "≈5×" as they are. Add each baseline beside its own metric once known, never as one
  combined efficiency figure.

## PNC and First United Bank (Framer)

Untouched, as the owner decided. The Framer SBL page's 47 → 27 min (−43%), "5 systems → 1–2" and
"$420 → $344" are not used anywhere on this site, and they conflict with the pilot's −30%.

## What only the owner can supply

1. SBL: the pilot's baseline and follow-up values, sample, tasks and dates; any documented banker or
   downstream user counts.
2. Craigslist: the timed-test averages per task, units, tasks, participant count per task and conditions.
3. Specimen: the unit of $3.5K, which scenarios the $1K–$30K range covers, whether they're historical or
   estimated, and **whether they're approved for public use**. They are live now.
4. Audit: any production screenshot of the shipped row, to replace the reconstruction.
5. OptiFlow: the evaluation's measures, and the baseline and follow-up counts behind 70% and 5×.

These can come as files in the repo's untracked `design-handoff/`. Or reconnect the Google Drive
connector so the originals can be searched.
