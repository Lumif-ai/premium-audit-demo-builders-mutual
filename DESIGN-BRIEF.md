# Design Brief: Builders Mutual Demo Build

> Generated: 2026-05-24
> Build pass: Phase 5 (demo skill v1.1)
> Pre-requisite docs: DEMO-STRATEGY.md (Gate 1 approved), DEMO-SCRIPT.md v1.1 (Gate 2 approved)

This brief specifies what code to change for the 7 scenes. Build order is **depth-first**: Scene 2 first because it establishes the foundational AI suggestion pattern, then Scene 1, then 3/5/6/7/4.

---

## Existing codebase summary

- React 18 + TypeScript + Vite 5 + Tailwind 3 + React Router 6
- Brand tokens already in `tailwind.config.js`: primary `#E94F37` (Lumif coral), accent teal, nav `#0E1726`, body bg `#F9FAFB`, Inter font
- Existing `SuggestionCard` is well-structured but lacks confidence + reasoning + empty-impact + attribution
- Existing `Workbench` has 6 tabs (Call Summary, Documents, Payroll, Subcontractors, State Exposures, Claims) with hardcoded sub list
- Existing `Dashboard` has "Connected Systems" with CorePAS (rendered as Guidewire logo via `/logos/guidewire.png`), ADP, Gusto, Teams, Gmail, SharePoint, Outlook — kept as-is for the BM demo since Guidewire is BM's actual PAS
- Dev server running at http://localhost:5173

---

## Build order (depth-first per skill v1.1 Step 5.3)

| Pass | Scene | Why this order |
|------|-------|----------------|
| **A** | Scene 2 (Trust pattern) | **Foundational.** Establishes AI suggestion card pattern (confidence chip, reasoning popover, empty impact input, attribution stamp) reused by Scenes 3, 5, 7. |
| B | Scene 1 (Wedge / Dashboard) | **No build required.** Original dashboard already shows Guidewire (BM's actual PAS) prominently — the wedge lands silently. Earlier attempt to highlight "Nexus" was incorrect (Nexus is a competitor, not BM's PAS) and has been reverted. |
| C | Scene 5 (PEAK: disbursement) | The hardest scene. Reuses Scene 2's confidence + reasoning patterns. New components (DisbursementExtractor, buckets, source panel). |
| D | Scene 6 (Audit notification — kickoff letter) | New AuditNotificationBanner + AuditNotificationModal components on Workbench. |
| E | Scene 3 (Field notes path) | Field notes upload + reuse Scene 2 pattern for AI findings from notes. |
| F | Scene 7 (Close montage) | OCIP badge, PDF export button, Analytics view tweaks. |
| G | Scene 4 (Bridge) | Trivial: a CTA on the empty subs tab that points to upload. Done together with Pass C. |

Stop after Pass A. Show user. Iterate before continuing.

---

## Type extensions (one file, applies before any pass)

`src/types.ts` extensions:

```ts
// Extend AISuggestionCategory with two new categories
export type AISuggestionCategory =
  | "MISCLASSIFICATION"
  | "MISSING_EXPOSURE"
  | "ENDORSEMENT"
  | "STATE_ALLOCATION"
  | "CLAIMS_MISMATCH"
  | "WRAP_UP_EXCLUSION"   // NEW: for OCIP findings (Scene 7)
  | "PAYROLL_DISCREPANCY"; // NEW: for crew-size discrepancies (Scene 3)

// Extend AISuggestion with confidence + reasoning + review attribution
export interface AISuggestion {
  // ... existing fields stay
  // NEW optional fields:
  confidence?: number;             // 0-100
  confidenceLabel?: "High" | "Medium" | "Low";
  reasoning?: string;              // Long-form, shown in popover
  reviewedBy?: string;             // Set when accepted
  reviewedAt?: string;             // ISO timestamp, set when accepted
  enteredImpact?: number;          // Auditor-entered dollar (replaces impactDelta semantics for new suggestions)
}

// Extend DocumentType
export type DocumentType =
  | "PAYROLL" | "TAX" | "SUBS" | "COI" | "MEETING_RECORDING"
  | "DISBURSEMENT_REPORT" | "FIELD_NOTES"; // NEW

// Extend Audit
export interface Audit {
  // ... existing
  isOcipProject?: boolean;       // NEW: Mountain View Contractors
  ocipProjectName?: string;      // NEW: e.g. "Wilmington Town Center Phase 3"
}
```

Reasoning for additive (not breaking): existing audits without these fields continue to work; new ones opt in.

---

## Pass A — Scene 2 build (foundational pattern)

### New components

| Component | Path | Purpose |
|-----------|------|---------|
| `ConfidenceChip.tsx` | `src/components/ConfidenceChip.tsx` | Small pill showing "92% · High" with color coding (green High, amber Medium, gray Low). Used in every AI suggestion. |
| `AiReasoningPopover.tsx` | `src/components/AiReasoningPopover.tsx` | "Why this suggestion?" trigger + popover content. Tailwind-styled, click-to-open, click-outside-to-close. Renders reasoning text + manual citation. |
| `AiAttributionStamp.tsx` | `src/components/AiAttributionStamp.tsx` | Green badge "Reviewed and accepted by Jane Doe · 2:14 PM" rendered after acceptance. |

### Modified components

`src/components/SuggestionCard.tsx` — significant rework:

- Add `<ConfidenceChip>` next to category badge when `suggestion.confidence` is set
- Add `<AiReasoningPopover>` link below description when `suggestion.reasoning` is set
- Replace static `impactEstimate` display with:
  - If `suggestion.enteredImpact` is undefined AND `suggestion.confidence` is set (i.e., this is a "new pattern" suggestion): render an empty `<input type="number">` with placeholder `"$ Enter premium impact"` and a small "Premium impact" label
  - Accept button is disabled until the input has a numeric value
  - Disabled button uses Tailwind `disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed`
- After Accept clicked:
  - The card displays `<AiAttributionStamp>` replacing the buttons
  - The entered impact is locked into the Proposed Audit Result calculation

### Mock data changes

`src/mockData.ts`:
- Update Acme Construction (audit-1) AI suggestions to use the new fields per `demo-fixtures/ai-suggestions-additions.ts` (the `acmeScene2Suggestion` object). Specifically: title, description, confidence: 92, confidenceLabel: "High", reasoning: <full text>, manualRefs: [{ manualType: "SCOPES", jurisdiction: "NCCI", section: "5040", description: "..." }]
- Keep existing audit-1 suggestions OR replace with the steel-erector one as the prominent first suggestion. **Decision:** Replace the first audit-1 suggestion (currently a generic carpentry one) with the new steel-erector suggestion. Keep the other audit-1 suggestions as-is for visual queue depth.

### Layout (Workbench AI Co-Pilot panel)

The right "AI Co-Pilot" panel already has the right structure. New SuggestionCard renders at L5-L6:

```
┌─ AI Co-Pilot ──────────────────────────┐
│ ● AI Co-Pilot                           │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ ⚠ Possible misclassification    │   │
│ │     [92% · High] [MISCLASS]      │   │
│ │                                  │   │
│ │ Steel erector coded as 5403…    │   │
│ │ → Why this suggestion?           │   │
│ │                                  │   │
│ │ [NCCI Scopes 5040]               │   │
│ │                                  │   │
│ │ Premium impact                   │   │
│ │ [$ Enter premium impact______]   │   │
│ │                                  │   │
│ │     [ Accept ] [ Dismiss ]       │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ... other suggestions                   │
└─────────────────────────────────────────┘
```

After accept:

```
┌──────────────────────────────────┐
│ ⚠ Possible misclassification    │
│     [92% · High] [MISCLASS]      │
│                                  │
│ Steel erector coded as 5403…    │
│                                  │
│ Premium impact: $11,800          │
│                                  │
│ ✓ Reviewed and accepted by      │
│   Jane Doe · 2:14 PM             │
└──────────────────────────────────┘
```

### Visual hierarchy (Scene 2 screen)

1. **Primary:** The first AI suggestion card with empty impact input — this is the wow moment focal point
2. **Secondary:** Left-panel policy snapshot, center-panel Call Summary tab content
3. **Tertiary:** Right-panel other AI suggestions below the focal one

### Interaction spec (Scene 2)

| Time | User action | UI response |
|------|-------------|-------------|
| 0:30 | Page loads | Workbench renders. AI Co-Pilot panel scrolled to top. First card has empty impact + disabled Accept. |
| 0:45 | Click "Why this suggestion?" | Popover slides in from below the link with reasoning text + manual citation. Click outside to close. |
| 0:58 | Click into impact input, type "11800" | Input shows $11,800 (auto-formatted). Accept button enables (background goes from gray-200 to primary). |
| 1:05 | Click Accept | Card body transitions over 200ms: buttons fade out, AiAttributionStamp fades in with green check icon, impact value locked to confirmed display. Proposed Audit Result card on center panel updates with +$11,800 in 300ms with subtle green flash. |
| 1:15 | Scene transition | Auto-advance handled by demo presenter or recording, no in-app trigger. |

### State design

| State | Render |
|-------|--------|
| Default (unedited, unaccepted) | Confidence chip + popover trigger + empty input + disabled Accept |
| Editing (impact typed but not accepted) | Same as default but Accept enabled |
| Reasoning popover open | Popover overlay above card, dimmed click-outside zone |
| Accepted | AiAttributionStamp visible, no buttons, impact locked |
| Dismissed | Card fades out, removed from list |

### Accessibility

- ConfidenceChip: `role="status"` with aria-label "AI confidence 92 percent, high"
- Reasoning popover: keyboard accessible (Enter to open, Esc to close), `aria-expanded` on trigger
- Impact input: `aria-label="Enter premium impact in dollars"`, `aria-describedby` pointing at the reasoning popover text
- Accept button: `aria-disabled` when no input value
- Color contrast: confidence chip text passes WCAG AA against background

### Dependency fallback planning

No new external deps required for Scene 2. Tailwind utility classes only.

---

## Pass B — Scene 1 (Dashboard wedge) — REVERTED

**Status: no build action required.** The original dashboard already satisfies the Scene 1 wedge.

### Background on the reversion

The initial Pass B (built and then reverted on 2026-05-24) was based on the assumption that Nexus is Builders Mutual's PAS. That assumption was wrong. Nexus (nexusinsurancesolutions.com) is a premium audit + loss control SaaS — i.e., a direct Lumif.ai competitor and the audit tool BM currently uses. BM's actual **PAS is Guidewire**, per Guidewire's published BM customer case study.

Building a dashboard that featured "Nexus" prominently would have been either confusing (wrong PAS name) or actively harmful (featuring a competitor's brand on our product UI in a demo TO the competitor's customer).

### What the original dashboard already does correctly

- **PAS Integration banner:** "Continuously monitoring policies from **Guidewire**" — BM's actual PAS, correctly named, no callout needed.
- **Connected Systems strip:** Guidewire (via the CorePAS → guidewire.png logo mapping), ADP, Gusto, Teams, Gmail, SharePoint, Outlook — all green dots.
- **KPIs:** Policies in audit window 8, Avg cycle time 18 days, Additional premium identified $3.2M, % audits using payroll integrations 47%.

### What is NOT being built

- Custom PAS vendor matrix with vendor highlighting
- Active Audits queue widget on the dashboard (navigation happens via the sidebar; original behavior preserved)
- Custom Builders-Mutual-tuned KPIs
- Separate payroll integrations strip
- Any "Nexus" references in product UI (Nexus is for objection-handling conversation only, never UI)

### Files reverted from earlier Pass B attempt

- `src/pages/Dashboard.tsx` — restored to commit `34706c2` (post-onboarding-modal baseline), with `["CorePAS", "ADP", "Gusto", "Teams", "Gmail", "SharePoint", "Outlook"]` array preserved
- `src/mockData.ts` `getPasSyncStatus()` — `system: "Guidewire"` (back to original)
- `src/utils/logos.ts` — removed nexus / duck creek / origami / insurity mappings; `USE_LOCAL_LOGOS = true` (back to original)

---

## Pass C — Scene 5 (PEAK disbursement extraction) — BRAINSTORM-DRIVEN

**Brainstorm:** 5-advisor panel (Norman, Tufte, Schoger, Frost, Skeptical Buyer), 2 rounds, 6 questions. All decisions captured below.

### Data flow (user-decided)

The disbursement data comes from the **insured** (the contractor being audited), not from BM's PAS/ERP/payroll. Per Liz: *"We ask them to give us an entire full disbursement report."* Demo shows TWO ingestion paths (both Lumif can build):

- **Primary (drag-file):** Auditor uploads the file the insured emailed over. Matches today's reality.
- **Secondary (portal-link):** Auditor sends a portal link to the insured for self-service upload. Brief 5-second modal demo (insured email pre-filled, single Send button, fake-send checkmark, auto-close). Shows the affordance exists without dwelling.

### Component inventory (synthesizing brainstorm decisions)

| Component | Type | New / Reuse | Notes |
|-----------|------|-------------|-------|
| `DisbursementExtractor` | Container/organism | New | Manages upload → loader → buckets flow. Loads `demo-fixtures/acme-disbursement.json`. |
| `DisbursementUploadAffordance` | Molecule | New | Primary CTA (upload) + secondary text-link (portal). Prop `enablePortalLink={true}` for BM; default off. |
| `SendPortalLinkModal` | Modal | New | 5-sec demo: pre-filled insured email + Send button + fake-send checkmark. Auto-closes. |
| `IngestionStageLoader` | Molecule | **Extend** existing `PolicyIngestionLoader` | Add `stages` and `totalDurationMs` props. 4 stages × 2 sec each. Coral pulsing dot + thin progress line, no shimmer. |
| `VerdictBar` | Molecule | New | Top headline: `6 AI Confirmed \| 12 Need Review \| 20 Likely Non-Subs`. Large numerals, one fixation. Per Tufte. |
| `SubExtractionBuckets` | Organism | New | Wraps 3 BucketSection molecules. |
| `BucketSection` | Molecule | New | Header (count + label + collapse toggle) + body. Status prop: "ai-confirmed" / "needs-review" / "likely-not-sub". |
| `BucketRow` | Atom | New (do NOT retrofit SuggestionCard) | Vendor name + total + ConfidenceChip (conditional) + RowActions. Different mental model from SuggestionCard per Frost. |
| `RowActions` | Molecule | New | Hover-revealed "Move to..." dropdown. Used in ALL 3 buckets uniformly per Norman. |
| `DisbursementSourcePanel` | Organism | New | 480px slide-in (matches Pass A panel system). SIBLING to AISuggestionPanel, NOT variant. Different content structure (source-line table, no notes thread). Shares atoms. |
| `ConfidenceChip` | Atom | **Reuse** (Pass A) | Conditional render: only when value is borderline (e.g., 75-85% on Needs Review). Not every row. |
| `AiAttributionStamp` | Atom | **Reuse + extend** (Pass A) | Add `variant="inline"` for row-level attribution. Compact form: `✓ Confirmed · JD · 2:18 PM`. |
| `SourceChip` | Atom | **Reuse** (Pass A) | For source line item references. |

### Brainstorm decisions captured (Rounds 1 + 2)

**Q3 — Trust pattern reuse:** Pass A pattern reuses at the ATOM level, not the ORGANISM level. Buckets are a different mental model (AI has decided, auditor verifies) vs Suggestions (AI surfaces evidence, auditor decides). Build new organism, share atoms.

- (D3.1) Rename buckets: **"AI Confirmed"** / **"Needs Review"** / **"Likely Not a Sub"** — "AI" prefix signals not-yet-auditor-confirmed (Norman: "Confirmed" without prefix implies finality).
- (D3.2) Add **verdict bar at top:** `6 AI Confirmed | 12 Need Review | 20 Likely Non-Subs` in large numerals (Tufte: data-as-headline).
- (D3.3) New `BucketRow` component, not SuggestionCard variant (Frost).
- (D3.4) `ConfidenceChip` only when borderline (75-85% on Needs Review, <95% on AI Confirmed). Avoids visual noise (Schoger).

**Q1 — Bucket reveal mechanics + visual hierarchy:**

- (D1.1) Reveal sequence: verdict bar fades in first (250ms), then ALL 3 bucket sections fade in together (400ms). NO per-row stagger.
- (D1.2) **Needs Review section gets 50%+ vertical real estate** + subtle amber background tint (5% opacity of border color). Visual anchor for the trust moment (Norman + Schoger).
- (D1.3) Confirmed and Likely Not get tighter, denser treatment.
- (D1.4) Likely Not bucket collapsed by default with category preview text in header (Tufte: peek without expand).

**Q7 — Dual-affordance UX:**

- (D7.1) `<DisbursementUploadAffordance>` with prop `enablePortalLink={true}`. Primary = coral upload button. Secondary = text-link below: *"Or send portal link to the insured →"*.
- (D7.2) **5-sec modal demo (option b chosen):** Click portal-link → `<SendPortalLinkModal>` slides in with pre-filled email (acme.construction@example.com) + single Send button → click Send → green checkmark → modal auto-closes. No actual send flow.

**Q2 — Source drill-down panel pattern:**

- (D2.1) New `<DisbursementSourcePanel>` 480px slide-in. SIBLING to AISuggestionPanel (Frost: different content structure ≠ variant).
- (D2.2) Panel header: vendor name + total (context preservation per Norman).
- (D2.3) Source payments table: vendor / amount / date columns, small typography, grouped by vendor.
- (D2.4) AI reasoning as **4 structured bullets** (Tufte: NOT prose). Each bullet = fact + verdict.
- (D2.5) Footer actions: Confirm as Sub (coral primary) + Mark as Not a Sub (text secondary).
- (D2.6) Close: X button + click-outside + Esc.

**Q4 — Audit trail post-confirm UX:**

- (D4.1) Inline attribution at row's right edge: `✓ Confirmed · JD · 2:18 PM` (Schoger: subtle, no celebration).
- (D4.2) AI's original classification preserved as subscript: `AI: 75% Needs Review` (Norman: both states visible).
- (D4.3) Row movement animation: slide-up out, slide-in to new bucket (200ms ease).
- (D4.4) Verdict bar count updates with subtle bounce (300ms).
- (D4.5) No tooltips — everything visible inline.

**Q5 — Ingestion loader theatricality:**

- (D5.1) **Extend** existing `PolicyIngestionLoader` (Frost: single source of truth for ingestion-loader pattern).
- (D5.2) 4 stage labels per script. Total 8 seconds (2 sec per stage).
- (D5.3) Visual: coral pulsing dot + current stage text + thin progress line. No shimmer, no fake progress bar (Tufte: chartjunk for loading).
- (D5.4) Loader = 80-100px vertical, doesn't take over bucket area (Schoger).

**Q6 — Failure modes when AI miscategorizes:**

- (D6.1) `<RowActions>` molecule with hover-revealed "Move to..." dropdown on EVERY row in EVERY bucket (Norman: uniform affordance).
- (D6.2) Collapsed Likely Not bucket header shows category preview text (Tufte: peek mechanism).
- (D6.3) Manual moves use same animation + attribution pattern as AI-confirmed moves.
- (D6.4) **Demo scene addition (user-approved):** 10-sec sub-scene at end of Scene 5 where auditor expands Likely Not, spots miscategorized "Coastal Site Services, $12,800", clicks "Move to AI Confirmed". Scene 5 total: 90s → 100s. Total demo: 5:00 → 5:10.

### Modified Workbench Subcontractors tab

Replace current hardcoded ABC Roofing / XYZ Electrical block with `<DisbursementExtractor auditId="audit-1" />`. The container renders the staged flow:

1. **Empty state:** `<DisbursementUploadAffordance enablePortalLink={true}>` with primary CTA + secondary portal link
2. **Loading state:** `<IngestionStageLoader stages={[...]} totalDurationMs={8000} />`
3. **Reveal state:** `<VerdictBar />` + `<SubExtractionBuckets />`
4. **Drill-in overlay:** `<DisbursementSourcePanel />` (slides in from right when BucketRow's Review button is clicked)

### Layout pattern

Workbench center panel becomes 2-column when DisbursementSourcePanel is open:
- Left (60%): SubExtractionBuckets (bucket sections stay visible during drill-down)
- Right (40%): DisbursementSourcePanel (slides in from right, multiple ways to close)

### Visual hierarchy (Scene 5 / PEAK)

1. **Primary:** Verdict bar (the 6/12/20 headline data — Tufte) + Needs Review bucket (the trust moment — Norman)
2. **Secondary:** AI Confirmed bucket (validation that some are easy)
3. **Tertiary:** Likely Not a Sub (collapsed by default, peek text in header)
4. **Spotlight:** When source panel opens, the active row gets left-border highlight (subtle, per Schoger)

### Fixture data updates needed

`demo-fixtures/acme-disbursement.json` (38 rows) needs each row enriched with:
- `bucket: "ai-confirmed" | "needs-review" | "likely-not-sub"`
- `confidence: number` (only used for borderline rendering)
- `ai_reasoning: string[]` (4 bullets) — only for needs-review rows
- `payment_dates: string[]` (for the 3-payment BlueRidge example)
- One Likely Not row tagged as "miscategorized" for the demo manual-override moment ("Coastal Site Services, $12,800")

### Build sub-passes for Pass C

| Pass | Scope | Stop and screenshot? |
|------|-------|----------------------|
| **C.1 Foundation** | Types extensions + fixture enrichment + DisbursementExtractor container + DisbursementUploadAffordance + SendPortalLinkModal + extended IngestionStageLoader. Empty-state + loader visible. | Yes |
| **C.2 Buckets** | VerdictBar + SubExtractionBuckets + BucketSection + BucketRow + ConfidenceChip conditional rendering + collapse/expand. Static data renders. | Yes |
| **C.3 Source panel** | DisbursementSourcePanel + 4-bullet reasoning + Confirm/Mark-not actions + close affordances. | Yes |
| **C.4 Audit trail + animations** | AiAttributionStamp inline variant + row movement + verdict bar bounce + AI-original preservation. | Yes |
| **C.5 Move-to dropdown** | RowActions molecule + manual override flow + Likely Not preview text. | Yes |
| **C.6 Polish** | Review entire flow, fix discrepancies, run hooks, take final screenshot. | Yes |

### Dependency fallback planning

No new external deps. Reuse PolicyIngestionLoader pattern via extension. New animations via Tailwind keyframes.

---

## Pass D — Scene 6 (Audit notification — kickoff letter)

> **Revised 2026-05-26.** Earlier scope was a "penalty / twice-send letter" feature. Liz's actual ask was the **audit notification** sent to the insured at audit kickoff (records request + BM letterhead + compliance language). This is what Pass D builds.

### New components

| Component | Purpose |
|-----------|---------|
| `AuditNotificationBanner.tsx` | Workbench banner rendered on NOT_STARTED audits. Idle ("AI drafted the kickoff letter") and sent ("✓ Notification sent · awaiting records") states. |
| `AuditNotificationModal.tsx` | Overlay modal: BM letterhead preview, channel toggle (Email + Letter PDF, both default), inline-editable records list, AI provenance footnote, 3-stage sending animation. |

### Modified pages

`src/pages/Workbench.tsx`:
- Mount `AuditNotificationBanner` above the AI banner when `audit.status === "NOT_STARTED"`
- Mount `AuditNotificationModal` triggered by the banner's "Review and send" CTA
- Workbench owns `notificationSent` ({ at, channels }) and `notificationModalOpen` state
- Hide AI banner + Proposed Audit Result card + AI Review umbrella row for NOT_STARTED audits (no findings until records arrive)
- Filter `suggestions` to `[]` for NOT_STARTED audits (clean canvas pre-kickoff)

### Visual hierarchy (Scene 6)

1. **Primary:** Letter preview pane on Builders Mutual letterhead (records list is the focal section)
2. **Secondary:** Channel checkboxes (Email + Letter PDF, both default checked)
3. **Tertiary:** AI provenance footnote (italic, low-key)
4. **Editing affordance:** Edit button on records list flips inline inputs + add/remove

### Dependency fallback planning

No new deps. Letter preview uses `font-[ui-serif,Georgia,serif]` for letterhead feel; sending animation reuses the pulsing-dot + stage-text pattern from `IngestionStageLoader`.

---

## Pass E — Scene 3 (Field notes path)

### Modified components

`src/pages/Workbench.tsx` Call Summary tab:
- Conditional render based on `audit.type`:
  - `VIRTUAL` → existing call transcript view
  - `FIELD` → new field notes view with FieldNotesUploader
- Insights pane on right works for both (same AI suggestion cards reused)

### New component

`FieldNotesUploader.tsx` — similar to MeetingRecordingUpload but for field notes:
- Upload affordance with .md / .pdf hint
- After upload: shows file name + parsed preview
- Triggers AI processing (reuses ingestion loader pattern)

### Mock data changes

Summit Roofing (audit-4) AI suggestions: replace with the 2 from `demo-fixtures/ai-suggestions-additions.ts` (crew size discrepancy + JR Sheet Metal undisclosed sub).

---

## Pass F — Scene 7 (Close montage)

### New / modified

| Change | Where |
|--------|-------|
| OCIP badge component | New `OcipBadge.tsx` shown on AuditOverview header for Mountain View. Small chip with tooltip. |
| OCIP suggestion | Mountain View audit gets the `mountainViewOcipFinding` from fixtures. |
| Export Findings button | New `ExportFindingsButton.tsx` on Workbench + AuditOverview. Opens print-styled HTML preview in a modal. |
| Analytics tweaks | Verify the 4-segment bar chart already exists and labels match construction sub-segments. |

### Dependency fallback

PDF preview is HTML styled, not jsPDF. The skill's "lighter, still impressive" approach. CSS print stylesheet would let user actually print to PDF if needed, but for the demo recording the modal is sufficient.

---

## Pass G — Scene 4 (Bridge)

Trivial. The empty Subcontractors tab CTA "Upload disbursement report" is part of Pass C's DisbursementExtractor empty state. Pass G is effectively a no-op once Pass C ships.

---

## Cross-cutting design decisions

### Color tokens used for new components

- **Confidence chip High:** `bg-green-100 text-green-800 border-green-200`
- **Confidence chip Medium:** `bg-amber-100 text-amber-800 border-amber-200`
- **Confidence chip Low:** `bg-gray-100 text-gray-700 border-gray-200`
- **Reasoning popover:** white bg, subtle shadow `shadow-lg`, border `border-gray-200`, max-width `max-w-md`
- **Attribution stamp:** `bg-accent-success/10 text-accent-success border-accent-success/20`
- **Bucket Confirmed (green):** `border-l-4 border-l-green-500` left border, slightly green-tinted bg
- **Bucket Needs Review (amber):** `border-l-4 border-l-amber-500` left border, slightly amber-tinted bg
- **Bucket Likely Not Sub (gray):** `border-l-4 border-l-gray-300`, collapsed by default
- **Letter preview compliance highlight:** `bg-amber-50 border-l-2 border-l-amber-400` block around the compliance paragraph

### Animation discipline

- Stagger delays: 80-100ms between items in lists
- State transitions: 200ms ease-out
- Modals: 150ms ease-out for backdrop, 250ms ease-out for content
- Reveal animations: 300-500ms for hero reveals (3-bucket reveal in Scene 5)
- All animations respect `prefers-reduced-motion`

### Design advisory mini-review

| Advisor | Take | Applied |
|---------|------|---------|
| **Schoger** (visual polish) | Use restraint with color — let the green-confirmed / amber-review / gray-passive hierarchy do the work. Avoid more than 3 simultaneous emphases on screen. | Bucket borders + confidence chips are the only color emphases in Scene 5. |
| **Norman** (usability) | Every AI claim must be reviewable. "Why this suggestion?" must be discoverable, not just a label. | Reasoning popover trigger is text-button styled, not icon-only. |
| **Frost** (component composition) | ConfidenceChip and AiReasoningPopover are atomic and should be importable without parent context dependency. | Both components take props only, no global state, no implicit Workbench coupling. |

### Accessibility (cross-cutting)

- All new components meet WCAG AA contrast
- All interactive elements ≥44x44 px touch target
- Keyboard nav: Tab through cards, Enter to open popover, Esc to close
- Screen reader: confidence chips announce "AI confidence X percent"
- `prefers-reduced-motion`: stagger delays drop to 0, fade durations drop to 100ms

---

## Pre-build hook check (manual, since hooks not installed)

- **terminology_consistency.py:** PASS — verified scripts use approved terms
- **fixture_validator.py:** PASS — 5 fixtures structurally valid (Bash verified earlier)

---

## What we are explicitly NOT building this pass

(Mirrors the strategy doc's "deliberately NOT building" section.)

- New top-level routes
- Backend wiring (all client-side mock state)
- jsPDF or react-pdf integration (HTML print preview is sufficient)
- COI expiration dashboard
- Full settings UI for pre-approach trigger window
- Postal tracking integration
- Source SVG logos for non-active PAS vendors (text wordmarks)

---

## Exit criteria for Pass A (Scene 2 build complete)

- [ ] Types extended in `src/types.ts`
- [ ] New components created: ConfidenceChip, AiReasoningPopover, AiAttributionStamp
- [ ] SuggestionCard.tsx updated to render new fields conditionally (back-compat with existing suggestions)
- [ ] mockData.ts updated with the Acme steel-erector suggestion
- [ ] Dev server compiles with zero TypeScript errors
- [ ] Manual browser walkthrough confirms Scene 2 narrative works
- [ ] Screenshot taken for critique
- [ ] 10-point rubric score ≥ 8/10
- [ ] User reviews and approves before Pass B

---

## Changelog

| Version | Date | Note |
|---------|------|------|
| 1.0 | 2026-05-24 | Initial design brief for the BM demo build. 7 scenes mapped to 7 passes, depth-first order. Type extensions specified once. Cross-cutting design tokens, animation discipline, accessibility baseline. Advisory review by Schoger/Norman/Frost (mini-pass). |
| 1.1 | 2026-05-24 | **Nexus correction.** Pass B section rewritten and marked REVERTED. Original framing assumed Nexus is BM's PAS; in reality Nexus is a Lumif competitor and BM's PAS is Guidewire (per Guidewire's published case study). Pass B is now a no-op — original dashboard already shows Guidewire correctly. All Nexus / Duck Creek / Origami / Insurity references in code reverted (Dashboard.tsx, mockData.ts, logos.ts). Codebase summary line for Dashboard updated. |
| 1.2 | 2026-05-24 | **Pass C brainstorm captured.** 5-advisor panel (Norman, Tufte, Schoger, Frost, Skeptical Buyer), 2 rounds, 6 questions (data-flow + bucket UX + reveal mechanics + source panel + audit trail + ingestion loader + failure modes). All decisions captured inline with traceability to the advisor lens. Pass C section fully rewritten with: (a) component inventory of 13 components (10 new, 3 reused atoms), (b) all 6 decision blocks captured (D1-D7), (c) build sub-passes C.1 through C.6, (d) fixture enrichment spec, (e) dual ingestion path (drag-file primary + portal-link secondary modal). Components decisions trace to specific advisor concerns. |
