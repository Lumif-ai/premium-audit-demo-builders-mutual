# Penalty Letter Template — Builders Mutual Non-Compliance Notice

> Template used by the Notifications panel (Scene 6).
> Visible on screen during the demo. Audit director will read the compliance language at the bottom.

---

```
[BUILDERS MUTUAL LETTERHEAD]
Builders Mutual Insurance Company
PO Box 26100
Raleigh, NC 27611
(800) 809-4859

NOTICE OF NON-COMPLIANCE WITH POLICY AUDIT REQUIREMENTS

[INSURED_NAME]                                          {{date}}
[INSURED_STREET]
[INSURED_CITY_STATE_ZIP]

RE: Policy {{policyNumber}}
    Audit window: {{auditWindowFrom}} through {{auditWindowTo}}
    Notice number: {{noticeNumber}} of 2 required

Dear Policyholder,

This letter constitutes formal notice that Builders Mutual Insurance Company
has not received the records requested for the routine premium audit of the
policy referenced above. The records were originally requested on
{{originalRequestDate}}, with a follow-up reminder issued
{{firstReminderDate}}.

Records still required:
{{outstandingRecordsList}}

You have {{daysToRespond}} days from the date of this notice to provide the
requested records. Records may be submitted electronically through the
Builders Mutual policyholder portal or mailed to the address above.

LEGAL COMPLIANCE NOTICE

Pursuant to applicable state non-compliance provisions and the terms of
your policy (specifically Condition 7.2.B regarding audit cooperation),
failure to provide the requested records within thirty (30) days of this
notice may result in:

  (a) Assessment of a non-compliance penalty as defined under your policy
      and applicable state insurance regulations, AND

  (b) Cancellation of the policy at the next renewal date.

This is notice {{noticeNumber}} of 2 required before any penalty may be
assessed. A second written notice will be issued if records remain
outstanding after thirty (30) days from the date of this letter. A penalty
may be assessed only after the second notice and after the second 30-day
response window has elapsed without compliance.

If you have already submitted the records or believe this notice was issued
in error, contact the Audit Department immediately at the number above or
audit@buildersmutual.com.

Sincerely,



[AUDITOR_NAME]
[AUDITOR_TITLE], Premium Audit
Builders Mutual Insurance Company

cc: Producer of record
    Policyholder file
```

---

## Merge fields (rendered by the LetterPreviewModal component)

| Field | Example value (for Acme demo) |
|-------|-------------------------------|
| `{{date}}` | May 24, 2026 |
| `{{policyNumber}}` | WC-2025-AC-1042 |
| `{{auditWindowFrom}}` | January 1, 2025 |
| `{{auditWindowTo}}` | December 31, 2025 |
| `{{noticeNumber}}` | 1 |
| `{{originalRequestDate}}` | March 15, 2026 |
| `{{firstReminderDate}}` | April 12, 2026 |
| `{{outstandingRecordsList}}` | "Full year 2025 disbursement report; Subcontractor agreements for vendors paid over $5,000; COIs for all listed subcontractors; Quarterly payroll reconciliation Q4 2025." |
| `{{daysToRespond}}` | 30 |
| `{{auditorName}}` | Jane Doe |
| `{{auditorTitle}}` | Senior Premium Auditor |

## Visual highlight zones (in Scene 6)

The Letter Preview modal in Scene 6 should subtly amber-highlight the **LEGAL COMPLIANCE NOTICE** block (specifically the "This is notice {{noticeNumber}} of 2 required" sentence) so the audit director's eye lands on the regulatory-aware language without the narrator having to point it out.
