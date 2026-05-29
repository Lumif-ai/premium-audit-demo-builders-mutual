/**
 * Additional AI suggestions for the Builders Mutual demo scenes 2, 3, 5, 7.
 * These extend the existing mockData.ts aiSuggestions array.
 *
 * NOTE: This file is a fixture spec. Phase 5 build will merge these into
 * src/mockData.ts (and extend the AISuggestion type with optional `confidence`,
 * `reasoning`, `editHistory`, `reviewedBy` fields if not already present).
 *
 * "Really good intern" pattern (locked at Gate 2):
 *   The AI surfaces EVIDENCE and REASONING. The AI does NOT propose a dollar
 *   amount for premium impact. The auditor reviews the reasoning and ENTERS
 *   the dollar impact themselves. `proposedAdjustment` is set to 0 below to
 *   represent the empty input field; the UI renders it with placeholder
 *   "Enter premium impact" and the Accept button stays disabled until the
 *   auditor types a value.
 */

import type { AISuggestion } from "../src/types";

// Confidence + reasoning extensions to AISuggestion shape (Phase 5 type extension)
interface AISuggestionExtended extends AISuggestion {
  confidence?: number;            // 0-100
  confidenceLabel?: "High" | "Medium" | "Low";
  reasoning?: string;             // Multi-sentence explanation, shown in popover
  manualCitation?: string;        // e.g. "NCCI Scopes Manual 5040"
  reviewedBy?: string;            // e.g. "Jane Doe"
  reviewedAt?: string;            // ISO timestamp
  editHistory?: Array<{
    field: string;
    originalValue: string;
    newValue: string;
    editedBy: string;
    editedAt: string;
  }>;
}

// ============================================================================
// Scene 2 — Acme Construction, AI surfaces evidence, auditor enters impact
// ============================================================================
export const acmeScene2Suggestion: AISuggestionExtended = {
  id: "ai-bm-001",
  auditId: "audit-1",
  category: "MISCLASSIFICATION",
  title: "Possible misclassification: Steel erector coded as 5403 Carpentry",
  description:
    "Insured mentioned an iron crew of three performing structural steel erection on the call. " +
    "Current payroll groups these workers under 5403 Carpentry. NCCI Scopes maps structural steel " +
    "erection to 5040 Iron Erection.",
  proposedAdjustment: 0, // AI does not propose dollar; auditor enters
  status: "PENDING",
  confidence: 92,
  confidenceLabel: "High",
  reasoning:
    "Source: call transcript at 14:32. Insured (operations manager) said quote: 'Yeah we had an iron " +
    "crew of three out there doing the structural steel. They were on the project for about six weeks.' " +
    "NCCI Scopes Manual maps structural steel erection to class code 5040 Iron or Steel Erection " +
    "(Frame Structures), not 5403 Carpentry. Estimated payroll reclass: $87,400 from 5403 to 5040. " +
    "Auditor to determine final premium impact based on payroll review and current rate tables.",
  manualCitation: "NCCI Scopes Manual 5040",
};

// ============================================================================
// Scene 3 — Summit Roofing field notes derived suggestions
// ============================================================================
export const summitScene3Suggestions: AISuggestionExtended[] = [
  {
    id: "ai-bm-002",
    auditId: "audit-4",
    category: "PAYROLL_DISCREPANCY",
    title: "Roofing crew size discrepancy: 8 observed on site, 5 on payroll",
    description:
      "Field auditor observed 8 Summit Roofing branded workers on the active roof during the 2026-04-15 " +
      "site visit. Payroll record for the pay period 2026-04-01 to 2026-04-14 shows only 5 employees. " +
      "Difference of 3 workers may indicate unreported labor or a payroll cycle artifact.",
    proposedAdjustment: 0, // Pending payroll cross-check
    status: "PENDING",
    confidence: 84,
    confidenceLabel: "High",
    reasoning:
      "Field notes from M. Reyes (2026-04-15) document 8 Summit-branded workers visible on the roof. " +
      "Payroll roster pulled by site superintendent Carlos Mendoza shows 5 employees for the same period. " +
      "Three possible explanations: (1) additional 3 are on different payroll cycle (request full audit-window " +
      "roster to verify), (2) additional 3 are 1099 contractors not on W-2 payroll (request 1099 records), " +
      "(3) additional 3 are unreported labor (audit finding). Recommended action: request full audit-window " +
      "payroll roster + 1099 list before quantifying exposure.",
    manualCitation: "Field notes 2026-04-15 (Summit Roofing), pages 1-2",
  },
  {
    id: "ai-bm-003",
    auditId: "audit-4",
    category: "MISSING_EXPOSURE",
    title: "Possible undisclosed subcontractor: JR Sheet Metal LLC",
    description:
      "Field auditor observed 2 workers from JR Sheet Metal LLC performing parapet flashing on the " +
      "active reroof. Site superintendent confirmed JR Sheet Metal is subcontracted. JR Sheet Metal " +
      "is NOT listed on Summit's submitted subcontractor list and no COI is on file with the carrier.",
    proposedAdjustment: 0, // AI does not propose dollar; auditor enters
    status: "PENDING",
    confidence: 91,
    confidenceLabel: "High",
    reasoning:
      "Field notes from M. Reyes (2026-04-15) document two workers in Summit hard hats but non-Summit " +
      "high-vis gear performing parapet seam welding. Superintendent verbally confirmed: 'That's JR Sheet " +
      "Metal, subcontracted them just for this job.' Submitted subcontractor list (photographed) does NOT " +
      "include JR Sheet Metal LLC. No COI on file. Without proof of independent coverage, the subcontractor's " +
      "payroll exposure transfers to Summit's policy. Estimated added exposure: 2 workers, ~6 weeks, " +
      "class code 5538 Sheet Metal, payroll estimate ~$42,000. Recommended action: " +
      "request executed subcontract agreement and COI naming Builders Mutual as additional insured. " +
      "Auditor to determine final premium impact.",
    manualCitation: "Field notes 2026-04-15 (Summit Roofing), pages 2 and 4",
  },
];

// ============================================================================
// Scene 5 — Disbursement extraction generates the 12 needsReview rows.
// These are stored separately in acme-disbursement.json as the bucket payload.
// One row promoted to a "finding" after auditor confirms (BlueRidge Fabrication):
// ============================================================================
export const acmeScene5PostConfirmationFinding: AISuggestionExtended = {
  id: "ai-bm-004",
  auditId: "audit-1",
  category: "MISSING_EXPOSURE",
  title: "Newly verified subcontractor: BlueRidge Fabrication, LLC ($18,400)",
  description:
    "Auditor confirmed BlueRidge Fabrication, LLC as a subcontractor after reviewing the disbursement " +
    "report. Three payments totaling $18,400 in 2025 Q3-Q4. No COI on file. Likely class code 5040 " +
    "Iron Erection. Premium impact pending COI verification and class-code confirmation.",
  proposedAdjustment: 0, // Pending COI / class code confirmation
  status: "PENDING",
  confidence: 75,
  confidenceLabel: "Medium",
  reasoning:
    "AI flagged BlueRidge Fabrication as a possible sub during disbursement extraction. Auditor " +
    "(Jane Doe) reviewed the source line items and AI reasoning, then confirmed as a subcontractor at " +
    "2:18 PM on 2026-05-24. Recommended follow-up: request COI from BlueRidge Fabrication naming Builders " +
    "Mutual as additional insured. Suggested class code 5040 Iron Erection pending scope verification.",
  manualCitation: "Disbursement report 2025 Q4, line items 14, 22, 31",
  reviewedBy: "Jane Doe",
  reviewedAt: "2026-05-24T14:18:00-04:00",
};

// ============================================================================
// Scene 7 — Mountain View Contractors OCIP finding (close)
// ============================================================================
export const mountainViewOcipFinding: AISuggestionExtended = {
  id: "ai-bm-005",
  auditId: "audit-mv-1", // Mountain View Contractors audit
  category: "WRAP_UP_EXCLUSION",
  title: "Subcontractor JR Sheet Metal LLC enrolled in OCIP, exclude from exposure",
  description:
    "JR Sheet Metal LLC, working on the Mountain View Contractors retail buildout, is enrolled in the " +
    "project OCIP (Owner Controlled Insurance Program). OCIP-enrolled subs are excluded from this " +
    "carrier's exposure calculation per OCIP project agreement.",
  proposedAdjustment: 0, // AI does not propose dollar; auditor enters
  status: "PENDING",
  confidence: 96,
  confidenceLabel: "High",
  reasoning:
    "Mountain View Contractors policy is tagged as part of OCIP project 'Wilmington Town Center Phase 3'. " +
    "Project OCIP enrollment registry confirms JR Sheet Metal LLC as enrolled subcontractor effective " +
    "2025-09-01. Workers' comp exposure for OCIP-enrolled subcontractors is covered under the OCIP master " +
    "policy and excluded from individual carrier policies per OCIP agreement section 4.2.B. Affected " +
    "period: approximately 18 weeks of JR Sheet Metal payroll on this project. Auditor to determine final " +
    "premium reduction based on payroll review.",
  manualCitation:
    "OCIP project agreement 'Wilmington Town Center Phase 3', section 4.2.B; OCIP enrollment registry 2025-09-01",
};
