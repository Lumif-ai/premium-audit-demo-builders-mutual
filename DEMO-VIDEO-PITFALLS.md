# Demo-video pitfalls log — Builders Mutual run (demo #2)

Purpose: this is the deliberate "experiment on a *different* app before building the skill" run.
Logging every place the Ecuador reference (`recorder.cjs`) needs app-specific change, so the future
skill encodes general truths vs app-quirks correctly. Findings to be folded into
`~/claude-outputs/demos/.work/ecuador/SKILL-LEARNINGS.md`.

## App profile (how it differs from Ecuador — the point of choosing it)
- **TypeScript** (`tsc && vite build`) vs Ecuador plain JSX.
- **Two services**: Vite frontend + Express backend (`server/`, port 3001) vs Ecuador no-backend.
- **English UI**, US insurance domain (Builders Mutual / premium audit) vs Spanish Ecuador.
- **~5 min, 7 scenes**, scripts already carry explicit timecodes.

## Pitfalls found during setup (before any recording)
1. **Default Vite port collision.** Vite defaults to 5173, already taken by *Flywheel v2* frontend.
   Had to run BM on 5174. → CONFIRMS Ecuador lesson (seen twice now = general: always pick/verify a free port).
2. **Multi-service + CORS pinned to a port.** Express backend CORS origin = `FRONTEND_URL || localhost:5173`.
   Running the frontend on 5174 would be CORS-blocked unless the backend is started with
   `FRONTEND_URL=http://localhost:5174`. → NEW: skill must detect a backend, start it too, and coordinate ports/env.
3. **Backend needs secrets for a demo action.** `SENDGRID_API_KEY not set → email functionality disabled`.
   The script's "send audit notifications" beat hits this. Must verify how the UI behaves without the key
   (graceful draft/success vs error) before relying on that beat. → NEW: external-service deps in demo flows.
4. **First-run onboarding modal on every fresh load.** "Welcome to Lumif.ai Audit Platform" overlay
   (Enable PAS / Manual Import / Skip for now), localStorage-gated. A fresh Playwright context shows it every run.
   Recorder must dismiss OR drive it. → NEW: onboarding/empty-state gating (Ecuador had none).
5. **Script choice is coupled to choreography.** GENERIC narrates the onboarding/PAS-setup flow (uses the modal);
   BM-UPDATED opens on an already-connected dashboard (skip the modal). → Pick the script BEFORE mapping the walkthrough.
6. **Pre-authored timecodes vs TTS reality.** Both scripts have explicit `0:00 / 0:10 / 0:21…` timecodes tied to a
   specific click-through ("Passes K–S"). Unlike Ecuador (timing derived), here authored timecodes exist but won't
   exactly match TTS durations. → Decide: re-time to TTS (our cue scheduler) or honor authored timecodes. Likely
   re-derive from TTS and treat authored codes as scene-ordering hints.

## Pitfalls found during flow-mapping (the big new class — interaction mechanics)
Ecuador was all instant, in-memory, click-and-read. This app is async + stateful + upload-driven.
These are the categories a production-grade skill MUST handle:

7. **Onboarding gated by localStorage.** Welcome modal shows only if `onboarding_completed` is falsy;
   `?onboarding=1` forces it. Fresh Playwright context = modal every run. → Skill needs a "reset to known
   start state" step (URL param or `localStorage.clear()` before recording).
8. **Fixed-duration async loaders (~8s).** PAS import, field-notes parse, disbursement extraction each run an
   ~8-second hardcoded animation. Can't click through mid-animation; must wait for the end-state, not a timer.
   → Cue scheduler must support "wait for DOM state" gates, and the NARRATION must be paced to cover the wait
   (a beat that's shorter than its loader desyncs). This is the single biggest difference from Ecuador.
9. **Mock file picker, not a real `<input type=file>`.** Uploads use a custom FilePickerModal; Playwright
   `setInputFiles()` does NOT work. Must click Upload → click a file row → click Open. No real bytes. → Skill
   can't assume the standard file-upload recipe; must detect custom pickers.
10. **State-ordering dependencies.** AI findings on the FIELD audit appear ONLY after field notes are uploaded;
    disbursement buckets only after the report is "extracted." → Beats must run in dependency order; a cue that
    points at a not-yet-revealed element fails. The probe/verify step must assert prerequisites.
11. **Persisted module/localStorage state across navigation.** Once a disbursement is extracted it stays
    extracted; can't easily re-trigger the animation. → Re-recording needs a clean reset, or the second take
    skips the animation. Determinism requires a documented reset.
12. **Hover-reveal row actions.** "Move to" / "Review" buttons are `opacity-40` until hover; in headless they
    may never show. → Must `page.hover()` the row before clicking; can't blind-click.
13. **Collapse state.** "Likely Not a Sub" bucket is collapsed by default; rows aren't in the DOM until the
    header is clicked. → Expand before targeting.
14. **Real file download (CSV), not a visual PDF.** Export triggers a real download; label says "PDF" but it's
    CSV. → Use Playwright `waitForEvent('download')`; don't assume a viewer renders.
15. **Send "succeeds" with no backend.** SendGrid disabled, yet the UI shows success + "Notification sent"
    badge (fully simulated). Good for recording, but means a skill can't infer success from a network call.
16. **Esc disabled during sending; count-bounce animations on updates.** Minor, but modal-close timing and
    "wait for the new number" (poll for text, not a fixed sleep) matter.
17. **Selectors from a code-read are guesses.** The map hedged ("or", "typically", "if visible") on many
    selectors — CONFIRMS the Ecuador lesson: probe every selector against the running app before recording.

## Meta-learning for the skill (so far)
- The Ecuador pipeline (TTS → cue-scheduled Playwright → mux → verify) is **sound and reusable**, but it
  assumed *instant, stateless* UI. The general skill needs a **"wait-for-state" primitive** (gate a beat on a
  DOM condition, not a timer) and a **"reset to known start" step**, or it won't survive async/stateful apps.
- **Narration pacing must account for loaders:** a beat narrating an 8s import must itself be ≥8s, or pad with
  a held shot. Authored timecodes help here (they were written against the real loaders).
- Multi-service apps need orchestration (start backend, coordinate ports/env) — a real setup phase, not just `npm run dev`.

## Record-time pitfalls (found while actually building the slice — the ones probes alone missed)
18. **Selectors don't transfer between similar screens.** Reusing Acme's upload selectors on Summit (a FIELD
    audit) timed out — per-audit-type UI differs. → Probe EACH instance, don't assume a flow generalizes within
    the same app.
19. **macOS-Finder-style mock picker + broad regex = silent hang.** The file picker lists a "Showing: .docx…"
    hint line that a broad `/\.docx/` matched as the "file row"; clicking that non-interactive text hung 30s and
    left the picker OPEN, which then blocked every later scene. → Use *specific* filename regexes; never a bare
    extension. And make the upload helper **bounded + self-closing** (short waitFor, press Escape on failure) so
    one bad upload can't cascade into the rest of the video.
20. **`goto`+networkidle drift.** Each scene that navigates via `page.goto` added ~0.3–0.5s of load over its
    planned actions; across 13 scenes that accumulated to ~3.4s of video-behind-audio drift. → For long videos,
    prefer in-app SPA nav, or subtract expected load time from the scene budget, or re-sync per scene.
21. **Tabs were `<button>`, not `role=tab`; onboarding was an overlay, not a route.** The code-read map guessed
    `getByRole('tab')` (returns nothing) and a post-onboarding navigation (actually the modal just dismisses to
    reveal the dashboard underneath). → CONFIRMS: dump the real DOM text per screen; never trust a code-read map.
22. **Script vs UI mismatch.** Beat 9 said "you enter the impact," but the panel shows an AI-suggested $4,800
    and an Accept (no free entry). → Reconcile narration against the real UI; I softened the line.

## RESULT
Built a working ~3:02 slice (`~/claude-outputs/presentations/bm-demo-video/bm-slice-final.mp4`) that exercises
onboarding (localStorage-gated) → PAS import loader → dashboard → Acme misclassification panel+accept → Summit
field-notes upload → Acme disbursement upload → 3 buckets (38 items). **Validated: the Ecuador pipeline survives
async loaders, mock uploads, and state gating.** Wall 185s vs audio 182s (no desync blowup). The two NEW
primitives the skill must add are confirmed: a **wait-for-DOM-state gate** and a **reset-to-known-start** step.

## Pitfalls found during review/polish (round 2)
23. **Stale script vs live app data — must reconcile, not trust.** The (reused) GENERIC script claimed Acme
    written premium ~72K; the app shows $110,300. Also "AI doesn't put a dollar figure in the box" while the
    panel shows an AI-recommended $4,800; and "subcontractor sitting on the employee payroll" while the real
    Summit finding is an *undisclosed* sub (JR Sheet Metal, no COI). → The skill MUST have a hard step: extract
    every factual claim from the narration and diff it against the live UI / mock data (`mockData.ts`), and
    fix mismatches before recording. Numbers and entity facts drift as the app evolves.
24. **TTS brand pronunciation recurs per project.** "lumif.ai" → "lumif dot A". Same fix as Ecuador: spell it
    "Lumifai" in the narration. The skill should keep a per-brand pronunciation map.
25. **Building the video surfaced a real UI improvement.** The panel put the recommended $ amount (footer) far
    from its reasoning (mid-body). Grouped them into an "AI recommendation" card (amount + reclass reasoning)
    at the top of `AISuggestionPanel.tsx`. → Recording a demo is also a UX review pass; expect to (with
    approval) improve the app itself, which then requires a re-record. The skill should treat app tweaks as a
    first-class, approval-gated branch — not assume the app is frozen.

