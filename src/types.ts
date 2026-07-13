export type AuditType = "VIRTUAL" | "SELF_SERVICE" | "FIELD";

export type AuditStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type Volatility = "LOW" | "MEDIUM" | "HIGH";

export interface StateExposure {
  state: string;           // e.g. "CA"
  classCode: string;       // e.g. "5606"
  description: string;     // short description of exposure
  payroll: number;         // payroll amount in that state for that class
}

export interface Policy {
  id: string;
  name: string;
  policyNumber: string;
  effectiveFrom: string; // ISO date
  effectiveTo: string;   // ISO date
  writtenPremium: number;
  classCodes: string[];
  broker: string;
  industry: string;
  // Optional multi-state info for UI copy, exposures live primarily on Audit
  primaryState: string;     // e.g. "CA"
  additionalStates?: string[]; // e.g. ["NV", "OR"]
}

export interface AuditStep {
  id: string;
  label: string;
  icon: string; // map to icon in UI if needed
  timestamp: string;
  status: "PENDING" | "CURRENT" | "DONE";
}

export interface Audit {
  id: string;
  policyId: string;
  type: AuditType;
  status: AuditStatus;
  triggeredAt: string;
  dueDate: string;
  assignedAuditor: string;
  predictedChangePercent: number; // e.g. 12
  volatility: Volatility;
  // Audit findings (only populated when audit is under review or completed).
  // Premium impact lives on AISuggestion.impactDelta — sum via
  // computeIdentifiedForAudit when displaying.
  misclassifiedWorkers?: number;
  subcontractorCoisMissing?: number;
  steps: AuditStep[];
  // For demo, this is where we show multi-state segregation results
  stateExposures?: StateExposure[];
  // Construction-specific: OCIP wrap-up project membership
  isOcipProject?: boolean;
  ocipProjectName?: string;
  // Pass AF — whether all required records for this audit are already in
  // (e.g. payroll auto-synced via ADP/Gusto). Drives the queue badge:
  // audit + recordsReceived → "Audit ready"; audit only → "Awaiting records".
  recordsReceived?: boolean;
  // Per-audit prior history. Absent for first-time / NOT_STARTED audits with no priors.
  priorAudit?: {
    lastAuditDate: string;          // human-friendly e.g. "Jan 15, 2025"
    additionalPremium: number;      // signed delta from the prior audit
    classCodeChangesCount: number;  // count of class-code adjustments made in the prior audit
  };
  // Pass V — AI-derived initial audit-type recommendation. The auditor can
  // override via the type selector; the reasoning is surfaced in the
  // selector tooltip and in the bulk notification modal so the override
  // decision is informed rather than blind.
  auditTypeRecommendation?: {
    recommendedType: AuditType;
    reasoning: string;          // 1-2 sentences, references policy-specific facts
    confidence?: number;        // 0-100; optional, drives visual treatment
  };
}

export type DocumentType =
  | "PAYROLL"
  | "TAX"
  | "SUBS"
  | "COI"
  | "MEETING_RECORDING"
  | "DISBURSEMENT_REPORT"
  | "FIELD_NOTES";

export interface Document {
  id: string;
  auditId: string;
  type: DocumentType;
  name: string;
  status: "MISSING" | "RECEIVED" | "PARSED";
  url?: string; // Optional URL for links (e.g., Teams/Zoom recording links)
  // Pass R — surface-able metadata for the DocumentSlot UI
  receivedAt?: string;  // human-readable, e.g. "Jan 15, 2026"
  sizeBytes?: number;   // raw bytes; UI formats to KB/MB
  uploadedBy?: string;  // initials or full name
}

export type AISuggestionCategory =
  | "MISCLASSIFICATION"
  | "MISSING_EXPOSURE"
  | "ENDORSEMENT"
  | "STATE_ALLOCATION"
  | "CLAIMS_MISMATCH"
  | "WRAP_UP_EXCLUSION"
  | "PAYROLL_DISCREPANCY";

export type ManualType = "BASIC" | "SCOPES" | "STATE";

export interface ManualReference {
  manualType: ManualType;   // BASIC, SCOPES, or STATE
  jurisdiction: string;     // e.g. "NCCI", "CA", "NY"
  section: string;          // e.g. "Rule 3-A", "Class 5606"
  description: string;      // Plain-language summary used in UI
}

export type SourceKind = "TRANSCRIPT" | "PAYROLL" | "MANUAL" | "COI" | "DOCUMENT" | "PRIOR_AUDIT";

export interface SuggestionSource {
  id: string;
  kind: SourceKind;
  name: string;        // e.g. "Call transcript", "Payroll Q3 2025", "NCCI Scopes 5040"
  meta?: string;       // e.g. "14:32" (timestamp) or "p. 12"
  href?: string;       // route or document URL (mock for demo)
}

export interface EvidenceQuote {
  text: string;
  attribution: string; // e.g. "Insured · call transcript at 14:32"
}

export interface AuditorNote {
  id: string;
  author: string;
  authoredAt: string;  // ISO timestamp
  body: string;
}

export interface Reviewer {
  id: string;
  name: string;
  role: string;     // e.g. "Auditor", "Senior Auditor", "Audit Director"
  initials: string; // e.g. "JD"
}

export interface AssignmentRecord {
  assignee: Reviewer;
  assignedBy: Reviewer;
  assignedAt: string; // ISO
  reason?: string;
}

export interface AISuggestion {
  id: string;
  auditId: string;
  category: AISuggestionCategory;
  title: string;
  description: string;
  impactEstimate: string; // human-readable e.g. "+$4,500 est. premium"
  impactDelta: number;    // numeric delta to add to premium
  accepted: boolean;
  manualRefs?: ManualReference[]; // what manual/sections this suggestion cites
  claimIdsReferenced?: string[];  // Ids of claims used as evidence
  // New fields for the "AI surfaces evidence, auditor enters impact" pattern.
  confidence?: number;             // 0-100
  confidenceLabel?: "High" | "Medium" | "Low";
  reasoning?: string;              // Long-form, shown in side panel
  evidence?: EvidenceQuote;        // Quoted source evidence
  sources?: SuggestionSource[];    // Clickable source links
  notes?: AuditorNote[];           // Auditor notes thread
  reclassNote?: string;            // Optional supporting note shown under evidence
  // AI's proposed dollar impact (pre-fills the auditor's input as a starting point)
  suggestedImpact?: number;
  // Structured class-code change (Pass AD) — drives the report's reclassification
  // rows and the findings basis column. Present only on reclassification findings.
  fromClassCode?: string;
  toClassCode?: string;
  // Payroll that moves between classes on a confirmed reclass (Pass AE) — shown
  // in the report's payroll-exposure section so the reclass is visible there.
  reclassPayroll?: number;
}

export interface SuggestedClassCode {
  code: string;
  description: string;
  confidence: number; // 0–1
}

export interface Quote {
  id: string;
  prospectName: string;
  state: string;
  industry: string;
  estimatedPayroll: number;
  manualClassCodes: string[];
  suggestedClassCodes: SuggestedClassCode[];
  predictedAuditChangePercentRange: [number, number];
  volatility: Volatility;
  reasoning: string[];
}

export interface AnalyticsSegment {
  id: string;
  label: string;
  avgAuditUpliftPercent: number;
  avgDisputeRatePercent: number;
}

export interface AnalyticsData {
  upliftByIndustry: AnalyticsSegment[];
  upliftByBroker: AnalyticsSegment[];
  topRecoverySegments: AnalyticsSegment[];
}

export type ClaimSource = "FROI" | "SROI" | "INTERNAL";

export type ClaimSeverity = "MEDICAL_ONLY" | "LOST_TIME" | "PERM_PARTIAL" | "PERM_TOTAL";

export interface Claim {
  id: string;
  policyId: string;
  employeeId?: string;   // optional for demo
  state: string;         // state where injury occurred
  classCodeAtInjury: string;
  jobTitle: string;
  description: string;   // short free-text description (from FROI/SROI)
  dateOfInjury: string;  // ISO date
  natureOfInjury: string; // e.g. "Shoulder strain"
  causeOfInjury: string;  // e.g. "Lifting heavy boxes"
  partOfBody: string;     // e.g. "Lower back"
  source: ClaimSource;
  claimNumber: string;
  severity: ClaimSeverity;
}

export interface SyncStatus {
  system: string;
  lastSyncedAt: string; // ISO timestamp
  status: "ACTIVE" | "SYNCING" | "ERROR";
  policiesMonitored: number;
  lastPolicyDetected?: string; // ISO timestamp of last policy detected
}

// Disbursement extraction types (Pass C — PEAK scene)
export interface SourcePayment {
  date: string;          // ISO date
  amount: number;
  reference?: string;    // e.g. "INV-BR-7711"
}

export interface DisbursementRow {
  id: string;
  vendor: string;
  totalPaid: number;
  payments: number;
  frequency?: string;                  // "Quarterly", "Project-based", "One-off"
  coiOnFile?: boolean;
  coiExpires?: string;                 // ISO date
  confidence: number;                  // 0-100
  confidenceLabel: "High" | "Medium" | "Low";
  aiClassification: string;            // "Subcontractor", "Materials Supplier", etc.
  aiReasoning: string;                 // long-form prose (back-compat fallback)
  aiReasoningBullets?: string[];       // 3-4 structured bullets per Tufte (preferred)
  classCode?: string;
  suggestedClassCode?: string;
  sourcePayments?: SourcePayment[];    // for drill-down panel
}

export type DisbursementBucketKey = "confirmedSubs" | "needsReview" | "likelyNotASub";

export interface DisbursementBucket {
  label: string;
  subtitle?: string;
  count: number;
  totalPayments: number;
  rows: DisbursementRow[];
}

export interface DisbursementReport {
  policyholder: string;
  policyNumber: string;
  auditWindow: { from: string; to: string };
  source: string;
  totalAmount: number;
  totalLineItems: number;
  buckets: {
    confirmedSubs: DisbursementBucket;
    needsReview: DisbursementBucket;
    likelyNotASub: DisbursementBucket;
  };
}

// Track auditor manual overrides of AI classifications.
// Used to derive current bucket contents from the immutable fixture + the moves map.
export interface RowMoveRecord {
  rowId: string;
  fromBucket: DisbursementBucketKey;
  toBucket: DisbursementBucketKey;
  movedBy: string;          // initials or full name (e.g. "JD")
  movedAt: string;          // ISO timestamp
  originalConfidence: number;
  originalBucketLabel: string;
}

// Pass H — single line item rendered in the Proposed Audit Result card.
// Sourced from any tab that produces premium-affecting actions.
export type PremiumLineItemSource = "ai-review" | "subcontractors" | "payroll";

export interface PremiumLineItem {
  id: string;                               // stable unique key
  source: PremiumLineItemSource;
  title: string;                            // e.g. "BlueRidge Fabrication, LLC"
  detail?: string;                          // e.g. "5040 Iron Erection · no COI"
  amount: number;                           // dollar delta (positive adds to premium)
}
