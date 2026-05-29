# Dogfood Report: BM Demo Build (Lumif.ai)

| Field | Value |
|-------|-------|
| **Date** | 2026-05-26 |
| **App URL** | http://localhost:5173 |
| **Session** | bm-demo |
| **Scope** | Full demo (7 scenes — Dashboard, Audit Queue, Analytics, Acme/BrightBuild/Summit/Mountain View Workbenches) |

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 1 |
| Medium | 1 |
| Low | 5 |
| **Total** | **7** |

**Highlights:**
- All 7 demo scenes functional end-to-end (Acme arc, BrightBuild kickoff, Summit field notes, Mountain View OCIP, Acme export, Analytics)
- Zero JavaScript errors / console errors across all pages (only React Router v7 future-flag warnings, which are deprecation notices)
- I.5 polish fix verified — Mountain View's $0 OCIP finding correctly shows the Identified section (not the "No AI findings yet" empty state)
- Math reconciles: Acme final state $81,200 from $72,500 written + $8,700 confirmed = ~12% audit uplift (defensible)
- Single biggest issue is the BrightBuild audit type mismatch (ISSUE-002) — Scene 6 reads "Self-service audit" in the modal, but the demo strategy and narration both specify Virtual

## Issues

### ISSUE-001: BrightBuild audit type renders as "Self-service" — demo script + strategy specify Virtual

| Field | Value |
|-------|-------|
| **Severity** | high |
| **Category** | content |
| **URL** | http://localhost:5173/audit/audit-2/workbench |
| **Repro Video** | N/A |

**Description**

The audit notification modal for BrightBuild Renovations (Scene 6) displays "Self-service audit" in the modal subtitle, "Self-service portal" in the RE block of the letter preview, and "self-service audit type" in the AI provenance footnote. The demo strategy and updated demo script both specify BrightBuild should be a **Virtual** audit for Scene 6 (the kickoff letter scene). The mismatch will be visible during demo run.

Root cause: `audit-2.type` in `src/mockData.ts` is still set to `SELF_SERVICE`. The Pass D cleanup updated geography (CA → NC) and class codes but missed the audit type.

**Repro Steps**

1. Open `/audit/audit-2/workbench`
2. Click "Review and send" banner CTA
3. **Observe:** Modal subtitle shows "BrightBuild Renovations, LLC · Policy WC-654321 · Self-service audit". Letter RE block says "Audit type: Self-service portal". AI footnote: "self-service audit type".
   ![Mismatch](screenshots/block2-02-notification-modal.png)

**Suggested fix:** Update `audit-2.type` from `"SELF_SERVICE"` to `"VIRTUAL"` in `src/mockData.ts`.

---

### ISSUE-002: Export findings packet excludes subcontractor confirmations

| Field | Value |
|-------|-------|
| **Severity** | medium |
| **Category** | content |
| **URL** | http://localhost:5173/audit/audit-1/workbench |
| **Repro Video** | N/A |

**Description**

The Export Findings audit packet (Scene 7 cut) only includes AI Review tab findings. Subcontractor confirmations (BlueRidge, Coastal in the Acme demo flow) are excluded entirely. After the auditor confirms multiple subs, the resulting packet does not reflect that work — an audit director reading the packet would not see the full picture of what drove the wedge.

In the Acme demo, after a full end-to-end run, Confirmed totals $8,700 ($5,400 AI Review + $1,100 BlueRidge sub + $2,200 Coastal sub). The packet's "Total findings impact" shows +$11,600 (sum of all AI Review suggestedImpact values), which is neither the confirmed nor the identified amount, and the BlueRidge / Coastal subs aren't listed.

**Repro Steps**

1. Run the full Acme demo: accept Roofing, confirm BlueRidge in Subs tab, move Coastal from Likely Not to AI Confirmed
2. Click "Export findings" top-right
3. **Observe:** Packet shows only 5 AI Review findings. No BlueRidge or Coastal entries. "Total findings impact" reads +$11,600 but doesn't match the live header banner's $23,895 identified or $8,700 confirmed.
   ![Packet missing subs](screenshots/block5-01-export-modal.png)

**Suggested fix:** Either include a second section "Confirmed subcontractors" with the move records, or change "Total findings impact" to "AI-identified ceiling" and clearly mark which findings are confirmed vs pending.

---

### ISSUE-003: Welcome modal blocks dashboard on first load

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | ux |
| **URL** | http://localhost:5173/ |
| **Repro Video** | N/A |

**Description**

On first dashboard load (cold cache), a modal overlay appears with "Welcome to Lumif.ai Audit Platform" and two large CTAs ("Enable PAS Integration" / "Manual Import") plus a "Skip for now" button. The dashboard renders behind it but is partially obscured. For the BM demo, this onboarding modal is likely not the intended landing experience — the demo opens directly to the dashboard.

The modal is dismissible via Skip for now and doesn't re-appear within the session.

![Welcome modal blocking](screenshots/orient-dashboard.png)

**Suggested fix:** Either remove the modal entirely from the BM build (set a persistent skip flag), or move it behind a feature flag so demo runs don't surface it.

---

### ISSUE-004: Proposed card empty-state mentions "upload disbursement" for FIELD audits

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | content |
| **URL** | http://localhost:5173/audit/audit-4/workbench |
| **Repro Video** | N/A |

**Description**

The Proposed Audit Result card empty state reads "No AI findings yet. Open AI Review or upload disbursement to populate." For Summit Roofing (FIELD audit), the disbursement extraction flow isn't part of the workflow — the user uploads field notes instead. The copy should adapt to the audit type or use generic phrasing.

Visible on Summit's pre-upload state and on Mountain View if no findings exist.

![Summit empty state](screenshots/block3-01-summit-landing.png)

**Suggested fix:** Conditional copy: for FIELD audits say "upload field notes"; for non-Acme VIRTUAL audits say "open AI Review"; or use generic "Add findings to populate."

---

### ISSUE-005: Prior Audit card shows hardcoded data on every audit

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | content |
| **URL** | All `/audit/*/workbench` pages |
| **Repro Video** | N/A |

**Description**

The left-sidebar "Prior Audit" card displays the same data on every Workbench page:
- Last Audit Date: Jan 15, 2025
- Additional Premium: +$5,200
- Class Code Changes: Yes (1)

This is hardcoded in `Workbench.tsx`. For audits without a prior history (e.g., NOT_STARTED audit-2 BrightBuild), it implies there was a prior audit when there wasn't. Visible across all four demo audits.

![Prior audit hardcoded](screenshots/block2-01-brightbuild-landing.png)

**Suggested fix:** Either model per-policy prior-audit data, or hide the card entirely for audits without a prior, or omit until that fixture data is added.

---

### ISSUE-006: Dashboard KPI "Additional premium identified" shows stale $3.2M

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | content |
| **URL** | http://localhost:5173/dashboard |
| **Repro Video** | N/A |

**Description**

The Dashboard KPI tile "Additional premium identified" displays $3.2M. After Pass J calibrated the Acme fixtures (disbursement total $1.95M, Acme identified $21,695), this $3.2M figure is no longer derivable from any visible source. It looks like a stale fixture value from a prior pass.

![Stale KPI](screenshots/orient-dashboard-main.png)

**Suggested fix:** Either compute the KPI dynamically from the visible audit data, or update it to a believable portfolio total that aligns with the Analytics page's $1.6M YoY (e.g., $1.6M trailing 12 months).

---

### ISSUE-007: Audit Queue non-demo rows still show "State CA" (BM doesn't write California)

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | content |
| **URL** | http://localhost:5173/audit-queue |
| **Repro Video** | N/A |

**Description**

Pass J fixed the geography of the four demo audits (Acme, BrightBuild, Summit, Mountain View → NC). The remaining 8 policies in the Audit Queue (Coastal Electric Services, Urban Plumbing Solutions, etc.) still show "State CA" in their queue rows. Builders Mutual does not write workers' comp in California; this is a credibility risk if the user navigates to Audit Queue during the demo.

Known gap acknowledged in `SESSION-SUMMARY.md`, logging here for visibility.

![Stale states in queue](screenshots/orient-audit-queue.png)

**Suggested fix:** Update remaining 8 policies in `mockData.ts` to use NC / SC / VA / GA / TN — BM's actual footprint. Audit Queue is decoration but visible if clicked.

---
