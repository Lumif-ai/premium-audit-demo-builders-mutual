# Demo Script: Builders Mutual Management Demo

> Generated: 2026-05-24
> Demo mode: Click-through (recorded video)
> Total: ~5:00 across 7 scenes (Scene 5 PEAK: portal-link modal demo retained; the Likely-Not-a-Sub expand+move sub-scene has been cut, −10s)
> Persona: Liz Harris (Technical Manager, Audit Dept) + audit director + management
> Companion: DEMO-STRATEGY.md (approved at Gate 1)

---

## Voice and pacing notes (for the narrator / recording)

- **Tone:** Calm, confident, no salesy lift. Imagine you are explaining to a peer.
- **Pace:** Slower than feels natural for video. Auditors read the screen; let them.
- **Pause discipline:** After each wow moment lands visually, hold the frame for 2-3 seconds before narration moves on. Let the audience screenshot.
- **Jargon allowed:** OCIP, NCCI class code, twice-send rule, COI, disbursement report. Audience is insurance-literate.
- **Pronunciation (TTS/narration):** say **OCIP as "oh-sip"** (one word, how auditors say it — not spelled out O-C-I-P). On-screen text keeps "OCIP".
- **Never say:** "AI-powered", "single pane of glass", "magic", "intelligent", "leverage AI to". These trigger vendor fatigue.
- **Always say:** "the AI did X" (active voice, attributes work explicitly). "You stay in control" (the load-bearing UX claim).

---

## Scene 0 — Onboarding (seamless setup) — NEW 2026-06-11

> Added so the recording opens on the OnboardingModal → PasIntegrationSetup flow
> instead of the already-connected dashboard. This pushes Scenes 1–7 by **+0:40**
> (new total ~5:50). Downstream scene timecodes below are written for the old
> 0:00 start — add 0:40 when recording with this scene in front.

- **Time:** 0:00 to 0:40 (40 seconds)
- **Screen:** `OnboardingModal.tsx` → `PasIntegrationSetup.tsx` → `PolicyIngestionLoader.tsx` → Dashboard
- **Entry point:** Navigate to **`http://localhost:5173/?onboarding=1`**. The `?onboarding=1`
  param forces the onboarding modal regardless of localStorage, so every take starts clean.
- **Narration:**
  > "Setup takes just minutes. You can connect directly to your policy administration system, or import your policies manually from a spreadsheet. For most carriers, the PAS integration is the way to go."
  > *(during connect + ingestion)*
  > "You enter your connection details, the platform establishes a secure connection, and your policies flow in automatically. No exports, no manual entry."
- **Action:**
  - 0:00 — Onboarding modal is up: *"Welcome to Lumif.ai Audit Platform · Get started by importing your policies."* Two cards: **Enable PAS Integration** and **Manual Import**.
  - 0:08 — Click **Enable PAS Integration**. `PasIntegrationSetup` form opens. **Connection URL** and **API Key** are pre-filled (demo values), so **Connect & Import** is already enabled.
  - 0:18 — Click **Connect & Import**. "Connecting to PAS · Establishing secure connection…" spinner (~2s).
  - 0:22 — `PolicyIngestionLoader` runs, then **"Integration Complete! Successfully imported N policies."**
  - 0:33 — Modal closes; the platform lands on the Dashboard (Scene 1 below).
- **Wow:** No (setup / table-setting, but it earns the "minutes to value" claim).
- **Data shown:**
  - Two onboarding options (PAS integration vs. manual CSV/Excel import)
  - PAS form: Connection URL + API Key (pre-filled for demo)
  - Imported policy count from `importPoliciesFromPas()`
- **Transition:** Auto-lands on Dashboard. Continue into Scene 1.

---

## Scene 1 — Wedge

- **Time:** 0:00 to 0:30 (30 seconds)
- **Screen:** Dashboard (`src/pages/Dashboard.tsx`)
- **Narration:**
  > "Builders Mutual's 60 auditors handle 3,000+ premium audits a month. The hardest part isn't the math, it's pulling subs out of a disbursement report. Today that's all manual. Here's what it looks like when the AI does it the way your team would, and you stay in control."
- **Action:**
  - Open on Dashboard at original layout (no custom wedge widgets).
  - PAS Integration banner reads: "Continuously monitoring policies from **Guidewire**" — their actual PAS. No discrete vendor highlight; the right name being there is the wedge.
  - Connected Systems strip visible with green dots: **Guidewire** (active PAS) + ADP + Gusto + Teams + Gmail + SharePoint + Outlook.
  - KPI strip visible (original values: Policies in audit window 8, Avg cycle time 18 days, Additional premium identified $3.2M, % audits using payroll integrations 47%).
  - At 0:25, mouse moves toward the sidebar to navigate to the audit queue (since the original dashboard does not have an inline audit queue widget).
- **Wow:** No (wedge / context setting).
- **Data shown:**
  - PAS Integration banner: Guidewire monitoring active, 12 policies
  - Connected Systems strip: Guidewire (active PAS), ADP, Gusto, Teams, Gmail, SharePoint, Outlook — all green
  - KPIs: 8 / 18 days / $3.2M / 47%
- **Transition:** Click on Acme Construction row. Auto-advance to Scene 2 after 0.5s click delay.

---

## Scene 2 — First wow: Trust (#1 + #10, AI surfaces evidence, auditor enters impact)

- **Time:** 0:30 to 1:15 (45 seconds)
- **Screen:** Acme Construction Workbench (`src/pages/Workbench.tsx`)
- **Narration:**
  > "Acme Construction. The AI has already reviewed the policy, the call transcript, and the payroll. It found a possible misclassification: a steel erector coded as a carpenter. Here's what makes this different. The AI shows what it found and why. The dollar impact is the auditor's call."
- **Action:**
  - Workbench opens with the AI suggestion card prominent.
  - Card shows: title ("Possible misclassification: Steel erector coded as 5403 Carpentry"), confidence chip (**92% · High**), short description, **empty premium impact field with placeholder text "$ Enter premium impact"**, "Why this suggestion?" link, and Accept / Dismiss buttons. The Accept button is disabled until the auditor enters an impact value.
  - At 0:45, click "Why this suggestion?". Popover slides in showing AI reasoning: *"Source: call transcript at 14:32. Insured mentioned 'iron crew of three' performing structural steel erection. NCCI Scopes Manual maps structural steel erection to class code 5040, not 5403 Carpentry. Estimated payroll reclass: $87,400 from 5403 to 5040. Manual citation: NCCI Scopes 5040."*
  - At 0:58, auditor clicks into the empty impact field and types **$11,800** (the auditor's call on the dollar impact based on the AI's reasoning + their own judgment). Accept button activates.
  - At 1:05, click Accept. Card flips: confidence chip replaced by green badge **"Reviewed and accepted by Jane Doe · 2:14 PM."** Impact amount $11,800 now shown as confirmed.
- **Wow:** Yes (scorecard #1 + #10).
- **Data shown:**
  - AI suggestion: Steel erector misclassification (5403 → 5040), 92% confidence
  - AI reasoning text: NCCI Scopes Manual reference + payroll reclass amount
  - Auditor-entered impact: $11,800
  - Reviewer name: Jane Doe
  - Timestamp: 2:14 PM
- **Trust frame:** The AI deliberately does NOT propose a dollar number. It surfaces evidence (transcript quote, payroll math, NCCI citation), the auditor decides the dollar impact. This is the "really good intern" pattern made literal.
- **Transition:** Auto-advance 2s after the green "Reviewed" badge appears. Cut to AuditQueue.

---

## Scene 3 — Second wow: Coverage (#6, Field notes path)

- **Time:** 1:15 to 2:15 (60 seconds)
- **Screen:** AuditQueue → Summit Roofing Workbench (`src/pages/AuditQueue.tsx` → `src/pages/Workbench.tsx`)
- **Narration:**
  > "40% of your audits are field audits. They don't have a Teams call. Watch what happens when the auditor uploads field notes instead."
  > *(pause for field notes upload animation)*
  > "The same AI processes the notes, surfaces the same kinds of findings. Your field auditors don't get a second-class product."
- **Action:**
  - Cut to AuditQueue. Mouse moves to **Summit Roofing Services** row. Visible badge: **FIELD**. Class code chip: 5551 Roofing.
  - Click Summit Roofing. Workbench opens, but the Call Summary tab shows "Field notes captured" instead of "Meeting recording."
  - "Upload field notes" affordance is highlighted. Click. File picker shows `summit-roofing-field-notes-2026-04-15.md`. Click upload.
  - Ingestion loader appears with construction-specific stages: "Parsing notes... Extracting crew observations... Cross-referencing payroll... Generating findings."
  - At 1:55, findings appear. Two AI suggestions: (1) "Roofing crew size discrepancy: notes describe 8 workers on site; payroll shows 5", (2) "Possible sub on payroll: 'JR Sheet Metal LLC' listed under employees, not subs."
  - Each suggestion has the same confidence chip + reasoning popover pattern from Scene 2.
- **Wow:** Yes (scorecard #6).
- **Data shown:**
  - Summit Roofing audit type: FIELD
  - Field notes filename: `summit-roofing-field-notes-2026-04-15.md`
  - Two AI findings derived from field notes (crew size discrepancy, sub on payroll)
  - Both with confidence chips and "Why this suggestion?" links matching Scene 2 pattern
- **Transition:** 3-second hold on the two field-derived findings. Then mouse moves back to AuditQueue breadcrumb, clicks Acme Construction.

---

## Scene 4 — Bridge to Subcontractors tab

- **Time:** 2:15 to 2:30 (15 seconds)
- **Screen:** Acme Construction Workbench, Subcontractors tab (`src/pages/Workbench.tsx`)
- **Narration:**
  > "Back to Acme. Now the part Liz called the hardest: sorting subs out of a disbursement report."
- **Action:**
  - Workbench opens on Acme. Click Subcontractors tab.
  - Tab is mostly empty: shows "0 subs verified" and a prominent CTA: **"Upload disbursement report"**.
  - Mouse moves toward the CTA.
- **Wow:** No (bridge / anticipation building for peak).
- **Data shown:**
  - Empty subs table
  - Upload disbursement report CTA
- **Transition:** Click the CTA. File picker opens.

---

## Scene 5 — PEAK WOW: Differentiation (#3, Disbursement to sub extraction)

- **Time:** 2:30 to 4:00 (90 seconds) — was 100s; the Likely-Not-a-Sub expand+move sub-scene (−10s) is cut, so all subsequent scenes shift 10s earlier and the total returns to ~5:00.
- **Screen:** Acme Subcontractors tab → DisbursementExtractor component
- **Narration (broken into beats):**
  - *Beat 0 (portal-link affordance, 2:30 to 2:35):*
    > "Acme sent the disbursement report by email. The auditor uploads it here, or if it's still coming, sends a portal link directly to the insured."
  - *Beat 1 (during upload + ingestion, 2:35 to 2:50):*
    > "Auditor drags the report in. 38 line items, $3.2 million in payments across the audit window."
  - *Beat 2 (when 3-bucket reveal lands, 2:50 to 3:10):*
    > "The AI reads every line and surfaces the subcontractor payments, sorted by confidence. Six are AI-confirmed subs, COI on file. Twelve need review."
  - *Beat 3 (when auditor drills into a Needs Review row, 3:10 to 3:50):*
    > "This is the part that matters. The auditor clicks into one that needs review. The AI shows the source line items it pulled from, and the reasoning behind the flag. The auditor decides. The AI just narrows the haystack."
  - *Beat 4 (after auditor confirms, 3:50 to 4:00):*
    > "Moved to confirmed. The audit trail captures the AI's original classification and who made the final call. The auditor has full control here: any line can be reclassified, in either direction."
  - *(Removed) Beat 5 — the "expand Likely Not a Sub bucket and move a row" sub-scene has been cut. The auditor's move-control is already stated in the voiceover, so demonstrating it on the low-value bucket added screen time without new signal.*
- **Action:**
  - At 2:30, mouse moves to **Upload disbursement report** CTA. Below the CTA, a small text-link reads *"Or send portal link to the insured →"*. Mouse hovers over the link.
  - At 2:32, click the portal-link. `<SendPortalLinkModal>` slides in with pre-filled insured email (acme.construction@example.com) + single **Send** button.
  - At 2:34, click Send. Green checkmark animates, modal auto-closes at 2:35.
  - At 2:35, file picker visual (no actual upload), 500ms then transition to ingestion loader.
  - From 2:35 to 2:43 — `<IngestionStageLoader>` runs 4 stages over 8 seconds with coral pulsing dot + stage text + thin progress line: "Parsing disbursement report..." → "Matching vendors..." → "Checking COIs..." → "Categorizing by confidence."
  - At 2:43 — loader fades out. From 2:43 to 2:50, prep for reveal (fade-in choreography below starts at 2:50).
  - At 2:50 — **verdict bar fades in** (250ms): `6 AI Confirmed | 12 Need Review` in large numerals at the top of the bucket area, with `Total line items 38` on the right. (The "Likely Non-Subs" cell has been removed entirely — non-subs are filtered out and never surfaced; Total stays 38, the real report line count.) Then **both rendered bucket sections fade in together** (400ms, NO per-row stagger):
    - **AI Confirmed (6 vendors, green left-border, compact):** Vendor name, total paid, COI status (green check), `<ConfidenceChip>` rendered only when borderline (none in this section since all are 95-99%).
    - **Needs Review (12 vendors, amber left-border + subtle amber background tint, 50%+ vertical real estate):** Vendor name, total paid, `<ConfidenceChip>` shown for borderline values (75-85%). "Review" button per row.
    - *(The "Likely Not a Sub" bucket is no longer rendered as its own section — its 20 count still shows in the verdict bar headline, but the expandable list is cut.)*
  - At 3:10, click "Review" on the first Needs Review row: **"BlueRidge Fabrication, LLC, $18,400"**.
  - `<DisbursementSourcePanel>` slides in from right (480px width, matches Pass A panel system). Shows:
    - **Panel header:** "BlueRidge Fabrication, LLC · $18,400 total" (context preservation per Norman)
    - **Source payments table:** 3 rows showing $6,200 / $7,800 / $4,400 with payment dates (all Q3 2025), grouped by vendor
    - **AI reasoning (4 structured bullets, NOT prose per Tufte):**
      - "Vendor name contains 'LLC' — entity type consistent with contractor"
      - "Total payments exceed $10,000 threshold — above materials average for this insured"
      - "Payment cadence is project-based (3 payments in 60 days), not monthly — consistent with subcontract work"
      - "No COI on file — flagged for compliance verification"
    - **Footer actions:** **Confirm as Sub** (coral primary) + **Mark as Not a Sub** (text secondary)
    - Close affordances: X button top-right + click-outside + Esc key
  - At 3:50, click **Confirm as Sub**. Source panel slides out. Row animates out of Needs Review (slide-up + fade, 200ms), slides into AI Confirmed section (slide-in from above). Verdict bar count updates 6 → 7 with subtle bounce (300ms).
  - From 3:55 to 4:00, the new confirmed row shows **inline attribution at the row's right edge** (per Round 2 / Norman + Tufte): `✓ Confirmed · JD · 2:18 PM`, with **AI-original-classification preserved as subscript**: `AI: 75% Needs Review`.
  - At 4:00, hold on the updated AI Confirmed section showing the confirm attribution, then move on. (The prior "expand Likely Not a Sub + move a row" beat is cut — Scene 5 now ends at 4:00.)
- **Wow:** Yes (scorecard #3, PEAK).
- **Data shown:**
  - Filename: `acme-disbursement-report-2025-Q4.csv`
  - Verdict-bar counts (headline): 6 AI Confirmed / 12 Needs Review, Total line items 38 (non-subs cell removed)
  - Rendered bucket counts at start: 6 AI Confirmed / 12 Needs Review (Likely Not a Sub section not rendered)
  - Rendered bucket counts at end: 7 AI Confirmed / 11 Needs Review (after the BlueRidge confirm)
  - Drill-in row: BlueRidge Fabrication, LLC, $18,400, 3 source payments (Q3 2025)
  - AI reasoning: 4 structured bullets (entity type, $ threshold, cadence, COI)
  - Audit trail at row level: both the AI's original classification AND the auditor's final call preserved inline
  - Portal modal recipient email: acme.construction@example.com (fake for demo)
  - Full disbursement fixture (38 line items, $3.2M total) lives in `demo-fixtures/acme-disbursement.json`
- **Transition:** 3-second hold on the updated AI Confirmed section showing both attribution patterns. Then cut to BrightBuild Renovations Workbench to set up Scene 6 (audit notification).

---

## Scene 6 — Fourth wow: Construction-native (#4, AI-drafted audit notification)

> **Revised 2026-05-26.** Earlier draft was a penalty / twice-send letter scene. Liz's actual ask was the **audit notification (kickoff letter)** — the letter sent to the insured when an audit is triggered, listing required records and BM's underwriting/legal language. That is what this scene now demos.

- **Time:** 4:10 to 4:55 (45 seconds)
- **Screen:** BrightBuild Renovations Workbench (`/audit/audit-2/workbench`) with `AuditNotificationBanner.tsx` + `AuditNotificationModal.tsx`
- **Narration:**
  > "BrightBuild Renovations. Fresh audit, hasn't been kicked off yet. The AI has already drafted the kickoff letter — Builders Mutual letterhead, records list inferred from the policy class, the standard compliance language. Auditor reviews, tweaks if needed, sends."
- **Action:**
  - Workbench opens on BrightBuild Renovations (status NOT_STARTED). Coral banner sits under the page title: *"AI drafted the audit notification — Kickoff letter ready · Review and send."*
  - Click **Review and send**. Modal opens: *"Audit Notification · BrightBuild Renovations · WC-654321 · Virtual audit"*
  - Channel checkboxes default both checked: **Email** ✓ and **Letter (PDF attached)** ✓.
  - Letter preview on Builders Mutual letterhead:
    - "Builders Mutual Insurance Company · PO Box 26100, Raleigh, NC 27611 · (800) 809-4859"
    - Today's date · insured address block
    - **RE:** Premium audit notice for policy WC-654321 · audit window · Virtual audit type
    - Body paragraph
    - **Records we need from you** — bulleted list of 4 items with a small **Edit** button
    - Submission deadline: 30 days · portal + email options
    - Closing: auditor name + "Audit Department · Builders Mutual"
  - At 4:25, click **Edit** next to the records list. Bullets become inline inputs with **+ Add record** and per-row trash icon. Add or tweak one record, click **Done**.
  - AI footnote below the letter (italic, subtle): *"Records list auto-generated from policy class 5645 and virtual audit type. 4 of 4 reviewed."*
  - At 4:40, click **Send audit notification**. 3-second progress in modal footer: *"Sending via email…"* → *"Attaching letter PDF…"* → *"Logging to audit timeline…"*
  - Modal closes. Banner switches to the sent state: green checkmark + *"NOTIFICATION SENT · {timestamp} · via Email + Certified letter PDF · awaiting records from insured."*
- **Wow:** Yes (scorecard #4 — the construction-specific kickoff workflow Liz described, with AI as a drafting copilot rather than a from-scratch tool).
- **Data shown:**
  - Channels: Email + Letter PDF (default both)
  - Letter template: Builders Mutual letterhead, records list inferred from policy class
  - Inline edit affordance on the records list (auditor stays in control)
  - AI provenance footnote
  - Audit-notification timestamp + channels visible after send
- **Transition:** 2-second hold on the sent-state banner ("awaiting records from insured"), the moment the audit is officially underway. Then auto-advance to Scene 7.

---

## Scene 7 — Close (Mountain View OCIP + PDF + Analytics)

- **Time:** 4:55 to 5:10 (15 seconds)
- **Screen:** Quick montage across three views, ends on Analytics
- **Narration:**
  > "Mountain View Contractors, OCIP project. The AI knows the subs covered under the wrap-up are excluded from this carrier's exposure. Acme audit packet exports to PDF in one click. Across the portfolio: 60 auditors, 3,000+ audits a month. Same human judgment. New leverage."
- **Action:**
  - **(4:45 to 4:50, 5s) Mountain View Contractors AuditOverview:** Quick cut. Shows OCIP badge near the policy header. Below, one AI finding visible: *"Subcontractor JR Sheet Metal LLC enrolled in OCIP, excluded from this carrier's exposure calculation. Source: project OCIP enrollment registry."* Impact field shows "Pending auditor review" (no AI-proposed dollar).
  - **(4:50 to 4:55, 5s) Acme PDF export:** Quick cut back to Acme. "Export Findings" button highlighted. Click. PDF preview slides in showing single-page audit packet (Acme summary, 5 findings with citations, signature block).
  - **(4:55 to 5:00, 5s) Analytics view:** Quick cut to Analytics page. Bar chart visible: portfolio uplift by construction sub-segment. Bars labeled Roofing & Specialty Trades / GC / Mechanical / Residential Remodeling. Total YoY uplift visible: $1.6M.
  - **Final frame at 5:00:** Hold on Analytics view for 2-3 seconds. Video ends. No closing slide.
- **Wow:** No discrete wow (closing montage that delivers the supporting features cut from scenes).
- **Data shown:**
  - Mountain View: OCIP badge + 1 AI finding referencing wrap-up exclusion, no AI dollar proposed
  - Acme PDF: single-page rendered preview
  - Analytics: 4-segment bar chart, $1.6M YoY total
- **Transition:** End of demo. Hold on Analytics view, fade to black.

---

## Scene transition summary

| Scene | Time | Type of transition |
|-------|------|--------------------|
| 1 → 2 | 0:30 | Click on queue row + 0.5s delay |
| 2 → 3 | 1:15 | Auto-advance 2s after Reviewed badge |
| 3 → 4 | 2:15 | Click on Subcontractors tab via breadcrumb |
| 4 → 5 | 2:30 | Click Upload CTA, file picker opens |
| 5 → 6 | 4:10 | Click back to AuditOverview |
| 6 → 7 | 4:55 | Auto-advance after sent-state banner hold |
| 7 → end | 5:10 | Fade to closing slide |

---

## Data fixtures (separate files)

| Fixture file | Path | Purpose |
|--------------|------|---------|
| Disbursement report | `demo-fixtures/acme-disbursement.json` | 38 line items, $3.2M total, with AI confidence + reasoning per row |
| Field notes | `demo-fixtures/summit-roofing-field-notes.md` | 1-page field auditor notes from Summit Roofing site visit |
| Audit notification template | inline in `src/components/AuditNotificationModal.tsx` | Builders Mutual letterhead, AI-inferred records list, deadline + portal submission language. (Earlier `demo-fixtures/penalty-letter-template.md` is retained as scope reference only — not used by the running demo.) |
| Extended AI suggestions | `demo-fixtures/ai-suggestions-additions.ts` | New AI findings (confidence + reasoning, no AI-proposed dollars) for scenes 2, 3, 5, 7 |
| Mountain View OCIP finding | `demo-fixtures/mountain-view-ocip-finding.md` | One AI finding text + reasoning for OCIP wrap-up exclusion |

All fixture files generated alongside this script. Inspect before approving.

---

## Pre-Gate 2 hook results (manual run)

The skill specifies 4-5 hooks. Running them manually since hook scripts are not installed in this project:

- **PII scan:** PASS. Only Jane Doe (fictional auditor) appears. No insured PII, no real auditor names, no Lumif team names on screen.
- **Terminology consistency:** PASS. Verified terms against strategy doc: "audit", "sub extraction", "NCCI class code", "OCIP project", "non-compliance penalty notice", "Builders Mutual". No banned terms (no "AI-powered", no "single pane of glass", no "leverage AI to"). No Liz name-drop in narration.
- **Scene completeness:** PASS. All 7 scenes have Screen, Narration, Action, Wow, Data, Transition.
- **Script-strategy alignment:** PASS. All 4 surviving wow moments present and in approved sequence. Wedge in scene 1. Peak at scene 5 (2:30, 50% mark per strategy).
- **Fixture validity:** PENDING (fixtures written next).

---

## Exit criteria for Gate 2

User approves (or revises):

- [ ] **Narration wording** for all 7 scenes (especially the wedge and the closing line)
- [ ] **Action choreography:** click sequences, animation cues, hold timings
- [ ] **Data shown** specifics: dollar amounts, vendor names, confidence percentages, AI reasoning text
- [ ] **PII decisions:** Sharan's name + email appearing in the closing slide
- [ ] **Fixture data:** the 6 fixture files (most importantly the disbursement report, since it's the peak)

If approved, advance to Phase 5 (build).

---

## Changelog

| Version | Date | Note |
|---------|------|------|
| 1.0 | 2026-05-24 | Initial script. 7 scenes covering 5:00. 4 wow scenes (scorecard #1+10, #6, #3 peak, #4) and 3 non-wow scenes (wedge, bridge, close). Manual hook runs all PASS except fixture validity (pending). Awaiting Gate 2. |
| 1.1 | 2026-05-24 | Gate 2 corrections applied: (1) penalty letter now uses generic "applicable state non-compliance provisions" instead of fabricated NC statute, (2) no AI-proposed dollar amounts anywhere, AI surfaces evidence + reasoning, auditor enters impact (sharpens the "really good intern" frame), (3) "Here's the part Liz cared about" narration removed, generic "This is the part that matters" instead, (4) closing slide deleted, demo ends on Analytics hold, (5) pilot pricing framing removed from in-demo content (moves to live conversation). |
| 1.2 | 2026-05-24 | **Nexus correction.** Scene 1 (Wedge) rewritten: Nexus was wrongly framed as BM's PAS. Nexus is a premium audit + loss control SaaS (Lumif competitor). BM's PAS is Guidewire. Scene 1 now opens on the original dashboard (Guidewire shown as active PAS in Connected Systems strip + PAS Integration banner). No "Nexus highlighted" pan, no PAS vendor matrix. The right carrier name being there silently is the wedge. KPI values reverted to original ($3.2M / 47% / 18 days / 8). Original dashboard already does the work — no Pass B customizations needed. |
| 1.3 | 2026-05-24 | **Pass C brainstorm decisions applied to Scene 5.** Two additions: (1) Beat 0 — 5-sec portal-link modal demo (insured can upload directly via a link the auditor sends; modal pre-filled with insured email, single Send button, fake-send checkmark, auto-close). (2) Beat 5 — 10-sec Likely Not → AI Confirmed sub-scene (auditor expands Likely Not bucket, spots miscategorized vendor "Coastal Site Services, $87,600", uses RowActions "Move to..." dropdown). Beat 1 (upload + ingestion narration) compressed from 20s to 15s. Net Scene 5 duration: 90s → 100s. Scenes 6 + 7 shift +10s; total demo 5:00 → 5:10. Buckets renamed: "Confirmed Subs" → "AI Confirmed" (Norman: pre-review "Confirmed" implies finality). New verdict bar at top of bucket area: `6 AI Confirmed \| 12 Need Review \| 20 Likely Non-Subs`. ConfidenceChip rendered conditionally (borderline values only, not every row). DisbursementSourcePanel = new sibling component to AISuggestionPanel (not a variant). Inline row-level audit trail: `✓ Confirmed · JD · 2:18 PM` + `AI: 75% Needs Review` subscript. AiAttributionStamp gets new `variant="inline"`. |
| 1.4 | 2026-05-27 | **Passes K–S applied.** See "Scene drift since v1.3" section below for the rewritten Scene 4, 5, 6, 7 choreography. Net duration unchanged (5:10) — additions are absorbed by tightening the modal beats. |

---

## Scene drift since v1.3 (Passes K through S)

Eight build passes since v1.3 reshaped the click-through. The scenes still
land the same wows in the same order, but the **how** changed enough that
a fresh recording can't follow the v1.3 step list verbatim. This section
is the patch — read it alongside the original scenes above.

### Scene 4 (now: Bridge to **Documents** tab, not Subcontractors)

**What changed:** In Pass O, the disbursement-upload affordance was lifted
out of the Subcontractors tab and into the Documents tab. The
Subcontractors tab now shows a thin umbrella card pointing the auditor
back to Documents until the extractor has finished loading.

**Revised action choreography:**
- Workbench opens on Acme. Click **Documents** tab (not Subcontractors).
- The Documents tab now shows two sections — **Required documents** and
  **Supplementary** — built from the new `DocumentSlot` primitive (Pass R).
- Required section has three slots: Disbursement report (empty, coral
  border, primary Upload button), the parsed payroll register, and the
  parsed COI bundle. Each parsed slot shows a metadata line
  (`Jan 15, 2026 · 1.2 MB · uploaded by JD`).
- Mouse moves to the **Disbursement report** slot's Upload button.

**Narration tweak:** "The hardest part lives in Documents. Disbursement
report is the slot the AI needs."

### Scene 5 (Sub Extraction) — minor reshoot

**What changed since v1.3:**
1. **Pass O:** entry point moved to Documents tab — `Upload` button on the
   Disbursement-report slot, OR drag the file anywhere in the tab (Pass R
   adds a full-tab drop overlay with coral dashed border + drop hint).
2. **Pass S:** clicking Upload now opens the **real macOS Finder window**
   (via `src/utils/filePicker.ts`). Multi-select supported. The earlier
   "file picker visual" stub at 2:35 is no longer a stub — record the
   actual OS chooser, then dismiss to the ingestion loader.
3. **Pass O:** auto-navigation — when the user picks a file, Workbench
   switches the active tab to Subcontractors so the ingestion loader and
   bucket reveal play in the right context. The user is taken there by
   the system; they don't have to click back.
4. The portal-link beat (Beat 0) still exists but lives on the
   Subcontractors tab umbrella card when the extractor is empty.

**Revised choreography for the upload moment (2:30 → 2:43):**
- 2:30 — mouse on Documents tab → Disbursement report Upload button.
- 2:31 — click. **Native Finder window opens** (this is what's new).
- 2:32 — auditor selects `acme-disbursement-report-2025-Q4.csv`,
  clicks Open.
- 2:33 — Finder dismisses. Tab auto-switches to Subcontractors.
- 2:33–2:43 — `IngestionStageLoader` runs the 4 stages (8s, unchanged).

Everything from 2:43 onward (verdict bar, bucket reveal, drill-in,
manual move) is unchanged.

### Scene 6 (Audit Notification) — substantial rewrite

**What changed since v1.3:** Five build passes (K, L, M, N) reshaped this
scene end-to-end. The wow still lands — AI-drafted letter, auditor stays
in control — but the surface looks very different.

**Pass K — Bulk cockpit added (replaces single-row entry point).**
- AuditQueue now has a multi-select column with checkboxes.
- A `BulkAuditNotificationModal` lets the auditor select N audits and
  send notifications in one batch.
- A persistent CSV download is offered after each send batch.

**Pass L — Renamed + authentic BM letterhead.**
- "Kickoff" is no longer in the UI. Everywhere it now reads **"Audit
  notification."** Update narration to match.
- Letterhead replaced with researched authentic BM values:
  - **Builders Mutual Insurance Company**
  - **PO Box 150005 · Raleigh, NC 27624-0005**
  - **audits@bmico.com · "At work with you®"**
  - Navy left border on the letterhead block.
- Two-pane editor (`AuditLetterEditor.tsx`) replaces single-pane preview.

**Pass M — Single-column WYSIWYG + status semantics fix.**
- Single-column WYSIWYG layout per Pass M (left-pane preview gone).
- **Critical state semantics:** sending the notification does **not**
  flip the audit to IN_PROGRESS. The audit stays NOT_STARTED with a
  "Notification sent" badge. It moves to Ongoing only when records start
  arriving from the insured. (See
  `~/.claude/projects/-Users-sharan/memory/project_audit_notification_status_semantics.md`.)
- Per-row "Send notification" affordance demoted to a subtle text link
  in the AuditQueue Upcoming list — not a button.

**Pass N — Email + PDF tabs.**
- Editor now has **two tabs at the top**: **Email** (default) and **PDF
  letter**. Email tab shows a short cover body. PDF tab shows the full
  letterhead letter. Records list lives in the email body when no PDF
  is attached, in the PDF when both are sent.
- Merge fields like `{{POLICY_NUMBER}}` render as styled chips in
  Template mode and as `<strong>Live values</strong>` in Personalized
  mode (toggle in the toolbar).

**Revised Scene 6 choreography (4:10 → 4:55, same time budget):**

- 4:10 — cut from Acme Scene 5 hold to **AuditQueue** (`/audit-queue`).
  Upcoming list visible. Three NOT_STARTED audits, including BrightBuild.
- 4:13 — auditor multi-selects 3 audits via checkboxes.
- 4:16 — clicks **Send audit notifications (3)** in the action bar.
- 4:17 — `BulkAuditNotificationModal` opens. Top of modal lists the 3
  insureds with their policy numbers.
- 4:20 — modal shows the `AuditLetterEditor`. **Email tab active by
  default.** Subject preview: *"Premium audit notification — Policy
  {{POLICY_NUMBER}}."* Body preview: short cover that links to attached
  PDF.
- 4:25 — click **PDF letter** tab. Full BM letterhead preview slides in:
  PO Box 150005, "At work with you®", records list, deadline.
- 4:30 — toggle **Personalized** view. Merge chips become live values
  (policy numbers, insured names per row).
- 4:35 — back to Email tab. Auditor clicks **Edit** on the records list,
  adds one line, clicks Done.
- 4:40 — click **Send 3 notifications**. Progress in modal footer:
  *"Sending email…"* → *"Attaching letter PDF…"* → *"Logging to audit
  timeline…"* → *"3 sent."* Persistent **Download CSV** button + a
  separate *"✓ Downloaded just now"* confirmation chip.
- 4:48 — modal closes. AuditQueue banner: *"3 audit notifications sent."*
  The 3 audits **stay in Upcoming** with a green *"Notification sent"*
  badge (do not show them in Ongoing — Pass M.3).

### Scene 7 (Close) — premium-sync corrections

**What changed since v1.3:**

1. **Pass P:** Mountain View has **3 OCIP findings**, not 1. The new
   findings cite NCCI Rule 1-D-3, NCCI Rule 2-G, NCCI Rule 2-E-1, ISO
   CG 21 54, and WC 00 03 02 endorsements. The 5-second Mountain View
   cut now shows three rows in the AI Review table, not one.
2. **Pass P:** the infinite spinner on the Mountain View audit overview
   (step-4 stuck CURRENT) was fixed — step 4 is now DONE with timestamp.
3. **Pass Q:** premium numbers are now derived live via
   `computeIdentifiedForAudit` everywhere — `AiExecutiveReportCard`,
   `AuditQueue` Ongoing column, `AuditOverview` KPI. The fixture field
   `audit.premiumIncreaseIdentified` was removed in Pass S. No surface
   should show stale fixture premium; if one does, that's a bug.
4. **Pass P:** Analytics — the "Active auditors / 50 audits per auditor
   per month" tile was **removed**. The math didn't reconcile with the
   queue. Grid is now 2-up. The $1.6M YoY uplift tile remains.

**Revised montage:**
- Mountain View: hold 5s on AuditOverview, OCIP badge prominent, **3**
  findings in the AI Review preview.
- Acme PDF export: unchanged.
- Analytics: 2-up tile grid (NOT 3-up), $1.6M YoY headline tile remains
  as the closing frame.

---

## Cross-cutting UX changes added in Passes K–S

These don't belong to a single scene but should appear consistently in
any recording:

- **DocumentSlot primitive (Pass R)** — every document row in Workbench
  uses the unified slot with 5 visual states (parsed / missing /
  empty-required / empty-optional / parsing). Coral left bar on
  action-needed states.
- **Required + Supplementary groups (Pass R)** — Documents tab no
  longer dumps every doc into one list.
- **Drag-and-drop (Pass R)** — dragging any file over the Documents
  tab pops a full-tab dashed-border overlay. On drop, filename routes
  the file to the right slot (`payroll.csv` → disbursement extractor;
  `field-notes.md` → field notes loader; everything else → extras).
- **Native file picker (Pass S)** — every Upload button now opens the
  real OS chooser via `src/utils/filePicker.ts`. The +Add documents
  button is multi-select. PDF, CSV, XLSX, DOCX, TXT, MD, images all
  pass through `accept`. If a recording shows a stub picker, re-shoot.
- **AI Review umbrella gating (Pass O)** — for Acme, AI Review surfaces
  the subcontractor umbrella row only after the disbursement extractor
  has loaded. Before that, the umbrella is hidden — the auditor sees a
  clean AI Review with only the misclassification finding.

---

## Files to inspect for current state

- `src/components/DocumentSlot.tsx` — the unified document row.
- `src/components/AuditLetterEditor.tsx` — Email + PDF tabs.
- `src/components/BulkKickoffModal.tsx` — bulk audit notification cockpit.
- `src/utils/filePicker.ts` — native file chooser helper (Pass S).
- `src/services/mockDataService.ts` — module-level state (extractor,
  field notes, kickoff notifications) and `computeIdentifiedForAudit`.
- `dogfood-output/PROJECT-STATE.md` — comprehensive 87-feature inventory.
