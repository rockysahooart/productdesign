# TexCivic case study: headings (applied 2026-12-11, `0edce21`)

Applied as proposed. Every figure is read from the visual under the heading or from Figma page 13 · Homepage Discovery
Redesign (371:2279, sections 01 Summary and 08 Measures). The redesign's "after" numbers were measured on the build,
not the live site, so no heading says they are live. Headings marked *keep* are unchanged.

What moves forward: reader experience (words before acting, page jumps, taps to change a choice, task success,
comprehension) and record accuracy. What moves back: cost and output counts ($98, 17 cents, 583 summaries).

| # | Current | Proposed | Source |
|---|---|---|---|
| 01 | TexCivic shows Texans the state bills that could change their lives, in plain language, with the official record one click away. | TexCivic starts from your life, not a bill number: choose “I rent” and 46 bills appear beside the choice. | 371:2279 Summary (46 is the count the build returns); s12 visual |
| 02 | I led the research, design and every decision; research assistants and Claude Code worked under my direction. | *keep* | |
| 03 | Between a law and the people it affects, I mapped seven information barriers. | I mapped seven information barriers a reader has to cross alone to get from a law to their own life. | cs-2436 |
| 04 | I found that when Texans miss a policy that applies to them, they pay for it. | When Texans miss a policy that applies to them, they pay for it: 2.1 million were denied Medicaid at renewal, and 65% of those denials were procedural. | cs-2482 |
| 05 | I examined what happens when public policy becomes hard to understand. | One Texas tuition policy shows what happens when a law gets hard to follow: passed in 2001, misdescribed in 2014, ruled against in 2025, debated again for 2027. | cs-2503 |
| 06 | I chose each study to answer the question the previous one left open. | I ran five studies, each answering the question the one before it left open. | cs-2525 (stages 01, 02, 03, 04, 06) |
| 06b | I found that every person I surveyed wanted to know how a bill could affect their work. | All 15 people I surveyed wanted to know how a bill could affect their work; 2 of 15 wanted to know how to take part. | cs-2580 |
| 07 | I found that no product I reviewed filtered bills by the people they affect. | None of the six products I reviewed filters bills by the people they affect. | cs-2610 |
| 07b | I watched one person in ten find a named bill on the official site without help. | On the official site, 1 of 10 people found a named bill without help; on CORA, 6 of 10 did. | cs-2728 |
| 08 | Two findings set my direction: people want relevance, and search fails when they don’t know what to ask. | *keep* (cobalt) | |
| 08b | I designed TexCivic to act on the barriers, before their consequences compound. | *keep* | |
| 09 | My first version was a search box. I set it aside because search only helps people who already know what to ask. | *keep* | |
| 10 | I explored six ways to organise the site and chose the one that groups bills by situations in people’s lives, such as renting. | *keep* (E1–E6 are a different study from the Dec 9 homepage directions) | |
| 11 | People describe their circumstances to find bills that affect them. I cut the 52 detailed options down to four everyday areas. | I cut 52 detailed options down to four everyday areas holding 28 plain choices. | cs-3283 |
| 11b | When TexCivic says a bill affects you, it points to the section of the bill that says so. | *keep* | |
| 12 | I turned the front page into three steps: an introduction, your circumstances, and the bills they find. | In my redesign, a phone reader meets 30 words before acting instead of 81, and the bills appear directly under the choice that found them. | 371:2279 Measures (on the build) |
| 12b | On a phone, each step stays in one column: the introduction, the areas, then the bills under the circumstances. | Changing a choice on a phone took a 488 px scroll back up, 2 taps and two page jumps; in my redesign it takes 1 tap and no scroll. | 371:2279 Measures (on the build) |
| 13 | When I choose “I rent”, TexCivic shows the bills whose cited impacts name renters. | When I choose “I rent”, TexCivic shows the 46 bills whose cited impacts name renters. | 371:2279 Summary |
| 14 | I designed a quiet public-document style and kept cobalt for the interface, with two reviewed exceptions. | *keep* | |
| 14b | I kept the type system small: three sizes per width, two reading weights and one bold title face. | *keep* | |
| 15 | I checked that one hierarchy holds from a 390-pixel phone to a 3,440-pixel screen. | One hierarchy holds from a 390-pixel phone to a 3,440-pixel screen, and the automated accessibility checks found 0 violations. | cs-3421 (automated rules only, as its caption says) |
| 15b–19b | (eight headings) | *keep*, except 17c below | |
| 17c | I validate every summary automatically, and I disclose which ones I approved in bulk. | 559 of 583 published summaries were approved in bulk, and the site says so. | cs-3648 |
| 20 | I launched with 1,870 bills and 583 summaries for $98 in API spend. | I launched in 12 days with 1,870 bills, and 8 of 8 sampled records matched the official files. | cs-3804 |
| 21 | I watched people complete 35 of 50 tasks on the live site without help. | *keep* | |
| 21b | People rated the explanations clear, yet none met my comprehension criterion without help. | All five people rated the explanations 5 of 5 for clarity, yet none met my comprehension criterion without help. | cs-3864 |
| 22 | I set targets to close the gaps the study found, starting with comprehension. | For the retest I set comprehension from 0 of 5 to 3 of 5 and discovery from 2 of 5 to 4 of 5. | cs-3883; 371:2279 Measures (proposed targets, not measured) |

Open questions for the owner:
1. Is the Dec 9 homepage redesign (30 words, inline bills) live on texascivic.org? If yes, 12 and 12b can say so.
2. "Titles" read here as the chapter headings. Should the Contents names (e.g. "Launch outcomes") change too?
