# Builders Mutual Demo Plan — Liz Harris Improvements

> Self-contained plan for post-compact resume. Read this top-to-bottom before brainstorming.

## Context (for post-compact me)

**The artifact:** A frontend-only React + TS + Vite + Tailwind demo of Lumif.ai's premium audit product, customized for the **Builders Mutual** management-team meeting that Liz Harris (Technical Manager, Audit Dept) is setting up.

**Two repos on disk, both under `~/claude-outputs/companies/lumifai/`:**
- `premium-audit-demo-official/` — **read-only mirror** of `Lumif-ai/premium-audit-demo`. Do NOT modify. Do NOT push.
- `premium-audit-demo-builders-mutual/` — **working copy** on local-only `builders-mutual` branch. **Origin remote removed** so accidental `git push` is impossible. This is the only file tree we edit.

**Source of truth docs already in the repo** (read these for any architectural question):
- `APP_SPEC.md` — original spec from Lumif's product team
- `FUNCTIONAL_REQUIREMENTS.md` — per-route requirements
- `VIDEO_DEMO_TRANSCRIPT.md` — narration the live deployed demo follows

**Liz's call BI is at:** `~/claude-outputs/companies/builders-mutual/context-store-pending-sync/` (6 files — product-feedback, pain-points, icp-profiles, contacts, action-items, competitive-intel). Flywheel API was down so it's saved locally for later sync.

**Recent work already done in this branch:**
- All 12 policies + 3 quotes + 2 PAS-import-simulator policies renamed to construction trades
- 3 AI suggestions rewritten to talk about concrete/framing/steel instead of manufacturing/transportation
- `analyticsData.upliftByIndustry` rebuilt as construction sub-segments

**Dev server:** runs at `http://localhost:5173` via `npm run dev` from the BM folder root.

---

## Why these improvements exist

From the **2026-05-19 Lumif → Liz Harris (Builders Mutual) demo call**. Liz reacted positively to the product but flagged ten specific gaps. Two of them were **commitments Anoothi made on the call** ("we'll add that to the demo so you can see it right away" — for report editability). The rest are her own asks. The next call is with her **management team + audit director**, where the demo needs to address her feedback so it visibly advances rather than re-airing the same gaps.

**Liz's mental model of AI** (use as a North Star for UX choices): *"AI is like a really good intern — they're really, really good, but they're not perfect. You still kinda gotta check their work."* Every change below should reinforce that frame.

---

## The 10 Improvements

Items are numbered for easy reference in the brainstorm. Each has:
- **Why** — Liz's verbatim or the constraint driving it
- **What** — proposed change
- **Where** — files/components likely to touch
- **Decisions needed** — what we need to agree on before building

### 1. Report editability with audit trail [COMMITTED ON CALL]

**Why.** Anoothi explicitly committed on the call: *"We'll also add that to the demo so that you can see it right away."* Liz framed it as: *"AI is a really good intern... you still gotta check their work. So we'll have to kinda edit and check the work a little bit as we go."* Without this, the demo undermines the trust model Liz already has.

**What.** On the Workbench (and/or AuditOverview), every AI-generated finding should be **inline-editable**: title, description, impact dollar amount. Each edit:
- Saves to local component state (mock, no backend)
- Visibly marks the finding as **"edited by Jane Doe"** with timestamp
- Shows a **"View original"** affordance so auditor can compare to what AI proposed

**Where.** `src/components/SuggestionCard.tsx`, `src/components/AiExecutiveReportCard.tsx`, `src/pages/Workbench.tsx`. Likely needs a new `EditableField` primitive.

**Decisions needed.**
- (a) Edit inline (click-to-edit) or via "Edit" button → modal?
- (b) Show audit trail inline on each card, or as a separate "Activity" tab?
- (c) Do we let the auditor edit the AI's *category* (MISCLASSIFICATION / MISSING_EXPOSURE / etc.) or just the text?

---

### 2. PDF / worksheet export

**Why.** Liz: *"Is it something that you can PDF and then share out to policy? Because obviously, that's one of the things we do. Like, we have to justify where we put people, how you code people. A lot of times, we'll end up having to share that out."*

**What.** A visible **"Export Findings"** action on the AuditOverview and Workbench. Click → produces a downloadable **PDF packet** containing: policy summary, all accepted findings with citations, proposed premium adjustment, signature block. Since this is a demo, we can use a client-side library (jsPDF, react-pdf) or simulate by opening a print stylesheet.

**Where.** New `src/components/ExportFindingsButton.tsx`. Hooked into `AuditOverview.tsx` and `Workbench.tsx`.

**Decisions needed.**
- (a) Real PDF (jsPDF) vs. print-styled HTML preview (lighter, still impressive)?
- (b) Include the manual-section citations (NCCI Basic, Scopes, state) in the PDF? Probably yes given the spec.
- (c) Show a "Preview" modal first, or download immediately?

---

### 3. Disbursement report → subcontractor extraction [BIGGEST TRUST GAP]

**Why.** This was Liz's largest objection. *"We ask them to give us an entire full disbursement report... we try to pull out the ones that are subs, and then we pull out the ones that maybe look like subs that we need to ask about... that might be the hardest part for us to kinda get used to. Trusting AI to do it might be a little hard."* The current demo skips this workflow entirely — payroll just appears. If we don't address this, the management demo will hit the same wall.

**What.** Inside the **Workbench → Subcontractors tab**, add:
1. A "Disbursement Report" document type and upload affordance (or use the existing `DocumentUploadModal`)
2. Show AI output in **three buckets with explicit confidence**:
   - **Confirmed subs** (high confidence): name, payments, COI status
   - **Possible subs — needs review** (medium confidence): grayed slightly, "Review" button that opens the line-item evidence
   - **Likely non-subs** (low confidence) — collapsible section so auditor can override if AI missed one
3. Every row links back to the **source line items** in the disbursement report it was extracted from (mock a side-panel that shows the raw entries)

This single change does more than anything else to address Liz's "really good intern" frame.

**Where.** New `src/components/DisbursementExtractor.tsx` and `src/components/SubExtractionBuckets.tsx`. Modify `src/pages/Workbench.tsx` Subcontractors tab. Add mock data: a fake disbursement report with ~30 line items showing how the AI categorizes them.

**Decisions needed.**
- (a) Confidence shown as percentage, three-bucket label, or both?
- (b) Side panel vs. modal for "view source line items"?
- (c) How rich is the mock disbursement data — 30 lines, 50, 100?
- (d) Should we *narrate* the AI's reasoning on a few sample rows ("Flagged as possible sub because: vendor name contains 'LLC', payment over $5k, no recurring frequency") to reinforce the trust frame?

---

### 4. Audit notification (kickoff letter) — AI drafts, auditor sends

> **Scope revised 2026-05-26.** Earlier draft framed this as a "non-compliance penalty letter with twice-send tracking." On closer reading, Liz's ask was the **audit notification** sent at kickoff — the letter listing required records on BM letterhead with the compliance language at the bottom. That kickoff letter is the differentiated workflow; the penalty/twice-send variant is a downstream follow-up not asked for explicitly.

**Why.** Builders Mutual is **legally required** to send a written notification at audit kickoff (not just an email), and the letter must list the specific records required + cite the policy's audit-cooperation condition. Today this is a manual templating step per audit. Liz: *"We send out basically a letter that says... here's the list of information we need from you... on the bottom it has a legal statement... if they don't comply, we can charge them a noncompliant penalty."*

**What (shipped — Pass D).** On the Workbench, for NOT_STARTED audits, an `AuditNotificationBanner` sits below the title: *"AI drafted the audit notification — Kickoff letter ready · Review and send."* Click opens `AuditNotificationModal`:
- Channel checkboxes: **Email** ✓ + **Letter (PDF attached)** ✓ (both default on)
- Letter preview on Builders Mutual letterhead (Raleigh, NC address + phone)
- Insured address block + RE: policy/audit window/audit type
- Body paragraph + **inline-editable records list** with add/remove
- Submission deadline (30 days), portal + email submission instructions
- Closing block with auditor name + Audit Department
- AI provenance footnote: *"Records list auto-generated from policy class {code} and {audit type} audit type. N of N reviewed."*
- **Send audit notification** → 3-stage progress animation → banner switches to sent state

**Where (shipped).** New `src/components/AuditNotificationBanner.tsx` and `src/components/AuditNotificationModal.tsx`. Mounted in `src/pages/Workbench.tsx` with `notificationSent` and `notificationModalOpen` state. NOT_STARTED audits also hide AI banner + Proposed Audit Result card + AI Review umbrella row until kickoff is complete.

**Future scope (NOT in this pass).** The downstream non-compliance penalty letter + twice-send counter + locked Charge Penalty button. Only build if BM raises it specifically — the kickoff letter is the documented Liz ask.

---

### 5. Pre-approach letter automation as a named timeline step

**Why.** Liz called this out unprompted as something Builders Mutual is *currently trying to automate*: *"One of the things we've been looking at is trying to automate what we would call a pre-approach letter, which is a lot of what you're doing — where you're kinda just at a certain time, you're sending out a letter saying, hey, here's your audit."*

**What.** Surface "Pre-approach letter sent" as a **discrete, named step** in the audit timeline (currently the timeline starts at "Audit triggered (PAS)" → "Outreach sent"; we add "Pre-approach letter scheduled" before "Outreach sent"). Also expose a **trigger window setting** ("Send pre-approach letter X days before audit window opens").

**Where.** `src/mockData.ts` (add the step to each audit's `steps[]`), `src/components/AuditTimeline.tsx`, possibly a small settings card on AuditOverview.

**Decisions needed.**
- (a) Just add the step, or build the trigger-window setting UI too?
- (b) Should this be merged into #4 (Notifications) or kept as a separate timeline beat?

---

### 6. Physical audit / field notes as first-class path

**Why.** 40% of Builders Mutual's audits are physical (in-person, no Teams call). Today's demo flow heavily emphasizes the virtual/Teams capture. The risk: management team watches the demo and thinks "this only works for our 60%."

**What.** On the Workbench Call Summary tab, when `audit.type === 'FIELD'`, show a parallel path:
- "Field notes captured by auditor" — uploaded PDF or markdown notes
- Same downstream AI processing surfaces ("Insights from field notes" instead of "Insights from call")
- Optional: show a small badge on the AuditQueue row indicating audit type (VIRTUAL / SELF_SERVICE / FIELD) so the auditor sees the demo handles all three

**Where.** `src/pages/Workbench.tsx` Call Summary tab, `src/pages/CallSummary.tsx`. May need a new `FieldNotesUploader` based on existing `MeetingRecordingUpload.tsx`.

**Decisions needed.**
- (a) Branch conditionally on `audit.type`, or always show both Virtual + Field as tabs?
- (b) Does Summit Roofing Services (audit-4, type FIELD) become the demo path for this story, alongside Acme (audit-1) for virtual?

---

### 7. OCIP / CCIP wrap-up coverage scenarios

**Why.** Construction-specific insurance structures Builders Mutual encounters. Liz: *"There's certain things that, like, construction industry comes across that's a little bit different... we do a lot more COIs, and then we have what we call OCIP, CCIP projects."* Generic demos don't model wrap-up policies.

**What.** Add one mock audit (could repurpose an existing one — e.g., Mountain View Contractors / policy-11) that is part of an **OCIP project**. Surface a small "Project Type: OCIP" badge on AuditOverview and add 1-2 OCIP-specific AI findings (e.g., "Subcontractor enrolled in OCIP — excluded from this carrier's exposure" or "OCIP project misclassification check").

**Where.** `src/mockData.ts` extension. Light component change on `AuditOverview.tsx` to show project-type badge. Possibly 1-2 new AISuggestion entries.

**Decisions needed.**
- (a) Modify Mountain View Contractors or create a new audit-9?
- (b) Just visual badge + suggestions, or build a full "Project membership" panel?

---

### 8. PAS connector — show the right vendor

**[Corrected 2026-05-24.]** Original framing of this item said "They use Nexus" — that was wrong. Nexus (nexusinsurancesolutions.com) is a premium audit + loss control SaaS, i.e., a direct Lumif.ai competitor and the incumbent BM is currently using for premium audit. BM's actual **PAS is Guidewire** (per Guidewire's published BM customer case study).

**Why.** The original demo already says "Continuously monitoring policies from Guidewire" in the PAS Integration banner — which matches BM's actual PAS. That's the wedge: right name, present silently, no callout needed. A multi-PAS logo grid is unnecessary theater for this audience.

**What.** **No change required.** Keep the original Connected Systems strip and PAS Integration banner. Both already reference Guidewire correctly.

**Where.** No code change needed. (Earlier Pass B that introduced a "Nexus highlighted" PAS strip has been reverted.)

**Decisions needed.**
- None. Original dashboard already gets this right.

**Related (for objection handling, not UI).** Nexus is the competitor we are positioning to displace. Liz described their Nexus tool as "very outdated looking" — that's the conversational opening when management asks "what about Nexus?", not a UI element.

---

### 9. COI expiration tracking + auto-renewal (GC product hook)

**Why.** Liz unprompted: *"GCs hate the COI part — it's the worst part of their job."* Even for the carrier demo, showing COI expiration awareness is a credibility signal. For the GC product cross-sell, it's the core feature.

**What.** Two visible additions:
- On the **Workbench Subcontractors tab**: show each sub's COI **expiration date** with a colored chip — Green (>60 days), Amber (30-60), Red (<30 or expired)
- A small "**Auto-renewal requests sent**" badge near expired-COI rows showing "Reminder sent 14 days ago to ABC Roofing LLC"

**Where.** `src/pages/Workbench.tsx` Subcontractors tab. `src/mockData.ts` (some subs already have `coi.expires` — extend to all).

**Decisions needed.**
- (a) Do we need a full "COI expiration dashboard" elsewhere, or is this sub-tab decoration enough for the carrier story?

---

### 10. Visible "human review / approve" beat (AI-as-intern reinforcement)

**Why.** This is the philosophical UX choice that ties everything together. Liz used the intern metaphor — every visible AI action should be reviewable + reversible.

**What.** Lightweight pattern applied across the workbench:
- Every AI finding shows a **"Generated by AI · X confidence · awaiting review"** tag
- Every accepted finding flips to **"Reviewed and accepted by Jane Doe · 2:14 PM"**
- An **"AI Activity Log"** card in the right column of Workbench shows a chronological feed of what the AI did and what the auditor approved/dismissed
- (Optional) A small "Why this suggestion?" link per finding that opens a popover with the AI's reasoning + manual citations

**Where.** Updates to `src/components/SuggestionCard.tsx` and `src/components/AiAgentWorklogCard.tsx` (which already exists — extend it). Adds attribution metadata to AISuggestion shape.

**Decisions needed.**
- (a) Confidence shown as raw % or qualitative bands (High / Medium / Low)?
- (b) Activity log per audit, or portfolio-wide?
- (c) Does this overlap too much with #1 (editability with audit trail), or are they complementary?

---

## Suggested Sequencing (Strawman)

Optimizing for **demo impact per hour of build** + addressing Liz's biggest objection first.

**Pass 1 — "Commitments + biggest gap" (highest priority):**
1. Report editability (#1) — committed on call, can't skip
2. PDF export (#2) — easy, directly answers her ask
3. Disbursement report → sub extraction (#3) — biggest trust gap, deserves the most build time

**Pass 2 — "Construction-native depth":**
4. Physical audit / field notes path (#6) — addresses 40% of their audits
5. Audit notification (kickoff letter, #4) — Liz's ask, AI drafts + auditor edits + sends
6. OCIP/CCIP badge + findings (#7) — construction-specific signal

**Pass 3 — "Polish + trust reinforcement":**
7. Pre-approach letter as named step (#5) — small change, big alignment signal
8. PAS logo grid (#8) — small visual upgrade
9. COI expiration chips (#9) — credibility
10. AI-as-intern attribution (#10) — pattern across the app, can be incremental

---

## Open meta-questions for the brainstorm

1. **Demo length budget.** How long is the management-team demo? 15 min / 30 min / 45 min? That changes how many of these we should actually surface vs. leave latent.
2. **One demo audit or several?** Today the demo lives on `audit-1` (Acme Construction). Do we make Acme carry all 10 improvements, or distribute across audits (Acme = virtual + #1/2/3/5/10, Summit Roofing = field/#6, Mountain View = OCIP/#7)?
3. **Do we change the navigation?** None of these add new top-level routes. But #4 (Notifications) and #10 (AI Activity Log) could justify a Workbench tab or a sub-nav addition.
4. **Mock-data depth.** For #3 (disbursement report) we'd benefit from a realistic 30-50 line item dataset. Do we hand-craft it, or AI-generate it from a real construction GC expense pattern?
5. **What do we NOT build?** Anything we put in scope means longer build. Be honest about what we'd skip — probably #8 (PAS logos) and #9 (COI chips) are cuttable if pressed.
6. **Does any of this go upstream?** The user constraint is "do not modify the official repo," but if changes are valuable, we should flag which ones might be worth proposing as a PR back (after BM demo). Likely candidates: #1, #2, #4 are general; #6, #7 are construction-specific.

---

## Files to know (for post-compact me)

- **App shell:** `src/App.tsx`, `src/components/AppLayout.tsx`
- **Routes:** Dashboard, AuditQueue, AuditOverview, Workbench, CallSummary, QuoteView, Analytics, Login, NotFound — all in `src/pages/`
- **AI/co-pilot components:** `SuggestionCard.tsx`, `AiAgentWorklogCard.tsx`, `AiExecutiveReportCard.tsx`, `QuoteInsightCard.tsx`
- **Mock data:** `src/mockData.ts` (1150 lines — policies, audits, documents, aiSuggestions, quotes, analyticsData, claims, pasSyncStatus)
- **Types:** `src/types.ts`
- **Modals already present** (do NOT duplicate): `DocumentUploadModal`, `ManualImportModal`, `OnboardingModal`, `MeetingRecordingUpload`, `PayrollIntegrationModal`, `PasIntegrationSetup`

---

## Definition of "ready to start building"

Brainstorm exits with:
- [ ] Decision on each "Decisions needed" bullet in items 1-10 (or marked as deferred)
- [ ] Sequencing locked: which items go in Pass 1
- [ ] Demo length and audit distribution agreed
- [ ] Any items dropped from scope explicitly listed
- [ ] One canonical "demo flow" sketched: which routes/audits the demo presenter clicks through, in what order
