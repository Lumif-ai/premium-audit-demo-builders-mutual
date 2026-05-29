# Test Plan: BM Demo Build (Lumif.ai)

**URL:** http://localhost:5173
**Session:** bm-demo
**Date:** 2026-05-26

## Orientation

Click-through demo of a workers' comp premium audit product customized for Builders Mutual Insurance. Three top-level routes (Dashboard, Audit Queue, Analytics) plus a per-audit Workbench. Hero audits are Acme, BrightBuild, Summit, Mountain View. Client-side mock state; no real backend, no real sends.

The core loop the demo showcases:
1. Open an audit from the Audit Queue
2. Review AI findings on AI Review tab (or upload field notes / disbursement first for some audits)
3. Drill into evidence side panels and confirm/dismiss
4. Watch the AI wedge in the left sidebar Proposed Audit Result card + header banner update
5. Export findings packet

## Real data
**Mock only.** No real emails, payments, or external calls in any flow. The "Send audit notification" Send button only triggers a 3-second animation.

## Assumptions
- User persona: BM management-team audience (Liz + peers) watching a demo run. Auditor character on screen is "Jane Doe" / "M. Reyes" depending on the audit.
- All demo audits land via direct URL (`/audit/{id}/workbench`) — Audit Queue is decoration.
- Console errors before any user action are pre-existing (LoadingScreen unused import + emailService.env). Note any **new** console errors that appear after interaction.

---

## BLOCK 1 — Acme Construction full demo arc (the hero scene chain)

**Persona:** Audit Manager Jane Doe walking the BM team through the wedge story.
**URL:** `/audit/audit-1/workbench`
**Steps:**
1. Open Acme Workbench, observe header banner / left sidebar Proposed card / Policy Snapshot
2. Confirm AI Review tab default state: umbrella sub row + 5 findings with prices
3. Click umbrella sub row → switches to Subcontractors tab
4. (Back to AI Review) click Steel erector row → side panel → enter $4,800 → Accept
5. Verify Proposed card + header banner update (Confirmed grew, count-bounce animation)
6. Switch to Subcontractors tab → Choose file → 8-sec loader → reveal verdict bar + buckets
7. Click BlueRidge Review → 480px source panel → Confirm
8. Expand Likely Not bucket → hover Coastal → Move to → AI Confirmed
9. Click Export findings (top-right) → packet preview modal → close

**What to evaluate beyond functional correctness:**
- Animations smooth, count-bounce visible on number changes
- Left sidebar updates in real time
- Status taxonomy correct (Pending → Accepted)
- Side panel scrolling, source citations visible, BM COI rule quote in ai-2 reasoning

## BLOCK 2 — BrightBuild Renovations audit notification (Scene 6)

**Persona:** Auditor kicking off a new audit.
**URL:** `/audit/audit-2/workbench`
**Steps:**
1. Open BrightBuild Workbench (NOT_STARTED)
2. Verify no header banner, no Proposed card, AI Review empty
3. Coral banner under title: "AI drafted the audit notification"
4. Click Review and send → modal opens with BM letterhead preview
5. Verify channel checkboxes (Email + Letter PDF both default)
6. Verify letter content (records list, deadline, closing block, AI footnote)
7. Click Edit on records list → inline editing, add a record, click Done
8. Click Send audit notification → 3-stage progress → modal closes
9. Banner switches to green sent state with timestamp

**What to evaluate:**
- Letter preview readable and professional
- AI provenance footnote present and accurate
- Send animation timing reasonable
- Sent-state copy clear
- Esc / backdrop behavior

## BLOCK 3 — Summit Roofing field notes (Scene 3)

**Persona:** Field auditor M. Reyes uploading notes from a site visit.
**URL:** `/audit/audit-4/workbench`
**Steps:**
1. Open Summit Workbench (IN_PROGRESS, FIELD type)
2. Verify tab labeled "Field Notes" not "Call Summary"
3. AI Review tab empty pre-upload
4. Switch to Field Notes tab → empty drop zone
5. Click Choose file → 8-sec loader → parsed summary card
6. Verify 3 stats (Workers / Subs / FROIs) + coral callout
7. Switch to AI Review tab → 2 findings now visible
8. Click JR Sheet Metal row → side panel → verify BM COI rule verbatim in reasoning
9. Check Subcontractors tab → graceful empty notice

**What to evaluate:**
- Tab swap label/icon correctness
- Findings reveal after upload (not before)
- Field-notes path reuses Pass A AI Review trust patterns
- State persistence across tabs

## BLOCK 4 — Mountain View Contractors OCIP (Scene 7 part 1)

**Persona:** Auditor closing an OCIP-enrolled audit.
**URL:** `/audit/audit-11/workbench`
**Steps:**
1. Open Mountain View Workbench
2. Verify OCIP badge next to title with project tooltip
3. Verify header banner hidden (because $0 identified)
4. Verify Proposed card shows the OCIP finding (1 item, +$0) — NOT empty state
5. AI Review tab shows WRAP_UP_EXCLUSION finding
6. Click finding row → reasoning explains OCIP exclusion with NCCI Rule 2-E
7. Verify Subcontractors tab graceful notice

**What to evaluate:**
- OCIP badge styling + tooltip
- Reduction-direction framing in reasoning
- Card empty-state polish (the fix I applied in I.5)

## BLOCK 5 — Acme export findings packet (Scene 7 part 2)

**URL:** `/audit/audit-1/workbench` (with prior accepted findings, ideally)
**Steps:**
1. Open Acme Workbench
2. Click Export findings button
3. Verify packet preview: BM letterhead, summary block, numbered findings, signature blocks
4. Click Download / Print (cancels the print dialog without printing)
5. Close modal

**What to evaluate:**
- Packet structurally complete
- Signature blocks render
- Findings include manual citations
- Print dialog launches without errors

## BLOCK 6 — Analytics view (Scene 7 part 3)

**URL:** `/analytics`
**Steps:**
1. Verify 3 stat tiles at top ($1.6M YoY, 3,012 audits, 60 auditors)
2. Verify two bar charts (industry + broker) below
3. Verify Top Recovery Segments table at bottom
4. Console sweep

**What to evaluate:**
- Stat tile copy + spacing
- Bar chart values match mockData
- Layout responsive at narrower widths

## BLOCK 7 — Dashboard + Audit Queue smoke

**URL:** `/dashboard`, `/audit-queue`
**Steps:**
1. Dashboard: verify Guidewire as PAS (not Nexus), KPI tiles, Connected Systems strip
2. Audit Queue: verify Acme, BrightBuild, Summit, Mountain View all clickable
3. Click each demo subject → confirms routing works
4. Console sweep across both pages

**What to evaluate:**
- Welcome modal behavior on first load
- Audit Queue row formatting (note: non-demo audits will still show CA — known gap, log as Low severity if visible)
- Routing reliability

## BLOCK 8 — Edge cases & console sweep

**Steps:**
1. Acme Workbench: open AI Review side panel, click another row, verify panel updates without stacking
2. BrightBuild: open notification modal, press Esc during preview, then again during sending (should NOT close during send)
3. Summit: trigger field notes upload, switch tabs mid-loading
4. Browser console: walk each Workbench, note new errors (separate from the 2 pre-existing)
5. Window resize: shrink to ~900px width, see if layout breaks anywhere
