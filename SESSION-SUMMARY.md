# Builders Mutual Demo — Session Summary

> Saved: 2026-05-26 (revised — supersedes 2026-05-25 version)
> Purpose: handoff state for the click-through demo build
> Working dir: `/Users/sharan/claude-outputs/companies/lumifai/premium-audit-demo-builders-mutual`
> Live: `http://localhost:5173` (dev server)

## Hard constraints

- **Do NOT push to GitHub.** Do NOT modify the original hosted repo. This is a separate BM-specific build.
- This is a click-through demo, not a backend-wired product. All state is client-side mock.

## Target outcome

5:10 click-through for Builders Mutual management. 7 scenes. Acme Construction as the hero ($72,500 written → ~$80-90K final, 20-30% audit uplift). Numbers calibrated to a realistic NC construction WC account.

---

## Features matrix (current state)

**Status legend:** ✅ Shipped · 🟡 Approved, in queue · ⏳ Brainstorming · 📋 Not started · ❌ Cut/Reverted

### Workbench — cross-tab layout

| Feature | Status | Pass |
|---|---|---|
| Workbench header with AI wedge banner | ✅ | I.4 |
| OCIP badge next to title (only for OCIP audits) | ✅ | F.2 |
| Export findings button (top-right; hidden on NOT_STARTED + empty audits) | ✅ | F.3 |
| Left sidebar: Proposed Audit Result card (Identified/Confirmed/Pending) | ✅ | H + I.3 |
| Proposed card hidden for NOT_STARTED audits | ✅ | D.4 |
| Tab strip controlled (Workbench owns activeTab) | ✅ | I.2 |
| Audit notification banner shown for NOT_STARTED audits | ✅ | D.1 |
| Suggestions filtered to [] until field notes uploaded (FIELD) or kickoff sent (NOT_STARTED) | ✅ | D.4 + E.4 |

### Dashboard (Scene 1)

| Feature | Status | Pass |
|---|---|---|
| Original dashboard layout (Guidewire as active PAS) | ✅ | reverted from B |
| Nexus PAS attempt | ❌ | Pass B (Nexus is a competitor, not BM's PAS) |
| Active-audits queue widget on dashboard | ❌ | Pass B (reverted) |

### AI Review tab (Scene 2)

| Feature | Status | Pass |
|---|---|---|
| Linear-style list + 520px side panel | ✅ | A |
| AI surfaces evidence + reasoning, auditor enters $ | ✅ | A |
| Confidence chip (dot + bar + label) | ✅ | A |
| Status taxonomy + peer-review assignment | ✅ | A |
| Inline audit trail with reviewer attribution | ✅ | A |
| Title editable; description read-only | ✅ | A polish |
| All 5 Acme AI Review rows show suggestedImpact in table | ✅ | I.1 |
| Umbrella sub row linking to Subcontractors tab | ✅ | I.2 |

### Subcontractors tab (Scene 5 — PEAK)

| Feature | Status | Pass |
|---|---|---|
| Empty state: dual upload (file CTA + portal link) | ✅ | C.1 |
| SendPortalLinkModal demo | ✅ | C.1 |
| 8-second 4-stage IngestionStageLoader | ✅ | C.1 |
| VerdictBar with Tufte-style headline counts | ✅ | C.2 |
| 3 bucket sections with color-coded borders + amber trust anchor | ✅ | C.2 |
| Conditional ConfidenceChip on borderline rows | ✅ | C.2 |
| Likely Not collapsed by default + category preview | ✅ | C.2 |
| 480px DisbursementSourcePanel with source payments + 4-bullet reasoning | ✅ | C.3 |
| Confirm as Sub / Mark as Not a Sub actions | ✅ | C.3 |
| Row movement animations + inline AiAttributionStamp + AI-original subscript | ✅ | C.4 |
| RowActions "Move to..." dropdown across all buckets | ✅ | C.5 |
| Coastal Site Services manual-override demo | ✅ | C.5 |
| PremiumImpactBar top metric (confirmed + pending) | ✅ | H |
| Empty notice for non-Acme audits | ✅ | E.5 |

### Field Notes tab (Scene 3 — Pass E)

| Feature | Status | Pass |
|---|---|---|
| Conditional tab label "Field Notes" (FIELD audits) vs "Call Summary" (VIRTUAL) | ✅ | E.4 |
| FieldNotesUploader empty state with sample filename hint | ✅ | E.3 |
| 4-stage ingestion loader (parsing → crew obs → payroll cross-ref → findings) | ✅ | E.3 |
| Parsed summary card (3 stats + "2 AI findings surfaced" callout) | ✅ | E.3 |
| Suggestions filter: empty until field notes uploaded | ✅ | E.4 |
| 2 Summit AI suggestions in mockData (crew size + JR Sheet Metal) | ✅ | E.1 |
| Summit Roofing NC geography + IN_PROGRESS + 4-step timeline | ✅ | E.2 |

### Scene 6 — Audit notification (Pass D)

> Rescope 2026-05-26: was "penalty letter / twice-send counter", now **audit notification (kickoff letter)** per Liz's actual ask.

| Feature | Status | Pass |
|---|---|---|
| AuditNotificationBanner on NOT_STARTED audits (idle + sent states) | ✅ | D.1 |
| AuditNotificationModal with BM letterhead preview | ✅ | D.2 |
| Inline edit on records list (add / remove / save) | ✅ | D.3 |
| Channel toggle (Email + Letter PDF, both default) | ✅ | D.2 |
| AI provenance footnote (records list inferred from policy class + audit type) | ✅ | D.2 |
| 3-stage send animation → sent-state banner | ✅ | D.4 |
| BrightBuild Renovations (policy-2) NC geography | ✅ | D.5 |
| Penalty letter / twice-send counter | ❌ | rescoped out (future, not asked) |

### Scene 7 — Close montage (Pass F)

| Feature | Status | Pass |
|---|---|---|
| Mountain View Contractors audit-11 + OCIP project metadata | ✅ | F.1 |
| OcipBadge component next to Workbench title | ✅ | F.2 |
| ai-mv-1 WRAP_UP_EXCLUSION finding (96% confidence, reduction-direction) | ✅ | F.1 |
| ExportFindingsModal with print-styled audit packet | ✅ | F.3 |
| Acme PDF export via window.print() | ✅ | F.3 |
| Analytics 3 stat tiles ($1.6M YoY · 3,012 audits · 60 auditors) | ✅ | F.4 |
| 4-segment industry chart (already existed) | ✅ | pre-existing |

### Scene 4 — Bridge (Pass G)

| Feature | Status | Pass |
|---|---|---|
| Subcontractors tab empty CTA → upload flow | ✅ | C.1 (Pass G effectively done) |

### Numbers calibration (Pass J)

| Feature | Status | Pass |
|---|---|---|
| Acme NC/SC/VA geography (was CA/NV/OR) | ✅ | J.1 |
| Acme class codes 5403, 5474, 5183, 5606, 8810 (5606 no longer primary) | ✅ | J.1 |
| Acme payroll $1.45M (was $720K — backs into $72,500 at blended ~$5/$100) | ✅ | J.1 |
| AI Review identified $11,600 (was $38,150 — calibrated to ~16% of written) | ✅ | J.2 |
| Sub pending $10,095 (was $43,006 — calibrated to ~14% of written) | ✅ | J.3 |
| Total identified ~$21,695 = ~30% audit uplift (was 112%) | ✅ | J.3 |
| BM COI rule verbatim quote in ai-2 reasoning | ✅ | J.2 |
| Summit NC, BrightBuild NC, Mountain View NC | ✅ | E.2 + D.5 + F.1 |

### Cut from demo

| Feature | Decision | Notes |
|---|---|---|
| Penalty letter / twice-send counter | Cut/rescoped | Liz's ask was kickoff letter, not penalty follow-up |
| Full PDF jsPDF export feature | Cut to HTML print preview | window.print() suffices |
| Pre-approach letter as named scene | Cut to audit timeline step | Already in step data |
| Postal certified-mail tracking | Cut | "Letter PDF attached to email" reframing |

---

## Build history (chronological)

### ✅ Pass A — Scene 2 foundational AI suggestion pattern
Linear-style list + 520px side panel. AI surfaces evidence + auditor enters $. 4 polish rounds.

### ❌ Pass B — Dashboard wedge (REVERTED)
Initially built Nexus-as-PAS. User caught the factual error (Nexus is a competitor, not BM's PAS). Fully reverted; Guidewire restored as BM's PAS.

### ✅ Pass C — Scene 5 PEAK disbursement extractor
5-advisor brainstorm (Norman / Tufte / Schoger / Frost / Skeptical Buyer). 6 sub-passes: DisbursementExtractor, IngestionStageLoader, VerdictBar, SubExtractionBuckets, BucketSection/Row, RowActions, DisbursementSourcePanel.

### ✅ Pass H — Premium calculation layer
NCCI rate placeholders + ProposedAuditResultCard with line items. Lifted subMoves to Workbench. Card moved to left sidebar top.

### ✅ Pass I — UX gap closures
- I.1: suggestedImpact populated on ai-3/ai-4/ai-5
- I.2: Umbrella sub row in AI Review (controlled IconTabs introduced)
- I.3: ProposedAuditResultCard rewritten to Identified/Confirmed/Pending split
- I.4: Workbench header banner with AI wedge headline

### ✅ Pass J — Numbers + geography rewrite
Researcher-driven (web researcher confirmed BM doesn't write CA/NV/OR; 5606 is companion-only). Full Acme rewrite to NC/SC/VA + 5403/5474/5183/5606/8810 + $1.45M payroll + $1.85M sub disbursements + total uplift $21,695 (30%). BM COI rule verbatim quoted.

### ✅ Pass E — Scene 3 Field notes path (Summit Roofing)
2 AI suggestions (crew size, JR Sheet Metal). FieldNotesUploader empty/loading/loaded states. Workbench Call Summary tab conditional render. Summit NC, IN_PROGRESS, 4-step timeline. Subcontractors tab graceful empty notice for non-Acme.

### ✅ Pass D — Scene 6 Audit notification (rescoped from penalty letter)
AuditNotificationBanner + AuditNotificationModal with letterhead preview, inline-editable records list, channel toggle (Email + Letter PDF default both), AI provenance footnote, 3-stage send animation. BrightBuild Renovations NC. Pre-send Workbench hides AI banner + Proposed card.

### ✅ Pass F — Scene 7 Close montage
audit-11 Mountain View Contractors with isOcipProject + OcipBadge component. ai-mv-1 WRAP_UP_EXCLUSION reduction-direction finding. ExportFindingsModal print-styled audit packet. Analytics 3 stat tiles ($1.6M YoY).

### 📋 Docs sweep (Pass D rescope)
DEMO-SCRIPT.md Scene 6, DESIGN-BRIEF.md Pass D, DEMO-STRATEGY.md improvements #3+#4, BUILDERS_MUTUAL_PLAN.md improvement #4: all updated to reflect kickoff-letter scope. Penalty-letter framing carries a "REVISED 2026-05-26" note.

---

## End-to-end flow that works today

1. **Dashboard** → click Acme Construction (audit-1)
2. **Acme Workbench** opens. Header banner: *"AI identified +$21,695 in additional premium · 17 findings · 0 confirmed"*. Left sidebar shows Proposed card with $0 confirmed.
3. **AI Review tab** (default): 5 rows visible. Umbrella sub row at top: *"Subcontractor extraction · 12 need review · +$10,095 identified"*.
4. Click Steel erector row → side panel opens with reasoning + AI estimate $4,800 → click Accept. Banner + Proposed card update.
5. Click umbrella sub row → tab switches to **Subcontractors**.
6. Click "Choose file" on upload affordance → 8-sec loader → reveal: VerdictBar 6/12/20, PremiumImpactBar `$0 confirmed · +$10,095 pending`.
7. Click Review on BlueRidge → 480px source panel → Confirm → row moves with attribution. Left sidebar adds BlueRidge line.
8. Expand Likely Not → hover Coastal → Move to → AI Confirmed → row moves with "Moved by JD" attribution.
9. **Export findings** button top-right → modal with print-styled audit packet → Download/Print.
10. (Branch) **BrightBuild Renovations** (audit-2) for Scene 6 → AuditNotificationBanner → modal → edit records → Send → sent state.
11. (Branch) **Summit Roofing** (audit-4) for Scene 3 → Field Notes tab → Choose file → loader → 2 AI findings surface in AI Review tab.
12. (Branch) **Mountain View Contractors** (audit-11) for Scene 7 → OCIP badge in header → 1 AI WRAP_UP_EXCLUSION finding.
13. **Analytics page** for closing montage → 3 stat tiles + 4-segment industry chart.

---

## Pending / deferred

- **Pass I.5 polish + screenshots** — End-to-end walkthrough screenshots for video reference. Browser is currently in user's session; deferred.
- **Brand polish** — BM letterhead currently uses typographic style (no logo image). Could add a small "BM" mark if brand assets become available.

---

## Key files index

### Components (new in build phase)

| File | Pass | Purpose |
|---|---|---|
| `src/components/AIReviewTable.tsx` | A | Linear-style suggestion list |
| `src/components/AISuggestionPanel.tsx` | A | 520px slide-in for AI review |
| `src/components/ConfidenceChip.tsx`, `AiAttributionStamp.tsx`, `EditableText.tsx`, etc. | A | Trust-pattern atoms |
| `src/components/DisbursementExtractor.tsx` + `BucketSection`/`BucketRow`/`RowActions` | C | Subcontractors tab |
| `src/components/DisbursementSourcePanel.tsx` | C | 480px source drill-down |
| `src/components/IngestionStageLoader.tsx` | C | 8-sec staged loader (reused by Pass E) |
| `src/components/VerdictBar.tsx`, `PremiumImpactBar.tsx` | C + H | Sub bucket headlines |
| `src/components/ProposedAuditResultCard.tsx` | H + I.3 | Left sidebar Identified/Confirmed/Pending |
| `src/components/SendPortalLinkModal.tsx` | C | 5-sec portal-link modal demo |
| `src/components/FieldNotesUploader.tsx` | E | Field notes ingestion path |
| `src/components/AuditNotificationBanner.tsx` | D | NOT_STARTED Workbench banner |
| `src/components/AuditNotificationModal.tsx` | D | Letterhead + records edit + send |
| `src/components/OcipBadge.tsx` | F | OCIP project pill |
| `src/components/ExportFindingsModal.tsx` | F | Print-styled audit packet |

### Pages

| File | Notable changes |
|---|---|
| `src/pages/Workbench.tsx` | Owns activeTab + acceptedMap + subMoves + fieldNotesUploaded + notificationSent + exportModalOpen. Mounts all Pass D/E/F components conditionally on audit type/status. |
| `src/pages/Dashboard.tsx` | Reverted to original Guidewire layout |
| `src/pages/Analytics.tsx` | 3-stat-tile row added (F.4) |

### Data

| File | Pass | Notes |
|---|---|---|
| `src/mockData.ts` | A + C + D + E + F + J | All policies/audits/suggestions. Acme (audit-1), BrightBuild (audit-2), Summit (audit-4), Mountain View (audit-11) are the demo subjects. Geography all NC-centric. |
| `demo-fixtures/acme-disbursement.json` | C + J | 38 line items, $1.95M total. 12 Needs Review rows tuned to $10,095 sub pending. |
| `demo-fixtures/summit-roofing-field-notes.md` | E | Markdown field notes fixture |
| `demo-fixtures/mountain-view-ocip-finding.md` | F | OCIP finding spec |
| `demo-fixtures/penalty-letter-template.md` | unused | Retained for reference only (Pass D rescoped) |
| `src/data/ncciRates.ts` | H | 19 NCCI codes + fallback + rate helpers |
| `src/data/acmeDisbursement.ts` | C | Typed JSON import |

### Docs (current)

| File | Last revised | Notes |
|---|---|---|
| `DEMO-STRATEGY.md` | 2026-05-26 | Improvements #3 + #4 + Industry terminology updated |
| `DEMO-SCRIPT.md` | 2026-05-26 | Scene 6 rewritten end-to-end |
| `DESIGN-BRIEF.md` | 2026-05-26 | Pass D section rewritten |
| `BUILDERS_MUTUAL_PLAN.md` | 2026-05-26 | Improvement #4 rewritten with scope-revision note |
| `SESSION-SUMMARY.md` | 2026-05-26 | This file |

---

## Repo state

- Pass A + C + D + E + F + H + I + J changes all local (not committed)
- TypeScript clean except 2 pre-existing errors (LoadingScreen React import, emailService ImportMeta.env)
- Vite dev server runs at localhost:5173
- No git remote — never push

---

## When resuming

1. All 7 scenes are now built end-to-end. Demo is runnable as a click-through.
2. Optional polish: I.5 screenshots when browser is free.
3. If new asks land (e.g., the penalty/twice-send variant Liz might raise on demo day), the kickoff scope is preserved and a separate pass can add the penalty workflow on top.
