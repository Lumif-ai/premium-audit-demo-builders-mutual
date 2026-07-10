# Builders Mutual demo video — pending changes (agreed, NOT yet applied)

Decided in brainstorm: the video's job is an **end-to-end workflow story**, so **group by account**
(finish Acme uninterrupted, then Summit as a clean labeled variation) instead of the current
Acme → Summit → Acme interleave. Plus fix the upload-before-narration timing.

## Current state (as of pause)
- Slice video built (INTERLEAVED, the version being replaced): `~/claude-outputs/presentations/bm-demo-video/bm-slice-final.mp4` (~3:04).
- Recorder: `~/claude-outputs/presentations/bm-demo-video/bm-recorder.cjs` (simple per-scene model; actions fire at scene start — that's the timing bug).
- Narration: `~/claude-outputs/presentations/bm-demo-video/bm-narration-slice.txt` (13 beats).
- Audio clips + helper scripts in `~/claude-outputs/presentations/bm-demo-video/audio/`.
- App: TS + Express. Start: backend `cd <app>/server && PORT=3001 FRONTEND_URL=http://localhost:5174 npm run dev`; frontend `cd <app> && npm run dev -- --port 5174 --strictPort`. App dir: `~/claude-outputs/companies/lumifai/premium-audit-demo-builders-mutual`.
- **Already applied** (keep): `AISuggestionPanel.tsx` now has an "AI RECOMMENDATION" card (amount + reclass reasoning) at the top of the panel body, with the duplicate reasoning removed from the Evidence section.
- Narration already corrected (keep): Lumifai (not lumif.ai); "dashboard" (not command center); Acme written premium "about a hundred ten thousand" (matches $110,300); scene 9 "AI recommends… shows the full reasoning… accept or adjust"; scene 11 "undisclosed subcontractor with no certificate on file".

## Change 1 — reorder scenes (group by account)
New slice order: 1–6 (intro→onboarding→dashboard→queue) → 7 (open Acme) → 8 (misclassification) →
9 (AI recommends→accept) → **10 = Acme disbursement** → **11 = 3 buckets** → **12 = Summit bridge + upload** →
**13 = Summit findings + callback**. (Disbursement moves BEFORE Summit; Summit moves to the end.)

## Change 2 — three rewritten narration lines
**Beat 10 (disbursement opener)** — drop "Now back to Acme" (we never left):
> "And here's the part audit teams tell us is the real grind: pulling subcontractors out of a disbursement report. The report lives right here in Documents, and the auditor just drops it into the disbursement slot."

**Beat 12 (Summit bridge — fixes the abrupt entry; orients the viewer):**
> "Everything so far was a virtual audit, with a recorded call and documents sent in. But a large share of audits are field audits, done on-site, with no call to lean on. Take Summit Roofing, a roofer. Instead of a transcript, the auditor uploads the field notes from the visit."

**Beat 13 (Summit findings — keeps the call-vs-no-call contrast via a callback):**
> "The same agents read them, cross-reference the payroll, and surface the same kind of findings we caught on Acme, a crew-size discrepancy, and an undisclosed subcontractor with no certificate on file. No call required; your field auditors get exactly the same product."

## Change 3 — fix upload-before-narration timing
The upload currently fires at the start of its scene, ~5s before the narration says "uploads."
Cue-time it: **trigger the upload click on the "uploads the field notes" marker**, let the ~8s loader run
under the NEXT sentence, and reveal findings on the "surface findings" marker. (Same pattern for the
disbursement upload in beat 10: click on "drops it into the disbursement slot," buckets reveal on beat 11.)

## Also applies to the full 5:35 cut (when built)
Same principle: Acme complete → Summit (field audit) → Mountain View (OCIP) → notifications/export/analytics.
Detours become labeled variations off a finished hero story, each with a clean intro + callback.

## Selectors (verified this session — reuse)
- Onboarding: force `/dashboard?onboarding=1`; "Enable PAS Integration" (button), "Connect & Import" (button); wait for "Integration Complete" then modal dismiss; then `localStorage.setItem('onboarding_completed','true')`.
- Misclassification row: `getByText(/Steel erector coded as 5403 Carpentry/)`; panel evidence chips "Call transcript 14:32" / "Payroll Q3 2025" / "NCCI Scopes Manual class 5040"; new card `getByText(/AI recommendation/i)`; `Accept` button.
- Workbench tabs are BUTTONS not tabs: `getByRole('button',{name:/Documents|Subcontractors|AI Review/})`.
- Upload (mock Finder picker): `getByRole('button',{name:/^Upload$/})` → file row (SPECIFIC name) → `getByRole('button',{name:/^Open$/})`. Summit file: `/summit-roofing-field-notes.*\.docx/i` (audit-4). Acme disbursement: `/disbursement.*\.(csv|xlsx|pdf)/i` (audit-1).
- Buckets (Subcontractors tab): "AI Confirmed" / "Needs Review" / "Likely Not a Sub"; totals 6 / 12 / 20, 38 total.
- Dashboard tiles: "Policies in audit window" / "Avg cycle time" / "Additional premium identified".
