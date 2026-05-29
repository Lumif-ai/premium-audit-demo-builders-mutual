# Builders Mutual Premium Audit Demo — Project State

**Generated:** 2026-05-27
**Repo:** `/Users/sharan/claude-outputs/companies/lumifai/premium-audit-demo-builders-mutual/`
**Stack:** React 18 + TypeScript + Vite 5 + Tailwind 3 + React Router 6
**Hard constraint:** Do not push anything to GitHub. Do not modify the original/official repo. Treat this as a BM-specific fork only.

---

## What this is

A customized click-through demo of Lumif.ai's premium-audit product, scoped to Builders Mutual Insurance Company. Five anchor audits drive the demo storyline:

| Audit ID | Insured | Status | Type | Role in demo |
|---|---|---|---|---|
| audit-1 | Acme Construction, Inc. | IN_PROGRESS | VIRTUAL | The "happy path" — disbursement extraction, AI Review wedge, sub bucketing |
| audit-2 | BrightBuild Renovations | NOT_STARTED | VIRTUAL | The audit notification kickoff (Liz's ask) |
| audit-4 | Summit Roofing | IN_PROGRESS | FIELD | Field notes upload gates AI findings (Summit-specific) |
| audit-7 | (varies) | NOT_STARTED | SELF_SERVICE | Second NOT_STARTED for bulk kickoff demo |
| audit-11 | Mountain View Contractors | IN_PROGRESS | VIRTUAL (OCIP) | OCIP wrap-up exclusion findings, Pass F close montage |

Acme uses NC/SC/VA exposure, class codes 5403/5474/5183/5606/8810, $72,500 written premium, $1.45M payroll. Realistic premium math; do not regress.

---

## Architecture: state management

### Module-level state (survives navigation, resets on page reload)
Stored in `src/services/mockDataService.ts`:

- **`_kickoffNotifications: Map<auditId, {sentAt, channels}>`** — Pass K/M.3
- **`_extractorStates: Map<auditId, DisbursementExtractorState>`** — Pass O/P
- **`_fieldNotesUploaded: Map<auditId, boolean>`** — Pass P/R

### Live wedge helper
`computeIdentifiedForAudit(auditId)` is the **single source of truth** for the "AI identified premium" number. Consumers:
- Workbench header banner ("AI IDENTIFIED +$X")
- Workbench `ProposedAuditResultCard` (left sidebar)
- AuditOverview KPI strip
- AuditOverview `AiExecutiveReportCard`
- AuditQueue Ongoing Audits table "Premium Increase Identified" column

Gates:
- NOT_STARTED audit → returns 0
- FIELD audit + field notes not uploaded → returns 0
- Acme + extractor not loaded → AI Review subset only (no sub findings)
- Acme + extractor loaded → AI Review + sub pending

### Component-local state (resets on tab change)
Workbench owns:
- `acceptedMap`, `dismissedIds`, `manualPendingIds`, `manualInProgressIds` — AI Review decisions
- `subMoves` — sub bucket overrides (Pass H lift)
- `extraDocs` — ad-hoc uploaded docs (Pass Q/R)
- `docOverrides` — fixture-doc upload overrides (Pass R)

---

## Pass-by-pass changelog (recent work, K → R)

### Pass K — Audit notification cockpit (was: kickoff letter)
- `mockDataService` gets `getKickoffPipeline`, `sendKickoffForEntries`, `markKickoffSent`
- New `BulkKickoffModal` component (later heavily refactored)
- AuditQueue rewritten to surface bulk + per-row audit-notification actions
- Dashboard callout: "N audits awaiting notification → Open upcoming audit queue"
- CSV export: replaces HTML packet, 19-column dump including AI Review findings + all sub buckets with auditor overrides

### Pass L — Renames + BM letterhead research
- `kickoff` → `audit notification` across all UI strings
- WebFetch BM site: corrected PO Box from 26100 → **150005**, added tagline "At work with you®", audits@bmico.com, fax 919-227-0350
- New shared `AuditLetterEditor` component
- Dashboard callout drops `?openKickoff=1` auto-open; lands on queue instead

### Pass M — Status semantics + WYSIWYG + CTA subtlety
- **M.3 critical fix:** sending the audit notification letter does NOT transition the audit to IN_PROGRESS. It stays NOT_STARTED with a "Notification sent" badge. Moves to Ongoing only when records arrive. (Saved as memory `project_audit_notification_status_semantics.md`)
- M.2 single-column WYSIWYG letter editor (replaced two-pane)
- M.1 per-row "Send notification" buttons demoted to subtle text links

### Pass N — Email cover + tabs
- `EditableLetterBody` extended with `emailSubject` + `emailBody`
- Two-column tab header in `AuditLetterEditor`: Email | PDF letter
- Email cover by default; PDF tab shows the formal letter on letterhead
- When PDF unchecked: email body auto-expands to include records list inline
- AI-drafted email cover w/ subject template `Premium audit notification — Policy {{POLICY_NUMBER}}`

### Pass O — Documents-first extraction flow
- Disbursement upload affordance moved from Subcontractors tab to Documents tab
- `DisbursementExtractor` refactored to controlled state (lifted to Workbench)
- AI Review umbrella + Subcontractors tab + wedge math all gated on `extractorState === "loaded"`
- Auto-navigation to Subs tab on upload click so user watches the 8s loader
- Reset button removed (user direction)

### Pass P — Premium sync + Mountain View OCIP + small polish
- Extractor state + field notes upload state lifted to `mockDataService` (module-level Maps)
- `computeIdentifiedForAudit` helper unifies the wedge number across Workbench + AuditOverview + AuditQueue
- Mountain View bug: audit-11 step-4 was `CURRENT` (caused infinite spinner) → set to `DONE`
- **3 new Mountain View OCIP exclusion findings** from sub-agent research (IRMI + NCCI + wrap-up endorsement):
  - ai-mv-2: Reclassify project-coded clerical staff out of OCIP (+$4,180)
  - ai-mv-3: Remove hauling sub payroll improperly enrolled (-$6,750)
  - ai-mv-4: Back out tier-2 sub never enrolled in Wilmington OCIP (+$2,950)
- Audit Queue success banner copy: "N audit notifications sent." (no semantics paragraph)
- ExportFindingsModal: persistent "Download CSV" button + separate "✓ Downloaded just now" indicator
- Analytics: dropped "Active auditors / 50 audits per auditor per month" tile (math didn't match queue)
- Field Notes upload moved from its own Workbench tab into Documents tab

### Pass Q — Premium leak fixes + generic upload + MV docs
- `AiExecutiveReportCard` switched from `audit.premiumIncreaseIdentified` (fixture) → `computeIdentifiedForAudit` (live wedge)
- AuditQueue Ongoing column same switch
- Generic "+ Add document" button added to Documents tab
- Mountain View fixture docs added (was empty): Payroll, Subs ledger, COI bundle, OCIP enrollment registry

### Pass R — Documents tab UX redesign (4-lens review)
After Norman/Schoger/Frost/Tufte review:
- New `DocumentSlot` primitive (5 state variants: parsed | missing | empty-required | empty-optional | parsing)
- Documents tab grouped into **Required** + **Supplementary** sections
- Inline `[Upload]` button on MISSING rows (in-place action)
- Drag-and-drop overlay on whole tab; filename-based routing to appropriate slot
- PARSED rows show metadata: `Received [date] · [size] · [source]`
- `Document` type extended with `receivedAt`, `sizeBytes`, `uploadedBy`
- Disbursement description no longer hardcoded "Acme" — only renders for audit-1
- Dead components left in repo: `FieldNotesUploader.tsx`, `DisbursementUploadAffordance.tsx` (no longer imported anywhere)

---

## Feature inventory (87 testable items)

Organized by surface — copy from this list when running smoke tests.

### Dashboard `/`
1. Welcome / onboarding modal (persistent skip via localStorage)
2. Audit notification callout (coral, shows count + urgent)
3. KPI tiles: Policies in audit window, Avg cycle time, Additional premium identified $1.6M, % audits using payroll integrations
4. PAS sync status panel
5. Connected Systems chips
6. Callout deep-link → /audit-queue (no auto-modal)

### Audit Queue `/audit-queue`
7. "Audit Queue" header + "Send audit notifications [N]" filled CTA top-right
8. Upcoming Audits section with PRE-AUDIT / AUDIT READY chips
9. Per-row subtle text link "Send notification →" / "Send now →" (urgent)
10. Per-row send opens personalized modal (substituted values)
11. Bulk send opens template modal (`{{MERGE_FIELD}}` chips)
12. Sent rows stay in Upcoming with green "Notification sent" badge + channels
13. Ongoing Audits table excludes NOT_STARTED audits
14. Success banner: "N audit notifications sent."

### Audit Notification Modal (bulk + per-row)
15. Two-column tab header (Email | PDF letter)
16. Default tab = Email
17. Email subject editable, default `Premium audit notification — Policy {{POLICY_NUMBER}}`
18. From/To rows showing `{{AUDITOR_NAME}}` <audits@bmico.com> and `{{INSURED_NAME}}`
19. Email body editable inline (serif typography, hover/focus tints)
20. PDF attachment chip when both channels on
21. Click PDF tab → BM letterhead (navy, "At work with you®", PO Box 150005)
22. PDF body editable sections (intro / records / deadline / sign-off)
23. Records list with add/delete (trash icon on hover)
24. Channel-off `(off)` tab badge + warning banner inside preview
25. Email-only mode appends records list inline in email
26. Channel checkboxes (Email + Letter PDF) below preview
27. Recipients table (bulk): checkboxes, select-all/clear
28. Send animation (bulk): Personalizing → per-recipient progress bar → Logging
29. Send animation (per-row): 3-stage "Sending via email... / Attaching letter PDF... / Logging..."
30. Done state: green checkmark, "N audit notification letters sent" message
31. "Back to queue" CTA on done state

### Workbench — Acme (audit-1) `/audit/audit-1/workbench`
32. Initial state: no AI umbrella in AI Review (extractor not loaded)
33. Initial state: Subs tab shows empty notice pointing to Documents
34. Initial state: Workbench header banner "Disbursement report not yet uploaded → Go to Documents"
35. Documents tab (Required): Disbursement slot with coral left-bar + [Upload]
36. Click Upload → auto-switches to Subs tab + 8s 4-stage animation
37. After animation: Subs tab shows 3 buckets (5 AI Confirmed / 13 Needs Review / 20 Likely Not)
38. Documents tab: Disbursement slot flips to PARSED with metadata
39. AI Review tab: umbrella row appears "12 need review · +$10,095 identified → Open Subcontractors tab"
40. Umbrella click navigation
41. Header banner: "AI identified +$21,695 in additional premium · 17 findings · 1 confirmed"
42. Proposed Audit Result card (left sidebar): Written $72,500 / Identified +$21,695 / Confirmed (1) / Pending (16) / Final
43. Policy Snapshot card: NC/SC/VA, codes 5403/5474/5183/5606/8810
44. Prior Audit card: Jan 15 2025, +$5,200, Yes (1)
45. Claims Summary: 4 claims, 3 lost-time
46. AI Review table with findings list
47. Suggestion side panel: reasoning, evidence, sources, manual refs
48. Accept flow (enter impact → confirmed count increments)
49. Edit title in panel
50. Dismiss flow (row dimmed)
51. Manual status selector
52. Assign reviewer (initials in column)
53. Sub source panel drill-down (sourcePayments, AI reasoning bullets)
54. Sub move-to dropdown (audit trail records moves)
55. Call Summary tab: key highlights + transcript + 3 insights cards
56. Documents tab (Pass R): Required section (Disbursement + 3 PARSED + 1 MISSING COI) + Supplementary section (Field notes empty-optional) + `[ + Add document ]`
57. Click Upload on missing COI → flips to parsing → PARSED after 2s
58. Drag any file onto Documents tab → coral overlay → drops route to appropriate slot
59. Payroll tab: Gusto Integration card, $1.45M total
60. State Exposures tab: multi-row table NC/SC/VA per class code
61. Claims tab: 4 claim cards with FROI/SROI badges, severity colors

### Workbench — BrightBuild (audit-2, NOT_STARTED)
62. Audit Notification banner with "Review and send →" CTA
63. AI Review tab empty / no umbrella
64. Proposed Audit Result card hidden (NOT_STARTED)
65. Modal opens in personalized mode (BrightBuild + WC-654321)
66. After send: banner flips to green "Notification sent · via Email + Certified letter PDF"
67. Audit stays NOT_STARTED — verify Upcoming Audits in Queue (still there), NOT in Ongoing

### Workbench — Summit (audit-4, FIELD)
68. Documents tab → Required section has Field notes slot empty-required (coral)
69. No separate "Field Notes" tab — Call Summary tab is universal (Pass P consolidation)
70. Click Upload on Field notes → 8s 4-stage ingestion in place
71. After upload: AI Review surfaces ai-summit-1 (PAYROLL_DISCREPANCY) + ai-summit-2 (MISSING_EXPOSURE JR Sheet Metal)
72. NC geography, class codes 5551/8810

### Workbench — Mountain View OCIP (audit-11)
73. OCIP badge in header (tooltip: "Wilmington Town Center Phase 3")
74. AI Review: 4 findings (ai-mv-1 reduction $0 + ai-mv-2 +$4,180 clerical + ai-mv-3 -$6,750 hauling + ai-mv-4 +$2,950 tier-2)
75. Proposed card shows Identified even with $0 net wedge ($380 mixed)
76. Prior Audit: Nov 8 2024, -$1,800 reduction (green), 0 class changes
77. Documents tab: 4 PARSED fixture docs (Payroll, Subs ledger, COI bundle, OCIP enrollment registry)
78. AI Executive Report on AuditOverview renders properly (no infinite spinner)

### Export Findings (CSV)
79. Top-right button on Workbench (hidden for NOT_STARTED + no findings)
80. Modal: 4-tile summary (Written / Identified / Confirmed / Final)
81. What's in the CSV counts (AI Review accept/pending, Subs by bucket, auditor overrides)
82. 6-row sample preview
83. Filename: `[insured-slug]_[policy]_[audit-id]_findings_YYYY-MM-DD.csv`
84. Persistent "Download CSV" button + "✓ Downloaded just now" indicator

### Analytics `/analytics`
85. 2 top stat tiles ($1.6M YoY · 3,012 audits)
86. Uplift by industry / broker / top segments charts

### Cross-cutting
87. lumif.ai branding, coral #E94D35, navy BM letterhead, all non-demo policies in NC/SC/VA/GA/TN (no CA/NV/OR)

---

## Known issues / deferred items

| Severity | Item | Notes |
|---|---|---|
| Low | `FieldNotesUploader.tsx` + `DisbursementUploadAffordance.tsx` are unused | Replaced by `DocumentSlot`; files left in repo for safety. Safe to delete in a cleanup pass |
| Low | Reset button removed from sub extractor | Re-demo requires page reload (user direction in Pass O) |
| Low | Field notes upload for non-Summit audits | Works mechanically but surfaces no new findings (no fixtures). Acceptable for demo. |
| Low | Analytics has limited content beyond top tiles | Charts exist but aren't a featured demo surface |
| Low | Welcome/onboarding modal content not reviewed against latest copy | Not in any recent pass |
| Low | `audit.premiumIncreaseIdentified` static fixture still exists | All consuming surfaces now use `computeIdentifiedForAudit` instead, so the fixture is functionally dead — could be removed |
| Tech debt | Two pre-existing TypeScript errors: `LoadingScreen.tsx` unused React import + `emailService.ts` ImportMeta.env | Not introduced by recent work, present before all passes |
| UX | `mockData.ts` has CA/NV/OR strings in `importPoliciesFromFile` mock function | Not surfaced in the demo UI but lingering |

---

## File map

### New components (created during K → R)
| File | Purpose |
|---|---|
| `src/components/AuditLetterEditor.tsx` | Shared two-tab letter editor (Email + PDF) |
| `src/components/AuditNotificationBanner.tsx` | Per-audit banner on Workbench |
| `src/components/AuditNotificationModal.tsx` | Per-row personalized send modal |
| `src/components/BulkKickoffModal.tsx` | Bulk + per-row send container (history shows "bulk" but used for both) |
| `src/components/DocumentSlot.tsx` | Pass R primitive: unified document row with state variants |
| `src/components/ExportFindingsModal.tsx` | CSV export modal (Pass K.6 + Q polish) |
| `src/components/FieldNotesUploader.tsx` | **Unused** — replaced by `DocumentSlot` in Pass R, file remains |
| `src/components/OcipBadge.tsx` | Pass F blue pill for OCIP-flagged audits |
| `src/components/ProposedAuditResultCard.tsx` | Left sidebar wedge card |
| `src/utils/csvExport.ts` | `buildAuditPacketCsv` + `triggerCsvDownload` |

### Modified pages
| File | Recent changes |
|---|---|
| `src/pages/Dashboard.tsx` | Kickoff callout |
| `src/pages/AuditQueue.tsx` | Bulk + per-row send, status semantics, Ongoing filter |
| `src/pages/AuditOverview.tsx` | Live wedge sync, upload CTA banner for empty extractor |
| `src/pages/Workbench.tsx` | Most heavily modified — extractor state, field notes, Documents tab redesign, banners |
| `src/pages/Analytics.tsx` | Dropped 3rd tile |

### Modified services
| File | Recent changes |
|---|---|
| `src/services/mockDataService.ts` | KickoffPipelineEntry, getKickoffPipeline, sendKickoffForEntries, getDisbursementExtractorState/setDisbursementExtractorState, isFieldNotesUploaded/setFieldNotesUploaded, computeIdentifiedForAudit |

### Modified data
| File | Recent changes |
|---|---|
| `src/types.ts` | `AISuggestion.suggestedImpact`, `Audit.priorAudit`, `Audit.isOcipProject` + `ocipProjectName`, `Document.receivedAt`/`sizeBytes`/`uploadedBy` |
| `src/mockData.ts` | Acme NC/SC/VA rewrite, 3 new ai-mv findings, audit-11 step-4 status, 4 Mountain View fixture docs, metadata on audit-1 + audit-11 docs |

---

## Quick demo flow (5-minute happy path)

1. **`/`** Dashboard — note kickoff callout, KPI tiles
2. Click callout → `/audit-queue` — see Upcoming (BrightBuild + others) and Ongoing
3. Click "Send audit notifications [4]" → modal opens with Email tab default → switch to PDF tab to show BM letterhead → click Send → animation → done
4. Return to queue → sent rows stay in Upcoming with green checkmark
5. Click audit-1 Acme → `/audit/audit-1` AuditOverview → see KPI strip and AI Executive Report (currently showing AI-only $11,600 because extractor not loaded)
6. Click "Open Workbench" → Workbench loads → see "Disbursement not yet uploaded" banner
7. Documents tab → click Upload on Disbursement slot → auto-navigates to Subs tab → 8s animation → 3 buckets appear
8. Back to AI Review tab → umbrella appears: "12 need review · +$10,095 identified"
9. Back to AuditOverview → KPI now $21,695 (synced via wedge helper)
10. Workbench → click Export findings → CSV preview modal → Download
11. Go to `/audit/audit-11` Mountain View → see 4 OCIP findings, OCIP badge, AI Executive Report renders fine

---

## Memory references

Memories saved during this work:
- `~/.claude/projects/-Users-sharan/memory/project_bm_demo_pass_d.md` — Pass D = audit notification (Liz ask), not penalty letter
- `~/.claude/projects/-Users-sharan/memory/project_audit_notification_status_semantics.md` — Letter sent ≠ audit in-progress
- `~/.claude/projects/-Users-sharan/memory/dogfood-deep.md` — Skill memory for QA tester

---

## Ready for next improvements

Suggested entry points for the next phase:
1. **Verify all 87 features visually** — none of the recent passes have been browser-tested by user yet (Playwright held by user's Chrome)
2. **Cleanup pass:** delete `FieldNotesUploader.tsx` + `DisbursementUploadAffordance.tsx`, remove unused `audit.premiumIncreaseIdentified` from fixtures, fix pre-existing TS errors
3. **Demo script update:** `DEMO-SCRIPT.md` was rewritten for Pass D but later passes (K through R) haven't been reflected in the script narration
4. **Analytics expansion** — currently the weakest tab; consider deferring or building out
5. **Mobile/tablet pass** — nothing tested at smaller breakpoints
