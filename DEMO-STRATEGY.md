# Demo Strategy: Builders Mutual Management Demo

> Generated: 2026-05-24
> Target: Builders Mutual Insurance, audit team (Liz Harris + audit director + management)
> Demo mode: Click-through (recorded video, 5 minutes)
> Total length: 5 minutes
> Source brief: BUILDERS_MUTUAL_PLAN.md (the 10 candidate improvements from Liz's May 19 call)
> Skill: demo v1.1, Mode 2 (Update Demo), pipeline entering Phase 3 → 4 → 5

---

## Product Context

lumif.ai Premium Audit (AuditIQ) is an AI-augmented platform for workers' comp premium audit. It ingests policies from PAS systems (Guidewire, Duck Creek, Origami, Insurity), triggers virtual, self-service, or field audits, captures call recordings or field notes, and produces a draft audit report with classification corrections, payroll reconciliations, and subcontractor verification. The human auditor reviews, edits, and approves every output.

**Builders Mutual specifics that shape this demo:**
- Construction-only carrier book
- ~60-person audit team
- ~3,000 to 4,000 audits per month
- **PAS: Guidewire** (per Guidewire's published BM customer case study)
- **Current premium audit tool: Nexus** (the incumbent we are positioning to displace; Liz described it as "very outdated looking")
- Audit mix: ~40% physical (field), ~60% virtual + self-service
- Current pain: manual disbursement-report parsing, subcontractor verification, no AI tooling

---

## Audience Pain (ranked, from Liz's 2026-05-19 call)

| # | Pain | Severity | Source |
|---|------|----------|--------|
| 1 | Subcontractor extraction from disbursement reports is the hardest manual workload | 5 | Liz verbatim: *"We ask them to give us an entire full disbursement report... we try to pull out the ones that are subs... that might be the hardest part for us to kinda get used to. Trusting AI to do it might be a little hard."* |
| 2 | AI outputs must be reviewable + editable, with a visible audit trail | 5 | Liz verbatim: *"AI is like a really good intern... you still kinda gotta check their work."* Anoothi committed on call to address. |
| 3 | Construction-specific regulatory workflows (audit notification letter at kickoff, OCIP/CCIP wrap-ups, COI tracking) | 4 | Liz, multiple mentions across the call. *Earlier draft framed this as twice-send penalty letters; the actual ask is the kickoff notification letter — revised 2026-05-26.* |
| 4 | Hybrid audit modes (40% physical / 60% virtual+SS) | 4 | Liz. Demo today only shows virtual capture; risks an "only works for our 60%" objection |
| 5 | PAS connector credibility (Guidewire, their actual PAS) | 3 | BM is a published Guidewire customer; demo must show Guidewire integration as live, not generic |
| 6 | Justifying audit decisions externally via export/sharing (PDF packet) | 3 | Liz verbatim: *"We have to justify where we put people... we'll end up having to share that out."* |

---

## Wedge (0:00 to 0:30)

> "Builders Mutual's 60 auditors handle 3,000+ premium audits a month. The hardest part isn't the math, it's pulling subs out of a disbursement report. Today that's all manual. Here's what it looks like when the AI does it the way your team would, and you stay in control."

**Why it works for this audience:**
- Names their team and volume in the first 7 seconds
- Names their biggest pain (sub extraction) in the next 7 seconds
- Sets the "you stay in control" trust frame upfront, which is the load-bearing UX choice for the rest of the demo
- Audit director will recognize their own department instantly

**Visual:** Dashboard at original layout. PAS Integration banner reads "Continuously monitoring policies from **Guidewire**" — their actual PAS, lands in 5 seconds, not announced. Connected Systems strip shows Guidewire + ADP + Gusto + Teams + Gmail + SharePoint + Outlook with green dots. Real-feeling numbers, no marketing copy. (No "Nexus" branding anywhere on the dashboard — Nexus is the competitor we're displacing, not a system we sync with.)

**Pain addressed:** #1 (sub extraction) + #2 (trust).

---

## Wow Scorecard

Scored against the 4-advisor Shark Tank panel (Skeptical Buyer, Time Cop, Competitor Spy, Champion) using the 5-test rubric.

| # | Moment | Impact | Believability | Communicability | Differentiation | Time | Sequence |
|---|--------|:------:|:-------------:|:---------------:|:---------------:|:----:|----------|
| **3** | **Disbursement report to sub extraction, with confidence buckets and source-line drill-down** | 5 | PASS (we show source line items + AI reasoning to defuse "too good" skepticism) | PASS | PASS (Nexus, their current audit incumbent, and generic vendors do not do this) | 90s | **PEAK** (2:30 to 4:00) |
| **1 + 10** | **Editable AI findings with confidence chips, "reviewed by Jane Doe" stamps, and AI reasoning popover** | 4 | PASS | PASS | MEDIUM (audit trails are SaaS table stakes generally, but in audit-product context where AI outputs are usually static, this is differentiated) | 45s | **First wow** (0:30 to 1:15) |
| **6** | **Field notes path: Summit Roofing field audit, uploaded notes flow through same AI surfaces** | 4 | PASS | MEDIUM | MEDIUM (the capability exists in incumbents but modeling both paths visibly in-product is the differentiator) | 60s | **Second wow** (1:15 to 2:15) |
| **4** | **AI-drafted audit notification: BM letterhead, records list inferred from policy class, channel toggle, inline edit, one-click send** | 4 | PASS | MEDIUM | PASS (no generic vendor frames the kickoff letter as an AI artifact the auditor reviews + ships) | 45s | **Fourth wow** (4:10 to 4:55) |

**Contrast statements (before → after):**

- **#3:** Auditor manually scans a 200-line disbursement report, eyeballs each row, makes judgment calls on which vendors are subs vs employees vs materials. → AI categorizes into three confidence buckets with per-row reasoning; auditor reviews the ambiguous middle bucket and confirms.
- **#1+10:** Static AI report you take or leave. → Every finding has a confidence chip, an editable amount/text, a "Why this suggestion?" popover with reasoning, and an audit trail of who reviewed when.
- **#6:** Demo only shows virtual capture path. → Demo shows the field path on Summit Roofing with uploaded notes flowing through the same AI processing.
- **#4:** Email-only triggers, no compliance state modeling. → AI drafts the kickoff letter on Builders Mutual letterhead with a records list inferred from the policy class. Auditor edits the list inline, ships via Email + Letter PDF in one click. The audit is officially underway.

### Cut Moments (with reasons, user can override at Gate 1)

| # | Moment | Cut reason | What we still build |
|---|--------|-----------|----------------------|
| 2 | PDF / worksheet export | Every SaaS has PDF export. Skeptical Buyer and Competitor Spy both shrug. Champion can't sell it internally. | Build the button on AuditOverview + Workbench so when Liz asks "can I export?" the answer is yes. 5-second drive-by mention in the close, not a scene. |
| 5 | Pre-approach letter as named timeline step | 15-second timeline label change. Too small to be a scene; gets diluted as one. | Add the step to the audit timeline data so it appears in the timeline visual; narrator references it in passing during the wedge or the Acme overview. |
| 7 | OCIP / CCIP wrap-up coverage | Niche enough to be a "they did their homework" signal but a discrete scene about wrap-ups breaks pacing. | Mountain View Contractors gets an OCIP badge + one AI finding referencing OCIP exclusion. Surfaces as flavor in the close (5 seconds). |
| 8 | PAS logo grid | Logo grids are demo theater. Skeptical Buyer wants actual data, not vendor wordmarks. | Original Connected Systems strip stays as the wedge backdrop. Guidewire (their actual PAS) is there with a green dot — lands in 5 seconds, never called out as a feature. |
| 9 | COI expiration chips | Color chips on existing fields, weak impact for the audit-director audience in the carrier-audit demo. | Decoration on the Subcontractors tab where it naturally appears alongside the #3 reveal. Save the bigger COI story for a separate GC-product demo. |

---

## Narrative Arc

| Time | Beat | Audit | What happens | Pain addressed |
|------|------|-------|--------------|----------------|
| 0:00 to 0:30 | **Wedge** | Dashboard | Original dashboard layout. PAS Integration banner reads "monitoring policies from Guidewire" (their actual PAS). Connected Systems strip with Guidewire + payroll + collaboration logos visible. Wedge narration lands. | #1, #2, #5 |
| 0:30 to 1:15 | **First wow: Trust** (#1+#10) | Acme | Open Acme Workbench. AI suggestion card shows confidence chip + "Why this suggestion?" popover with reasoning. Auditor edits the dollar impact, clicks accept. Card flips to "Reviewed and accepted by Jane Doe, 2:14 PM." | #2 |
| 1:15 to 2:15 | **Second wow: Coverage** (#6) | Summit Roofing | Cut to AuditQueue, click Summit Roofing (type: FIELD). Workbench opens with "Field notes" upload affordance. Notes upload, same AI processing surfaces field-derived findings. | #4 |
| 2:15 to 2:30 | **Build** | Acme | Quick cut back to Acme Workbench. Auditor needs to verify subcontractors. Sets up the peak. | bridge |
| 2:30 to 4:00 | **PEAK wow: Differentiation** (#3) | Acme | Workbench → Subcontractors tab → Upload Disbursement Report → ingestion loader → 3-bucket reveal (Confirmed / Needs Review / Likely Non-Subs) with confidence. Click a Needs Review row, side panel opens with source line items + AI reasoning. Auditor confirms. | #1 |
| 4:10 to 4:55 | **Fourth wow: Construction-native** (#4) | BrightBuild Renovations | Open NOT_STARTED audit → AI-drafted notification banner → modal preview on BM letterhead → inline edit records list → Send via Email + Letter PDF (both default) → 3-stage send animation → banner switches to sent state. | #3 |
| 4:45 to 5:00 | **Close** | Mountain View + Acme + Analytics | Mountain View OCIP badge + AI wrap-up finding (5s). Export Findings PDF preview on Acme (5s). Cut to Analytics view: construction sub-segment uplift. Close line: *"60 auditors. 3,000+ audits a month. Same human judgment. New leverage. Let's run a pilot on next month's queue."* | #3, #6 |

**Total: 5:00. First wow at 0:30 (passes Time Cop's 90-second rule with margin). Peak wow at the 50% mark, leaves room for compliance credibility moment + close.**

---

## Industry Terminology

| Standard term | This demo uses | Reason |
|---------------|----------------|--------|
| Premium audit (generic) | "Workers' comp premium audit" on first mention, then "audit" | Builders Mutual writes WC; establish then drop the qualifier |
| Subcontractor verification | "Sub extraction" / "pulling out subs" | Mirrors Liz's verbatim language |
| Audit kickoff notification | "Audit notification" | The kickoff letter Liz described — records request on BM letterhead |
| Wrap-up policy | "OCIP project" (with "wrap-up coverage" in parens on first mention) | Liz used both; OCIP is the construction-specific signal |
| Class code | "NCCI class code" on first mention, then "class code" | NCCI is the carrier-recognized standard |
| Carrier | "Builders Mutual" wherever possible (not generic "the carrier") | Personalizes the demo |
| AI agent | "AI" (not "AI agent" or "AI-powered") | Liz's "really good intern" frame works best without robot vocabulary |

---

## Data Requirements

**Companies (extending existing mock data; renames already applied in prior pass):**

| Audit | Company | Role in demo | New data needed |
|-------|---------|--------------|-----------------|
| audit-1 | Acme Construction, Inc. | Hero arc: #1+10, #3 | Disbursement report fixture, additional AI findings with confidence + reasoning |
| audit-2 | BrightBuild Renovations, LLC | #4 audit notification target | NOT_STARTED status, NC policy, virtual audit type, policy class 5645 for records-list inference |
| audit-4 | Summit Roofing Services | Field path: #6 | Field notes fixture, AI-from-field-notes suggestions |
| audit-?? | Mountain View Contractors | OCIP flavor: #7 | OCIP project badge, 1 AI finding referencing wrap-up exclusion |
| (queue background) | BrightBuild Renovations, Keystone Concrete & Foundation, Hartwell Mechanical & Plumbing, Beacon Hill Masonry, LLC | Visual queue depth | No new data; already renamed |

**People:**
- Jane Doe (the auditor whose name appears on edits and approvals; generic, region-neutral)
- Do NOT use "Sharan JM" or any lumif.ai team names; this is the customer's product, not a lumif.ai-branded internal screen

**Documents to fixture:**

| Fixture | Purpose | Size / shape |
|---------|---------|--------------|
| Disbursement report | #3 source data | 30-40 line items: ~5-7 high-confidence subs, ~8-10 medium-confidence "needs review", ~15-20 low-confidence non-subs. Each row: vendor name, payment amount, frequency, payment date, optional COI flag. Mock JSON with structured `ai_reasoning` per ambiguous row. |
| Field notes | #6 source data | 1-page markdown styled like real field auditor notes (Summit Roofing site visit: observed crew sizes, observed equipment, payroll record requests, anomalies) |
| Audit notification letter | #4 visible artifact | Builders Mutual letterhead, records list inferred from policy class + audit type, deadline + portal submission, signature block. Rendered inline in `AuditNotificationModal.tsx` (no separate template file). |
| PDF export sample | #2 drive-by | Single-page Acme audit packet: summary + 3-5 accepted findings with citations + signature block |

**Financial figures (construction-appropriate):**
- Acme written premium: $72,500 (already in mockData.ts)
- Disbursement payments: $1,500 to $45,000 per row, total ~$3.2M
- Portfolio uplift in Analytics: $1.6M YoY (currently shipped) across the 4 construction sub-segments

---

## Demo Mode

**Click-through** (recorded video for the management team).

**Reason:** The audience is Liz + audit director + management, watching async or in a presentation. Click-through gives pacing control so the wow moments land on cadence. Interactive risks dead air or off-script clicks and would blow the 5-minute budget. The same scenes work in interactive mode for the in-meeting follow-up where a presenter clicks live; auto-advance simply disables.

---

## What we are deliberately NOT building this pass

- New top-level routes (everything fits in existing Dashboard / AuditQueue / AuditOverview / Workbench / CallSummary / Analytics)
- Any backend wiring (entirely mock, client-side state)
- A "View original" diff UI for #1 (text "Edited" stamp is sufficient at this fidelity)
- Full settings UI for the pre-approach letter trigger window (#5)
- COI expiration dashboard (#9), chips on existing rows only
- Postal tracking / USPS Certified Mail integration (#4), counter + status is the visible part
- A multi-PAS vendor matrix on the dashboard (#8). Original Connected Systems strip with Guidewire (their actual PAS) is sufficient — it's the right name, prominently displayed, and that's the credibility signal.

---

## Risks the Shark Tank panel flagged

| Risk | Mitigation |
|------|------------|
| **Skeptical Buyer:** Disbursement extraction (#3) is "too good to be true" for auditors who have done this manually for 20 years | Show the source line items + AI reasoning panel. Make the ambiguous "Needs Review" bucket the dominant visual so it's clear AI is not claiming certainty. Confidence is shown as both bucket label AND percentage. |
| **Time Cop:** Five wow moments in 5 minutes risks pacing collapse | Cut three to "supporting features" (#2, #5, #7) so only 4 discrete wow scenes. Field notes scene (#6) is the shortest at 60s because it's defensive (removing a doubt), not offensive (creating a wow). |
| **Competitor Spy:** Audit trail (#1+10) and PDF export (#2) are table stakes Nexus probably has versions of | #1 lives or dies on the AI confidence + reasoning popover combination, not the audit trail itself. PDF export demoted to drive-by. |
| **Champion:** OCIP, twice-send rule, NCCI class codes are jargon-heavy for "forward to my boss" sharing | Champion's target audience is the audit director (insurance-literate), not the CFO. Jargon is a feature, not a bug, for this persona. We pay this tax knowingly. |

---

## Exit criteria for Gate 1

User approves (or revises) each of:

- [ ] **Wedge** as written
- [ ] **Wow scorecard:** which 4 moments survive (with overrides if any)
- [ ] **Cut moments list** (with overrides if any)
- [ ] **Narrative arc:** order and timing of scenes
- [ ] **Terminology table**
- [ ] **Audit assignments:** Acme = hero, Summit = field, Mountain View = OCIP flavor
- [ ] **Demo mode** (click-through)

If approved, advance to Phase 4 (DEMO-SCRIPT.md, scene-by-scene).

---

## Changelog

| Version | Date | Note |
|---------|------|------|
| 1.0 | 2026-05-24 | Initial strategy. Shark Tank panel scored all 10 candidates from BUILDERS_MUTUAL_PLAN.md. 4 survived as discrete wow scenes (#3, #1+10, #6, #4). 5 cut as scenes but built as supporting features (#2, #5, #7, #8, #9). Wedge, narrative arc, terminology, and data requirements specified. Awaiting user approval at Gate 1. |
| 1.1 | 2026-05-24 | **Nexus correction.** v1.0 incorrectly framed Nexus as BM's PAS. Nexus is actually a premium audit + loss control SaaS (a Lumif.ai competitor). BM's PAS is Guidewire (per Guidewire's published BM customer case study). Corrected: (a) PAS systems list (removed Nexus), (b) BM specifics now distinguish Guidewire-as-PAS from Nexus-as-incumbent-audit-tool, (c) pain item #5 reframed as Guidewire connector credibility, (d) wedge visual now references Guidewire prominently (which the original demo already does), (e) cut-moments #8 reframed away from "Nexus highlighted" to original Connected Systems strip, (f) narrative arc wedge entry rewritten. Nexus survives as a competitor name in objection-handling contexts only — never as product UI branding. |
