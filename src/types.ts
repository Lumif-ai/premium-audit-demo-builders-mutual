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
  // Audit findings (only populated when audit is under review or completed)
  misclassifiedWorkers?: number;
  premiumIncreaseIdentified?: number; // USD
  subcontractorCoisMissing?: number;
  steps: AuditStep[];
  // For demo, this is where we show multi-state segregation results
  stateExposures?: StateExposure[];
}

export type DocumentType = "PAYROLL" | "TAX" | "SUBS" | "COI" | "MEETING_RECORDING";

export interface Document {
  id: string;
  auditId: string;
  type: DocumentType;
  name: string;
  status: "MISSING" | "RECEIVED" | "PARSED";
  url?: string; // Optional URL for links (e.g., Teams/Zoom recording links)
}

export type AISuggestionCategory =
  | "MISCLASSIFICATION"
  | "MISSING_EXPOSURE"
  | "ENDORSEMENT"
  | "STATE_ALLOCATION"
  | "CLAIMS_MISMATCH";

export type ManualType = "BASIC" | "SCOPES" | "STATE";

export interface ManualReference {
  manualType: ManualType;   // BASIC, SCOPES, or STATE
  jurisdiction: string;     // e.g. "NCCI", "CA", "NY"
  section: string;          // e.g. "Rule 3-A", "Class 5606"
  description: string;      // Plain-language summary used in UI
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
