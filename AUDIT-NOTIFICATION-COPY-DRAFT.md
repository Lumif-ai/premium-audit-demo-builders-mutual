# Audit Notification Copy — Revision Draft (for sign-off)

Scope: `src/components/AuditLetterEditor.tsx`. Nothing is applied to code yet.

**Changes made:** (1) removed all em dashes from user-facing copy (your writing rule), (2) tightened phrasing, (3) normalized "5" → "five" / "3" → "three" in prose. **Left unchanged:** `audits@bmico.com` (consistent with the final audit report), all `{{MERGE_FIELDS}}`, the records list, and the Field / Self-service structure (same em-dash + tightening pass applies to those two on approval).

---

## VIRTUAL — the hero variant shown in the demo

### Email subject
| | |
|---|---|
| **Current** | `Premium audit notification — virtual review — Policy {{POLICY_NUMBER}}` |
| **Revised** | `Premium audit notification: virtual review (Policy {{POLICY_NUMBER}})` |

### Email cover body
**Current**
```
Hello,

Your premium audit for policy {{POLICY_NUMBER}} will be conducted as a virtual
review. An auditor will reach out within 5 business days to schedule a 30-minute
call. Please find the formal notification letter attached — the required records
and submission deadline are listed there. Reply to this email with any questions.

— {{AUDITOR_NAME}}
Premium Audit Department · Builders Mutual Insurance Company
```
**Revised**
```
Hello,

Your premium audit for policy {{POLICY_NUMBER}} will be handled as a virtual
review. An auditor will reach out within five business days to schedule a
30-minute call. The formal notification letter is attached; it lists the records
we'll need and the submission deadline. Reply to this email with any questions.

Best,
{{AUDITOR_NAME}}
Premium Audit Department, Builders Mutual Insurance Company
```

### Letter intro
**Current**
> This letter notifies you that a routine premium audit of the policy referenced above is now scheduled as a virtual review. An auditor will reach out within the next 5 business days to schedule a brief call. The audit reconciles reported payroll and classifications against actual exposures during the policy term and is a standard step before renewal.

**Revised**
> This letter notifies you that a routine premium audit of the policy referenced above is now scheduled as a virtual review. An auditor will reach out within the next five business days to schedule a brief call. The audit reconciles the payroll and classifications you reported against the actual exposures during the policy term, and it is a standard step before renewal.

### Records requested (unchanged — reads well)
- Payroll records covering the audit window ({{EFFECTIVE_FROM}} through {{EFFECTIVE_TO}})
- IRS Form 941 quarterly returns for each quarter of the audit window
- Subcontractor list with W-9s and certificates of insurance (COIs)
- Job descriptions or duty summaries for each field employee

### Deadline block
| | |
|---|---|
| **Current** | Submission deadline: {{DEADLINE_DATE}} — please have records ready at least 3 business days before your scheduled audit call. Reply to this notice with the records attached, or send them separately to audits@bmico.com. |
| **Revised** | Submission deadline: {{DEADLINE_DATE}}. Please have the records ready at least three business days before your scheduled audit call. You can reply to this notice with the records attached, or send them to audits@bmico.com. |

### Sign-off
| | |
|---|---|
| **Current** | Best, / {{AUDITOR_NAME}} / Premium Audit Department · Builders Mutual Insurance Company |
| **Revised** | Best, / {{AUDITOR_NAME}} / Premium Audit Department, Builders Mutual Insurance Company |

---

## FIELD & SELF-SERVICE (same treatment on approval)
Same two moves — strip em dashes, "5"→"five" / "5 days"→"five days" / "30 days"→"30 calendar days" in prose, comma sign-off. No structural changes. I'll show these if you want, or just apply them to match Virtual.
