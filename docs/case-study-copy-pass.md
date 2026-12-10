# Case-study copy pass: before and after (2026-12-10)

Deploy 56 (`e6f851a`, rollback `rollback/pre-copy-pass`). The brief: plain English, context before
decisions, each scroll state readable on its own, and no new claims. Every state of the five fixed
stages is listed below as it was before (deploy 55) and as it is now. OptiFlow and TexCivic changes
are listed after them. The facts, metrics and attribution are unchanged.

## How it was checked

- A fresh reviewer who knew nothing about each project read it cold and flagged every state that
  leaned on earlier knowledge, used unexplained terms or hid the designer's part. All flags that
  could be fixed from the page's own facts were fixed. The rest need facts from the owner (below).
- Measured in headless Chrome at 1440×900, 1280×720, 390×844 and 360×640: no headline or subtitle
  clips and nothing scrolls sideways (the context line is behind *More* on short laptop screens, by
  design). The routes harness passes.

## What still needs a fact from the owner

- **SBL**: nothing new; the pilot's baseline and sample are still unavailable (see
  case-study-evidence-record.md).
- **Craigslist**: the timed-test averages per task.
- **Carry**: who gave the feedback the team held before the project, and what "priorities changed
  above me" was, if you want it said.
- **Specimen**: what the transit chart from the project file measures; what "I saw them there" was
  (a site visit, photos).
- **Audit**: what the eighteen seconds in the old and new walkthrough measured (it was cut from the
  copy); whether you or someone else ran the AI coding tool comparison; where the 15% target came from.
- **OptiFlow**: whether the four US privacy-rule labels describe the cited sections (left as written).

## SBL

**1. Overview**

- Before: *I redesigned a lending console without changing how bankers work* During my PNC engagement I designed the application experience relationship bankers use to originate securities-based loans: borrowing against a client’s investments, for requests over $100k.
- After: *I redesigned the tool bankers use to set up loans backed by a client’s investments* At PNC, relationship bankers use this console to set up loans over $100k backed by a client’s investments. Underwriting, the team that approves the loan, depends on what they send.

**2. Discover**

- Before: *As lending demand grew, bankers had to handle more applications on the same scattered screens* Bankers moved between disconnected tools, spreadsheet-based tasks and a legacy third-party platform, with borrower, collateral, evaluation and underwriting details on dense, separate screens. Missing information and late exceptions caused errors, rework and delays.
- After: *Bankers were piecing each application together from disconnected tools* As demand grew, bankers built each application across separate tools, spreadsheets and a legacy third-party platform. Missing information surfaced late, causing errors, rework and delays.

**3. Define**

- Before: *Engineering owned the backend. I owned how bankers would work on it.* PNC was bringing the workflow into its own internal platform, on a centralized backend engineering had already approved. That direction was set before my part began. I designed the application experience on top of it: interaction designs, prototypes and the visualizations stakeholders used to make decisions.
- After: *PNC chose a new platform. I designed how bankers would use it.* Engineering had already chosen one centralized system to replace the separate tools. I designed the application experience on top of it, plus the prototypes and visuals stakeholders used to decide.

**4. Define**

- Before: *I modernized the console instead of reinventing it* The business asked for modernization, not a new way of working, inside a regulated workflow. So I kept the console’s structure and changed how it presents and behaves.
- After: *Bankers knew this console well, so I modernized it instead of reinventing it* The business asked for a modern tool, not a new way of working, and lending is a regulated process. So I kept the console’s structure and changed how it looks and behaves.

**5. Develop**

- Before: *I kept the same screens, order and labels* Sections, labels and actions stay where bankers expect them, so nobody relearns the console. Compare this Evaluation screen with the one before: same sections, clearer presentation.
- After: *I kept every screen, section and label where bankers expected them* If things moved, every banker would have to relearn the console. This is the Evaluation screen, where bankers review the accounts a client offers as collateral: the same sections as before, presented more clearly.

**6. Develop**

- Before: *I put every open item in one panel* I designed an application status panel that weighs Requested Loan Amount against Total Maximum Borrowing Power and lists every open item by step, each linked to the field that completes it.
- After: *I gave each application one panel that shows what’s still missing* Missing information used to surface late. Now an Application status panel compares the amount requested with the most the client can borrow against their investments, and lists every open item by step. Each item links straight to the field that completes it.

**7. Develop**

- Before: *I made every blocked step say why* I set the rules: Next, Submit and Start Request stay disabled until their items are done, with the reason and links beside the control. Later steps read “Complete <step> first”.
- After: *When a banker can’t continue, the screen says why* Next, Submit and Start Request stay disabled until a step’s required items are done, and the reason sits beside the button with links to fix it. If an earlier step is unfinished, the message names it.

**8. Develop**

- Before: *Underwriting answers come back as conditions a banker can act on* In the review queue I designed, a request that needs more shows Action Required, the open condition and Respond to condition. It can also be returned, declined or approved, and keeps its history.
- After: *When underwriting needs more, the banker sees exactly what to do* Underwriting can come back with conditions the banker must answer. My review queue marks that request Action Required, shows the open condition and offers Respond to condition.

**9. Deliver**

- Before: *Side by side, every screen bankers knew is still there* Header, menu, console tabs, evaluation and review queue all survive in my redesign. Servicing (Active Credit) is the one addition.
- After: *Side by side: everything bankers knew is still there* This table compares each part of the console before and after my redesign. The header, menu, tabs, evaluation and review queue all carry over. The one addition is Active Credit, for loans already made.

**10. Outcome**

- Before: *In our pilot, more applications were submitted, in less time* The workstream ran an internal controlled pilot of the existing and redesigned workflows, with the same representative tasks and comparable participants. With one centralized workflow, bankers jumped between fewer systems and applications reached underwriting sooner.
- After: *In our pilot, more applications were submitted, in less time* We compared the old and new workflows in an internal controlled pilot, with the same tasks and comparable participants. With one centralized workflow, applications reached underwriting sooner.

**11. Reflection**

- Before: *What I learned: keep what experts rely on, and explain every block* Inside an established, regulated workflow, the most useful thing I added was not a new flow but a reason, shown where the banker is stuck.
- After: *What I learned: keep what experts rely on, and explain why a step is blocked* In a process people already know well, the most useful thing I added wasn’t a new flow. It was a reason, shown right where the banker is stuck.

## Craigslist

**1. Overview**

- Before: *I redesigned used-car discovery in Craigslist’s iPhone app* Finding cars near you, comparing them, working out where each one is and deciding whether a seller seems trustworthy: I redesigned that journey, from Home to a single listing.
- After: *I redesigned how people shop for used cars in Craigslist’s iPhone app* I focused on one journey in the app, from the home screen to a single listing: finding cars nearby, comparing them, and deciding whether a seller seems trustworthy.

**2. Discover**

- Before: *If buyers trust the app more, sellers have a reason to post again* Craigslist is two-sided: buyers come for local listings, and sellers pay $5 a post. I started from that loop.
- After: *Better browsing gives buyers a reason to return, and sellers a reason to post* Buyers come to Craigslist for local listings, and sellers pay $5 a post. If buyers trust the app more, more of them come back, and sellers have a reason to keep posting. I started from that loop.

**3. Discover**

- Before: *I narrowed a marketplace to one journey: shopping for a used car* Craigslist sells almost everything, and I couldn’t redesign all of it well. I focused on browsing cars and looking closely at one, and on the questions a buyer needs answered before contacting a seller.
- After: *I narrowed a whole marketplace to one journey: shopping for a used car* I couldn’t redesign everything Craigslist sells and do it well, so I chose cars. These are the questions a buyer needs answered before contacting a seller.

**4. Discover**

- Before: *I watched about 15 people shop for a car. Finding cars near them stopped them again and again.* I ran research sessions on the current app and studied every screen they passed through. Telling how near each car was came up just as often.
- After: *I watched about 15 people shop for cars. Finding ones nearby was the hard part.* In research sessions on the current app, I followed each person through every screen. Two problems came up again and again: finding cars near them, and telling how near each one was. These are the issues I noted.

**5. Define**

- Before: *Before drawing anything, I set three rules for comfort, clarity and effort* I worked from Apple’s iOS 26 kit and Human Interface Guidelines and kept Craigslist’s own type and colours, so it could change and still feel like Craigslist.
- After: *Before designing, I set three rules for comfort, clarity and effort* Every screen had to pass these three tests. I also worked from Apple’s own iOS design kit and guidelines, and kept Craigslist’s type and colours so the app would still feel like Craigslist.

**6. Develop**

- Before: *Home: I let search lead* I gave saved searches their own labelled entry, put the category list behind an “All categories” pill so nearby listings show first, and showed the location with a 25-mile radius and a map.
- After: *Home: I put nearby listings and search first* “Categories” and “my searches” sat side by side, and taps hit the wrong one. I gave saved searches their own labelled entry and put categories behind an “All categories” button, so nearby listings come first.

**7. Develop**

- Before: *Browsing: I showed what buyers compare* Category, location and radius sit in one row of pills; the price sits on the photo with mileage, seller type, time and area beneath; Filters and Save search have visible labels.
- After: *Browsing: I showed what buyers compare at a glance* The price now sits on the photo, with mileage, seller type, time posted and area beneath it. Category, location and radius share one row, and Filters and Save search have visible labels instead of bare icons.

**8. Develop**

- Before: *Results: I put every filter in one row* An applied price joins the location, radius and category pills, with an × to remove it and a count on Filters.
- After: *Results: every active filter sits in one row you can see and remove* After a search, it should be obvious what’s narrowing the results. A price limit joins location, radius and category in one row, each with an × to remove it, and Filters shows how many are on.

**9. Develop**

- Before: *A listing: I grouped the facts and proposed surfacing condition issues* What the seller provided sits in a details grid with the description and an approximate pickup area. I proposed a labelled More menu in place of the ambiguous trash icon.
- After: *A listing: I grouped the facts a buyer checks before contacting a seller* The seller’s details sit together in one grid, with the description and an approximate pickup area. The trash icon looked like it would delete someone else’s post, so I proposed a labelled More menu instead.

**10. Deliver**

- Before: *I built the redesign as a working prototype* Screens show how it looks; I wanted people to feel how it behaves. I built it in HTML, CSS and JavaScript at 430 × 932 points, from my handoff and the Figma file.
- After: *I built the redesign as a working prototype you can try* Static screens show how it looks; I wanted people to feel how it behaves. I coded it in HTML, CSS and JavaScript at iPhone size, from my Figma file and handoff notes.

**11. Deliver**

- Before: *I explored returning to a saved search, labelled as a concept* Save search with optional alerts, a “Continue your search” entry on Home and price-drop alerts on a saved listing. It is not validated, and its notifications are simulated.
- After: *I explored helping people return to a saved search, as an untested concept* Save a search with optional alerts, a “Continue your search” entry on the home screen, and price-drop alerts on a saved listing. I haven’t tested it, and its notifications are simulated.

**12. Outcome**

- Before: *In timed tests, the redesigned flows were consistently faster* About 11 to 15 people, separate from the research participants, did the same tasks on the existing and redesigned flows.
- After: *In timed tests, the redesigned flows were consistently faster* About 11 to 15 people, separate from the research group, did the same tasks on the current app and on my redesign.

## Carry

**1. Overview**

- Before: *I designed how patients carry a care conversation home* Carry connects what patients want to ask before a follow-up appointment with what they need to remember afterward.
- After: *I designed a way for patients to prepare for a follow-up visit and remember it afterward* Carry lets patients write down what they want to ask before an appointment, then read back what was said once it’s over. I was one of three designers, working inside a larger patient app.

**2. Discover**

- Before: *Patients lose the whole fifteen minutes, not one fact* The feedback the team held rarely described forgetting one detail; it described losing the conversation. I mapped how confidence drops after a visit, through proto personas built from pilot behaviour.
- After: *After a visit, patients lose the whole conversation, not one fact* The feedback the team already held rarely described forgetting one detail. It described losing the conversation. I mapped how a patient’s confidence drops after a visit, using profiles of typical patients built from what we saw in testing.

**3. Discover**

- Before: *I mapped what PatientX already owned so Carry could fit inside it unchanged* Carry is a small piece of PatientX, which already owned sign-in, appointments and navigation. My first task was to find somewhere Carry could sit without changing any of it.
- After: *Carry had to fit inside an app patients already used, without changing it* Carry is a small part of PatientX, a larger patient app that already handled sign-in, appointments and navigation. My first task was finding where Carry could sit without changing any of that.

**4. Define**

- Before: *I drew one journey, and left the appointment itself alone* Patients prepare questions before the visit and, afterward, upload a recording they made and read it back. During the appointment Carry does nothing: it doesn’t record, listen, prompt or advise.
- After: *I drew one journey: prepare before the visit, read it back after* Before the visit, patients write their questions. Afterward, they upload a recording they made, and Carry matches parts of it to their questions. During the visit, Carry does nothing at all.

**5. Define**

- Before: *I settled three rules before drawing a screen* Editing happens in the row and can be undone, because patients keep rewriting questions. Carry doesn’t generate answers. Carry doesn’t record: a scope conversation with product moved consent out of the product.
- After: *Before drawing a screen, I settled three rules* Patients keep rewriting their questions, so editing happens in place and can be undone. Carry never writes answers. And Carry never records: after a scope conversation with product, consent to record stayed outside the app.

**6. Develop**

- Before: *I ruled out generated answers. A matched answer is a quotation.* A patient can’t check a summary against what was said in the room, and a wrong answer about a result can mean months of surveillance. Each answer is quoted from their recording, badged, with a route back to its moment.
- After: *I ruled out answers written by the app. Every answer is a quote from the visit.* A patient can’t check a summary against what was said in the room, and a wrong answer about a result can mean months of follow-up monitoring. So every answer is a labelled quote from their own recording.

**7. Develop**

- Before: *Patients choose whether to upload, and declining is a real option* Carry never records the appointment. Patients can upload a recording they made themselves, and Carry asks for file access in its own words before the picker opens.
- After: *Patients decide whether to upload a recording, and saying no is a real option* Carry never records the appointment itself. A patient can upload a recording they made, and before the file picker opens, Carry explains in plain words why it needs access.

**8. Develop**

- Before: *I designed what happens when something goes wrong* When a recording won’t upload, can’t be turned into text, or doesn’t answer a question, the patient sees what happened, what was kept and what to do next.
- After: *When something goes wrong, the patient knows what happened and what to do* A recording might fail to upload, fail to turn into text, or not answer a question. In each case the patient sees what happened, what was kept and what to do next.

**9. Develop**

- Before: *A long question is never cut off, or mistaken for a suggestion* The row grows with the question: 56pt minimum row and 44pt targets on every device. After V1, a patient’s own questions looked just like the app’s suggestions, so I made suggestions opt-in with an undo.
- After: *A long question is never cut off, or mistaken for a suggestion* In the first version, a patient’s own questions looked just like the app’s suggestions. I made suggestions something a patient chooses to add, with an undo, and let each row grow to fit its question.

**10. Develop**

- Before: *Testing with patients moved the checklist below their questions* Teammates moderated sessions onsite with 11 to 15 patients, alongside a parallel Maze study. I observed the sessions, interpreted what we saw and turned it into the next iteration.
- After: *Testing with patients showed their questions belonged above the checklist* Teammates moderated sessions with 11 to 15 patients onsite, alongside an unmoderated online study in Maze, a testing tool. I observed the sessions and turned what we saw into the next version.

**11. Deliver**

- Before: *I handed flows, states and components to a first build* Every failure state and the unanswered case went to a first build in Playground as designed states. It was running there when priorities changed above me, and it never shipped.
- After: *I handed the flows and every state to a first build. It never shipped.* Every failure state and the unanswered case went to the first build as designed screens. It was running in a test environment when priorities changed above me, and it never shipped.

**12. Outcome**

- Before: *Patients prepared unassisted and understood where answers came from* In pilot testing, unassisted completion of the preparation tasks reached about 85–90%, and comprehension that an answer was quoted from their own recording about 80–90%.
- After: *Patients prepared on their own and understood where answers came from* In the usability evaluation (11 to 15 patients onsite, plus the online study), about 85–90% completed the preparation tasks without help, and about 80–90% understood that an answer was quoted from their own recording.

## Specimen

**1. Overview**

- Before: *I redesigned an oncology specimen kit so samples arrive ready to test* A clinician prepares a patient’s tissue to the lab’s specification, packs it into this kit and ships it for an assay. A rejected specimen writes off the whole assay.
- After: *I helped redesign a cancer-testing kit so tissue samples arrive ready to test* A clinician prepares a patient’s tissue to the lab’s specification, packs it in this kit and ships it to the lab. If the lab rejects the sample, the whole test is lost, and tumour tissue can’t simply be collected again.

**2. Overview**

- Before: *I was the support designer on a three-person subteam* One senior designer owned direction and one contributed design. I synthesized the onsite research, presented the findings, and wrote the subteam’s Jira tickets and kept them current.
- After: *I was the support designer on a three-person team* One senior designer set the direction and another contributed design. I pulled together the onsite research, presented what we found, and wrote and maintained our team’s Jira tickets.

**3. Discover**

- Before: *The kit arrived with every instruction on one sheet and nothing holding the specimen* Opening the kit, I found the preparation specification on a single sheet in the lid, and the base below it empty.
- After: *The kit arrived with every instruction on one sheet and nothing holding the sample* When I opened the kit, the preparation instructions were printed on a single sheet inside the lid, and the base below was empty.

**4. Define**

- Before: *In the lid, the costliest mistakes read last* I audited the sheet against the decisions it asked a clinician to make: compressed type, the block specification printed three times, and the rejection criteria buried at the foot.
- After: *On the instruction sheet, the costliest mistakes were the last thing anyone read* I checked the lid’s instruction sheet against the decisions a clinician has to make. The type was cramped, one requirement was printed three times, and the reasons a lab refuses a sample sat at the bottom.

**5. Define**

- Before: *A specimen travelling loose can arrive compromised* The base had no insert, tray or liner, and the specimen travels as a rigid slide holder or a tissue block container. From the project file: what the box takes in transit.
- After: *With nothing holding it, the sample could arrive damaged* The base had no insert, tray or liner. The sample travels either in a rigid holder of glass slides or in a container for a tissue block. This chart from the project file shows what the box goes through in transit.

**6. Develop**

- Before: *I reordered the sheet so the reasons a sample gets refused read first* Nobody was re-tooling the box, so I left the sheet where it was and changed the order of what it said. The original is on the left; my reordering on the right.
- After: *I reordered the sheet so the reasons a sample gets refused come first* The box was already being manufactured, so the sheet had to stay where it was. I changed the order of what it says instead. The original is on the left, my version on the right.

**7. Develop**

- Before: *I made the slide count the only value that changes* The block requirement was the same for every test, so I collapsed it into one cell spanning three rows. Before, a reader compared rows to find the one number that differed.
- After: *I made the slide count the one value that differs between tests* The table had a row per test. Every test needs the same tissue block, the preserved piece of tissue, but a different number of slides. I merged the repeated block requirement into one cell, so the slide count stands out.

**8. Develop**

- Before: *I pulled the rejection criteria into a labelled row of six* They were a run-in list under the table, read after the decision they were meant to prevent. Each specimen type that can’t be tested now has its own mark and name.
- After: *I turned the rejection rules into six named symbols* The reasons a lab refuses a sample were a run-on list under the table, read after the decision they were meant to prevent. Now each kind of sample the lab can’t test has its own symbol and name.

**9. Develop**

- Before: *I specified a one-piece foam insert with a cavity for each carrier* A die-cut polyethylene insert for a standard 8 × 8 × 2.5 in mailer gives the specimen one place to sit, instead of leaving the clinician to decide.
- After: *I specified a foam insert so the sample has one place to sit* Instead of leaving the clinician to improvise, a one-piece foam insert fits the kit’s standard 8 × 8 × 2.5 in shipping box, with a space cut to the shape of each kind of sample holder.

**10. Develop**

- Before: *The insert holds either carrier* A rigid slide holder of up to 25 slides or a tissue block container: each has a cavity shaped to it.
- After: *The insert holds either kind of sample* There’s a space shaped for a rigid holder of up to 25 slides, and one for a tissue block container.

**11. Deliver**

- Before: *Both changes had to fit a box that was already being made* The instructions print on panel A, the inner lid; the foam sits on panel B, the base. I kept the sheet and the foam in one ticket, because the box folds as one piece.
- After: *Both changes had to fit a box that was already being made* The box folds from one flat sheet: the instructions print on panel A, inside the lid, and the foam sits on panel B, the base. Because it’s one piece, I kept both changes in one ticket.

**12. Deliver**

- Before: *The instructions and the insert went into manufactured kits, and I saw them there* My direct contribution was the instructions and their graphics. These are the same two panels with the artwork applied.
- After: *The instructions and the insert went into manufactured kits, and I saw them there* The instructions and their graphics are my direct work; the insert is the part I specified. Here are the same two panels with the artwork applied.

**13. Outcome**

- Before: *Handling got about 20% faster on the tasks my instructions changed* Before-and-after timing, internally reported. The wider packaging initiative measured about 0.5 points fewer specimens rejected on arrival, which is not mine alone.
- After: *Handling got about 20% faster on the tasks my instructions changed* Measured before and after, and internally reported: about 20% faster on the tasks my instructions changed. Separately, the wider packaging program, not my work alone, saw about 0.5 percentage points fewer samples rejected on arrival.

**14. Reflection**

- Before: *Neither change added information. Both were about where it sits.* I moved a block specification across three rows, raised the criteria above the fold, and cut a cavity to the shape of the container so there is one place to put it.
- After: *Neither the instructions nor the insert added information. Both changed where it sits.* I merged a repeated requirement, moved the rejection rules to the top, and cut a space the shape of each holder so there’s one place to put it.

## Audit

**1. Overview**

- Before: *I audited a clinical portal by the decisions providers make in it* Oncology providers use this portal between patients to order tests, track specimens, read results and clear follow-up work. I reviewed four of its workflows and rewrote what was slowing them down.
- After: *I audited a clinical portal by the decisions people make in it* Oncologists, nurses and testing coordinators use this portal between patients to order tests, track samples and read results, much of it from a work queue with one row per item. I reviewed four workflows and rewrote what slowed them down.

**2. Discover**

- Before: *The library passed its own check, yet its screens slowed providers down* In the work queue, the same required action was a button in one row, a link in another and a menu item in a third. Statuses named what the system was doing, not who had to act.
- After: *The components matched the design system, yet the screens still slowed providers down* It passed a standard check against its component library. Yet the same action was a button in one row and a link or a menu item in others, and no status said who had to act.

**3. Discover**

- Before: *Three kinds of provider pass through the portal, mostly between other work* For the oncologist and the nurse the portal is a checkpoint between other work. For the testing coordinator it is the queue he works from. None of them is there for long.
- After: *Three kinds of provider use the portal, mostly between other work* For the oncologist and the nurse, the portal is a quick stop between patients. The testing coordinator works from its queue. None of them stays long, so a screen has to be clear at a glance.

**4. Discover**

- Before: *Each workflow broke differently, for the same reasons* I ran every workflow twice on the same record: once in the system as audited, once with the changes applied. Choose a workflow to see what was breaking and what I changed.
- After: *Each workflow broke in its own way, for the same reasons* I ran each of the four workflows (orders, samples, results and tasks) twice on the same record: once as the portal was, once with my changes. Choose a workflow to see what was breaking and what I changed.

**5. Discover**

- Before: *Some of the inconsistency started at handoff* Tracing it back, the visual spec showed screens, components and labels, and left behaviour, approved copy, states, accessibility and acceptance criteria for engineering to guess.
- After: *Part of the inconsistency started at the handoff to engineering* When I traced it back, the design spec showed screens, components and labels, but left behaviour, approved wording, states, accessibility and acceptance criteria for engineers to guess.

**6. Define**

- Before: *Deciding what a row shows is a privacy decision* The patient and workflow context a row carries at a glance is protected health information, so I reviewed the status copy, the row context and the error text before the pattern moved into iteration, and kept checking it as the states were specified.
- After: *What a row shows at a glance is also a privacy decision* Each row shows patient and workflow details, which is protected health information. So I reviewed the status wording, row details and error text for privacy before the design moved forward, and kept checking as each state was specified.

**7. Develop**

- Before: *I replaced four different rows with one: the Provider Action Queue* All four workflows asked the same question in different words. One row now carries all of them: priority, patient and workflow, status, required action, owner, due and next step.
- After: *I replaced four different rows with one shared row* Orders, samples, results and tasks each had their own row, but all asked the same thing: what’s happening, what needs attention and what to do next. One shared row, the Provider Action Queue, now answers it everywhere.

**8. Develop**

- Before: *I ranked the rows: one required action, always in the same column* The same four problems repeated in every workflow, so I made the fix one shared pattern rather than four redesigns. Everything else in a row is demoted behind its next step.
- After: *In every row, the one required action sits in the same place* The same four problems showed up in every workflow, so one shared fix made more sense than four redesigns. The next step is always in the same column, and everything else in the row steps back.

**9. Develop**

- Before: *I rewrote every status to name who owns the next step* The colour coding was already working. The words were not: “Pending” and “Review” named a system state. Each status now says whose move it is and whether the provider has to act.
- After: *I rewrote every status to say whose move it is* The colours were already working; the words weren’t. “Pending” and “Review” described the system, not the person. Each status now says who owns the next step and whether the provider has to act.

**10. Develop**

- Before: *A failed submission now names the missing field* A failed submission stops a clinical test, so I treated it as the costliest error in the set. Every error carries its type, the specific cause, how to recover and a next step.
- After: *A failed submission now says exactly what’s missing* When an order fails to submit, the patient’s test is held up, so I treated it as the costliest error. Every error now says what went wrong, the specific cause, how to fix it and what to do next.

**11. Develop**

- Before: *No status may arrive as colour alone* I measured every status pairing against WCAG AA before handover and marked the border token as decoration only. Status is always paired with visible text, and with an icon on warnings and errors.
- After: *No status relies on colour alone* Colour alone fails anyone who can’t tell the shades apart. Every status also has visible text, and warnings and errors add an icon. Before handover I measured every status colour pairing against the WCAG AA contrast standard.

**12. Develop**

- Before: *One submission issue, worked through the old portal and then the new one* Same record, same obstruction, same eighteen seconds, so what differs between the two halves is the system and not the story.
- After: *One failed submission, worked through the old portal and then the new one* Same record, same problem, shown in the old portal and then the new one, so the only thing that changes is the design.

**13. Deliver**

- Before: *I handed the row over as a build spec engineers could test against* Product took the behaviour and acceptance criteria; engineering took the nine states and the approved labels. This is the row exactly as I handed it over.
- After: *I handed the row over as a spec engineers could test against* Product took the behaviour and acceptance criteria; engineering took the nine states a row can be in and the approved labels. This is the row exactly as I handed it over.

**14. Deliver**

- Before: *The spec was detailed enough for an AI-assisted tool to build from* A one-line request leaves fields, states, labels, accessibility and behaviour to whoever builds it. The version written from the spec names the fields, the approved labels, all nine states and the rule on colour.
- After: *The spec was detailed enough for an AI coding tool to build from* Compare two requests to an AI coding tool. A one-line request leaves fields, states, labels, accessibility and behaviour to whoever builds it. The request written from my spec names the fields, the approved labels, all nine states and the colour rule.

**15. Outcome**

- Before: *Engineering built my row pattern into production* I handed product and engineering one row pattern, approved status labels, measured contrast pairings, error-state rules and acceptance criteria. Engineering implemented the row; I designed and specified it, and didn’t write the production code.
- After: *Engineering built my row pattern into production* I handed product and engineering the row pattern, status labels, contrast measurements, error rules and acceptance criteria. Engineering built the row; I designed and specified it, and didn’t write the code.

**16. Reflection**

- Before: *Next time I would build the check, not just write the rules* Every rule here is testable, and none was wired to catch a regression before a screen ships. I also changed the words before watching anybody read them.
- After: *Next time I would build the check, not just write the rules* Every rule here can be tested, but none was set up to catch a regression automatically before a screen ships. I also changed the wording before watching anyone read it.

## OptiFlow (copy only; presentation unchanged)

- "Supporting a design lead, I designed the final interactions for the screen where billing reviewers check what an AI model pulled out of each document, and where their correction goes when they disagree with it." → "I was the supporting designer, working with a design lead. I designed the final interactions for the screen where billing reviewers check what an AI model read from each document, and correct it when they disagree."
- "I turned each reviewer decision into structured feedback (…) so engineering had a signal it could act on." → "I made each reviewer decision record four things together: the suggestion, the evidence, the correction and the reason. That gave engineering feedback they could read and act on."
- "The feedback channel returning along the bottom is what this case study is about." → "This case study is about the return path along the bottom: how a reviewer’s correction travels back to engineering."
- "PHI handling" → "how they handled protected patient information (PHI)"; "instrument the reason codes from day one" → "track which reasons are chosen from the first day"; plus three smaller wording fixes.

## TexCivic (copy only)

- "I set my first build aside because search only helps people who know what to ask." → "My first version was a search box. I set it aside because search only helps people who already know what to ask."
- "I explored six information architectures and chose the one built around people’s lives." → "I explored six ways to organise the site and chose the one that groups bills by situations in people’s lives, such as renting."
- "I made every match traceable to a cited section of the bill." → "When TexCivic says a bill affects you, it points to the section of the bill that says so."
- "I designed the database so an unapproved summary can never reach a page." → "AI drafts each plain-language summary, so I designed the database to hold it back until I approve it."
- Two more headings and two FAQ answers, the same way.

Not in scope: Cryptography Explained and Scale have no case study on the site; PNC and First United
Bank live on Framer and were left alone. The FAQs under each stage were not part of this pass.
