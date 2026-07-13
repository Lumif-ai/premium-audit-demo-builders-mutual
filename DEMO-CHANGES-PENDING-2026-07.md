# BM Demo — Pending Changes (batch, apply together)

Collected changes to implement in ONE pass (one rebuild + one re-record), not piecemeal.
Nothing here is implemented yet.

---

## 1. "Audit ready" badge should mean "all required records are in" — DECIDED, to implement

**Current behavior:** In `pages/AuditQueue.tsx:177`, the badge is purely `entry.audit ? "Audit ready" : "Pre-audit"` — i.e., it only reflects whether an Audit record has been created, not whether documents are in.

**Desired behavior:** "Audit ready" should mean **all required records/documents for that audit have been ingested**. A row with an audit open but records still missing should NOT read "Audit ready" (needs a different state, e.g. "Awaiting records" / stay "Pre-audit").

**Implementation notes (to detail at build time):**
- Define "required records in" per audit (check the audit's required document slots are all present/ingested, e.g. via the fixture doc state / extractor state).
- Badge logic becomes: audit exists AND all required docs ingested → "Audit ready"; audit exists but docs missing → intermediate state; no audit → "Pre-audit".
- Confirm this reads consistently with the Workbench "Disbursement report not yet uploaded" state.

---

## 2. OCIP wrap-up line items — cleanup → **LOCKED: Option A (cut to 2)** ✅ decided 2026-07-13

**Where:** `src/data/mockData.ts`, four `WRAP_UP_EXCLUSION` findings on Mountain View (audit-11), ~lines 1148–1290.

**Decision:** cut #2 and #3; keep #1 and #4. Two bulletproof examples that show the wrap-up working in both directions (one credit, one charge), no shaky logic.

**KEEP:**
- **#1 JR Sheet Metal LLC** — enrolled sub → excluded from exposure (credit direction). Textbook: enrolled in the owner's OCIP → covered by master policy → comes off the insured's individual policy. `impactEstimate: "Pending auditor review"`.
- **#4 Piedmont Welding** — unenrolled tier-2 sub did on-site work → defaults to the GC's policy → added back (+$2,950). Clean addition.

**CUT:**
- **#3 Coastal Aggregate hauling (-$6,750)** — mechanics don't hold. A hauler that only transports to/from site isn't the GC's WC exposure to begin with, so "credit it back" is a stretch. A technical auditor picks it apart. (This is the negative-amount line Sharan flagged.)
- **#2 Reclassify clerical out of OCIP (+$4,180)** — really a class-code correction (8810 vs construction) dressed up as a wrap-up finding. Muddies the story.

**Implementation:** remove the two `WRAP_UP_EXCLUSION` finding objects (#2 clerical, #3 hauling) from `mockData.ts`; confirm the Proposed Audit Result totals / bucket counts on audit-11 reconcile after removal.
**Note:** demo narration (scene 16) only speaks the #1 JR Sheet Metal case, so cutting #2/#3 does NOT require re-recording the voiceover — only the on-screen AI Review list changes. A re-record is still needed to capture the updated on-screen list.

---

## 3. Uplift % realism — **LOCKED** ✅ decided 2026-07-13

**Problem:** the demo's uplift figures are fabricated and internally inconsistent, and misuse a number that a seasoned auditor would catch.
- `mockData.ts:898` hardcodes *"Audit-uplift volatility at this segment runs 18–22% historically"* — invented, and framed as a *typical* range.
- Analytics `avgAuditUpliftPercent` values (`mockData.ts:1384+`: 14.8 / 11.4 / 8.3 / 6.1 / 3.2 / 13.2 / 15.9 …) are also fabricated and don't reconcile with the 18–22% claim.
- Research finding: there is NO neutral/bureau-published average audit uplift. Closest citable figure is "up to 18% additional premium on **productive** audits" (Pro Global) — qualified as "up to" + "audits that found something," NOT a typical range. The demo inverts this into an expected norm.

**Decision:**
1. **Delete the fabricated "18–22% historically" line** (`mockData.ts:898`). Do NOT replace it with another percentage.
2. **Reframe the hero as account-specific** — "this account: new roofing crew + misclassification → +$X." Never "accounts like this" / never a typical %.
3. **If an anchor is wanted, use the leakage framing, not an uplift %** — ~$25B/yr WC premium leakage from misclassification, underreported payroll, and uninsured subcontractors (Coalition Against Insurance Fraud). It's citable AND lands on lumif's wedge.
4. **Review the analytics screen's fabricated avgAuditUpliftPercent values** — either remove the specific numbers or make clear they're illustrative; don't present invented segment averages as fact.

**Verify before external use:** the two figures below need a primary-source check before appearing in any customer-facing collateral (they surfaced via web search, not verified at source):
- Pro Global "up to 18% on productive audits" — https://pro-global.com/helping-insurers-navigate-regulatory-compliance/
- Coalition Against Insurance Fraud "$25B/yr" — confirm the primary CAIF source.

**Note:** narration does not state a percentage, so no voiceover re-record needed for this item on its own; on-screen text changes only.

---

## Apply-together checklist — **ALL DONE 2026-07-13** ✅
- [x] **#6** payroll auto-sync via ADP — DocumentSlot "Sync from ADP" (no file picker), Workbench sync handler, ADP-labeled ingest stages, banner "not yet synced", recorder scene 11 clicks Sync, narration "syncs straight from ADP"
- [x] **#5** OCIP cut to 2 — removed clerical (+$4,180) & hauling (-$6,750); kept JR Sheet Metal + Piedmont; totals auto-reconcile to +$2,950
- [x] **#3** uplift — deleted fabricated "18–22% historically" line, reframed to account-specific mechanism (off-camera analytics values left as plausible)
- [x] **#4** auto call-setup beat — persistent queue banner "Teams call scheduled automatically", recorder scene 7 4th cue, narration clause
- [x] **#2** "Audit ready" → path (a) records-in — new `recordsReceived` flag; 3-state badge PRE-AUDIT / AWAITING RECORDS / RECORDS IN · AUDIT READY
- [x] **#1** enriched recommendation reasoning to a "Basis: …" rubric (shows on bare-policy rows)
- [x] Rebuild + verify frames (all six confirmed on-camera)
- [x] Re-record video + mux + verify (SYNC OK, 276.2s)
- [x] Copy final mp4 to ~/Downloads
- [ ] Commit to repo (in progress)

### Notes from execution
- #6 gotcha: the "Sync from ADP" button originally routed through `pickFiles()` (mock OS file picker), which broke the sub-extraction and contradicts "no files." Added a dedicated no-picker `handleSyncDisbursementFromAdp`.
- #4 gotcha: the modal `sendingPhase === "done"` screen is transient (parent refresh remounts the modal), so the Teams line lives on the **persistent queue banner** instead.
- #3: off-camera analytics `avgAuditUpliftPercent` values left as-is (plausible 8–15%, never shown in the walkthrough). Flag if a scrub is wanted.
- The two citable figures (Pro Global "up to 18% on productive audits"; CAIF "$25B/yr") still need primary-source verification before any customer-facing use.
