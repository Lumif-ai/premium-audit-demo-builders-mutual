import {
  Audit,
  AuditStatus,
  Policy,
  Document,
  AISuggestion,
  Quote,
  SyncStatus,
  Claim,
  AuditType,
  AuditStep,
  DocumentType,
} from "../types";
import {
  audits,
  policies,
  documents,
  aiSuggestions,
  quotes,
  claims,
  getPasSyncStatus as getPasSyncStatusFromMock,
} from "../mockData";
import { acmeDisbursement } from "../data/acmeDisbursement";
import { calculatePremiumImpact, extractPrimaryClassCode } from "../data/ncciRates";

export function getAuditById(id: string): Audit | undefined {
  return audits.find((audit) => audit.id === id);
}

export function getPolicyById(id: string): Policy | undefined {
  return policies.find((policy) => policy.id === id);
}

export function getDocumentsByAuditId(auditId: string): Document[] {
  return documents.filter((doc) => doc.auditId === auditId);
}

export function getAISuggestionsByAuditId(auditId: string): AISuggestion[] {
  return aiSuggestions.filter((suggestion) => suggestion.auditId === auditId);
}

export function getQuoteById(id: string): Quote | undefined {
  return quotes.find((quote) => quote.id === id);
}

export function getAllAuditsWithPolicies(): Array<{ audit: Audit; policy: Policy }> {
  return audits
    .map((audit) => {
      const policy = getPolicyById(audit.policyId);
      return policy ? { audit, policy } : null;
    })
    .filter((item): item is { audit: Audit; policy: Policy } => item !== null);
}

export function getPasSyncStatus(): SyncStatus {
  return getPasSyncStatusFromMock();
}

export function getClaimsByPolicyId(policyId: string): Claim[] {
  return claims.filter((claim) => claim.policyId === policyId);
}

export function getClaimById(id: string): Claim | undefined {
  return claims.find((claim) => claim.id === id);
}

export function getClaimsByIds(ids: string[]): Claim[] {
  return claims.filter((claim) => ids.includes(claim.id));
}

/**
 * Get policies that are due for audit soon but don't have active audits
 * A policy is considered "upcoming" if:
 * - It doesn't have an active audit (IN_PROGRESS or NOT_STARTED)
 * - It's within 60 days of needing an audit (mid-term or near expiration)
 */
export function getUpcomingAuditPolicies(): Policy[] {
  const now = new Date();
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  
  // Get all policy IDs that have active audits
  const policiesWithActiveAudits = new Set(
    audits
      .filter((audit) => audit.status === "IN_PROGRESS" || audit.status === "NOT_STARTED")
      .map((audit) => audit.policyId)
  );

  return policies.filter((policy) => {
    // Skip if policy already has an active audit
    if (policiesWithActiveAudits.has(policy.id)) {
      return false;
    }

    // Calculate mid-term date (halfway through policy period)
    const effectiveFrom = new Date(policy.effectiveFrom);
    const effectiveTo = new Date(policy.effectiveTo);
    const policyDuration = effectiveTo.getTime() - effectiveFrom.getTime();
    const midTermDate = new Date(effectiveFrom.getTime() + policyDuration / 2);
    
    // Calculate 30 days before expiration
    const thirtyDaysBeforeExpiration = new Date(effectiveTo.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Policy is upcoming if mid-term or 30 days before expiration is within the next 60 days
    const isMidTermUpcoming = midTermDate >= now && midTermDate <= sixtyDaysFromNow;
    const isExpirationUpcoming = thirtyDaysBeforeExpiration >= now && thirtyDaysBeforeExpiration <= sixtyDaysFromNow;

    return isMidTermUpcoming || isExpirationUpcoming;
  });
}

/**
 * Calculate the recommended audit due date for a policy
 */
export function calculateAuditDueDate(policy: Policy): string {
  const effectiveFrom = new Date(policy.effectiveFrom);
  const effectiveTo = new Date(policy.effectiveTo);
  const policyDuration = effectiveTo.getTime() - effectiveFrom.getTime();
  const midTermDate = new Date(effectiveFrom.getTime() + policyDuration / 2);
  
  // Use mid-term date if it's in the future, otherwise use 30 days before expiration
  const now = new Date();
  if (midTermDate > now) {
    // Add 30 days to mid-term for audit completion window
    const dueDate = new Date(midTermDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    return dueDate.toISOString();
  } else {
    // Use 30 days before expiration
    return new Date(effectiveTo.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
}

// ---------------------------------------------------------------------------
// Pass P — Disbursement extractor state, lifted to module level so it survives
// navigation between Workbench and AuditOverview. Reset only on page reload.
// ---------------------------------------------------------------------------

export type DisbursementExtractorState = "empty" | "loading" | "loaded";

const _extractorStates = new Map<string, DisbursementExtractorState>();

export function getDisbursementExtractorState(auditId: string): DisbursementExtractorState {
  return _extractorStates.get(auditId) ?? "empty";
}

export function setDisbursementExtractorState(
  auditId: string,
  state: DisbursementExtractorState,
): void {
  _extractorStates.set(auditId, state);
}

// Pass P — Field notes upload state (parallel to disbursement extractor state).
// Lifted to module-level so the AI Review gating + Documents tab card stay in
// sync across navigation.
const _fieldNotesUploaded = new Map<string, boolean>();

export function isFieldNotesUploaded(auditId: string): boolean {
  return _fieldNotesUploaded.get(auditId) ?? false;
}

export function setFieldNotesUploaded(auditId: string, uploaded: boolean): void {
  _fieldNotesUploaded.set(auditId, uploaded);
}

// Pass U — auditor-driven audit-type override. The original type is captured
// by the policy fixture; the auditor (or audit director) can re-classify
// here. Persists across navigation because we mutate the fixture in place.
export function setAuditType(auditId: string, type: AuditType): void {
  const target = audits.find((a) => a.id === auditId);
  if (!target) return;
  target.type = type;
}

// ---------------------------------------------------------------------------
// Pass W — Pre-audit type recommendation + auditor preselect.
//
// Pre-audit pipeline entries (policies with no Audit object yet) need a
// recommended type so the auditor sees the same AI guidance as for audits
// that already exist. We derive it from policy facts (premium, classCodes,
// industry) and offer a preselect Map so the choice survives until the
// audit is actually created on send.
// ---------------------------------------------------------------------------

const _preAuditTypeOverrides = new Map<string, AuditType>();

export interface PolicyTypeRecommendation {
  recommendedType: AuditType;
  reasoning: string;
  confidence: number;
}

export function recommendTypeForPolicy(policy: Policy): PolicyTypeRecommendation {
  const primaryClass = policy.classCodes[0] ?? "";
  const industryLower = policy.industry.toLowerCase();

  // Roofing or structural-erection accounts → field audit. Heights / crew
  // headcount need on-site verification.
  if (
    primaryClass === "5551" ||
    primaryClass === "5538" ||
    industryLower.includes("roofing")
  ) {
    return {
      recommendedType: "FIELD",
      reasoning: `Basis: primary class ${primaryClass} (${policy.industry}) is at-height / structural work, $${(policy.writtenPremium / 1000).toFixed(0)}K premium. Crew headcount and site conditions drive the exposure here, so on-site verification is more reliable than a call.`,
      confidence: 88,
    };
  }

  // Small clean accounts → self-service. Thresholds calibrated for the demo
  // fixtures.
  if (policy.writtenPremium < 60000 && (policy.additionalStates?.length ?? 0) === 0) {
    return {
      recommendedType: "SELF_SERVICE",
      reasoning: `Basis: low premium ($${(policy.writtenPremium / 1000).toFixed(0)}K), single-state ${policy.primaryState}, ${industryLower}. Low-touch profile with limited class-code complexity — a guided questionnaire is sufficient, no auditor call needed.`,
      confidence: 80,
    };
  }

  // Everything else → virtual.
  const stateNote =
    policy.additionalStates && policy.additionalStates.length > 0
      ? `Multi-state exposure (${policy.primaryState} + ${policy.additionalStates.join(" + ")})`
      : `${policy.primaryState} ${industryLower} account`;
  return {
    recommendedType: "VIRTUAL",
    reasoning: `Basis: ${stateNote}, $${(policy.writtenPremium / 1000).toFixed(0)}K premium, multiple class codes likely to need a split. A virtual call resolves the class-code allocation with the insured without the cost of an on-site visit.`,
    confidence: 70,
  };
}

export function getPreAuditTypeOverride(policyId: string): AuditType | undefined {
  return _preAuditTypeOverrides.get(policyId);
}

export function setPreAuditTypeOverride(policyId: string, type: AuditType): void {
  _preAuditTypeOverrides.set(policyId, type);
}

// ---------------------------------------------------------------------------
// Pass Z — Final audit report state.
//
// Per-audit auditor notes (editable) and "issued" flag (locks edits and
// advances the audit to COMPLETED). Mirrors the disbursement-extractor /
// field-notes pattern: module-level Map so navigation doesn't reset.
// ---------------------------------------------------------------------------

const _reportNotes = new Map<string, string>();
const _reportIssuedAt = new Map<string, string>(); // ISO timestamp when issued

export function getReportNotes(auditId: string): string {
  return _reportNotes.get(auditId) ?? "";
}

export function setReportNotes(auditId: string, notes: string): void {
  _reportNotes.set(auditId, notes);
}

export function getReportIssuedAt(auditId: string): string | undefined {
  return _reportIssuedAt.get(auditId);
}

export function isReportIssued(auditId: string): boolean {
  return _reportIssuedAt.has(auditId);
}

// Pass AE — frozen copy of the findings/decisions at the moment of issue, so a
// locked report does not silently change if decisions are edited afterward.
const _reportFindingsSnapshot = new Map<string, FindingWithDecision[]>();

export function issueReport(auditId: string): void {
  if (_reportIssuedAt.has(auditId)) return; // idempotent — don't re-stamp
  _reportIssuedAt.set(auditId, new Date().toISOString());
  // Freeze the findings as determined at issue time (see getReportFindings).
  _reportFindingsSnapshot.set(auditId, getFindingsWithDecisions(auditId));
  const audit = audits.find((a) => a.id === auditId);
  if (audit && audit.status !== "COMPLETED") {
    audit.status = "COMPLETED";
  }
}

export function revokeReportIssue(auditId: string): void {
  _reportIssuedAt.delete(auditId);
  _reportFindingsSnapshot.delete(auditId);
  // We don't auto-revert audit.status — auditor can change it via setAuditStatus
  // if they want. Safer than guessing the prior state.
}

/**
 * Findings for the report. Once issued, returns the frozen snapshot so the
 * final statement is stable even if the auditor changes decisions later;
 * otherwise returns the live decisions.
 */
export function getReportFindings(auditId: string): FindingWithDecision[] {
  return _reportFindingsSnapshot.get(auditId) ?? getFindingsWithDecisions(auditId);
}

// ---------------------------------------------------------------------------
// Pass AA — Auditor overrides on the report. Pre-issue, every value below
// is editable; at issue, the report locks and these overrides are frozen
// into the printed/exported copy. Mirrors the report-notes / issued-at
// pattern: module-level Maps keyed by auditId so navigation preserves state.
// ---------------------------------------------------------------------------

const _reportPersonInterviewed = new Map<string, string>();
const _reportOpsDescription = new Map<string, string>();
// Per-class-payroll override, keyed by `${auditId}:${stateExposureIdx}` to
// flatten the nested map.
const _reportPayrollOverrides = new Map<string, number>();
// Per-sub Rule % override, keyed by `${auditId}:${disbursementRowId}`.
const _reportSubRuleOverrides = new Map<string, number>();
const _reportCompletionDate = new Map<string, string>(); // ISO date string
const _reportAuditorName = new Map<string, string>();

export function getReportPersonInterviewed(auditId: string): string | undefined {
  return _reportPersonInterviewed.get(auditId);
}
export function setReportPersonInterviewed(auditId: string, value: string): void {
  _reportPersonInterviewed.set(auditId, value);
}

export function getReportOpsDescription(auditId: string): string | undefined {
  return _reportOpsDescription.get(auditId);
}
export function setReportOpsDescription(auditId: string, value: string): void {
  _reportOpsDescription.set(auditId, value);
}

export function getReportPayrollOverride(auditId: string, idx: number): number | undefined {
  return _reportPayrollOverrides.get(`${auditId}:${idx}`);
}
export function setReportPayrollOverride(auditId: string, idx: number, value: number): void {
  _reportPayrollOverrides.set(`${auditId}:${idx}`, value);
}

export function getReportSubRuleOverride(auditId: string, rowId: string): number | undefined {
  return _reportSubRuleOverrides.get(`${auditId}:${rowId}`);
}
export function setReportSubRuleOverride(auditId: string, rowId: string, pct: number): void {
  _reportSubRuleOverrides.set(`${auditId}:${rowId}`, pct);
}

export function getReportCompletionDate(auditId: string): string | undefined {
  return _reportCompletionDate.get(auditId);
}
export function setReportCompletionDate(auditId: string, iso: string): void {
  _reportCompletionDate.set(auditId, iso);
}

export function getReportAuditorName(auditId: string): string | undefined {
  return _reportAuditorName.get(auditId);
}
export function setReportAuditorName(auditId: string, name: string): void {
  _reportAuditorName.set(auditId, name);
}

// Pass AB — generic per-report field override. One Map serves every
// remaining editable text/number field on the report (cover details,
// insured info, table cells, boilerplate), keyed by `${auditId}:${fieldKey}`.
// Values are stored as strings; numeric fields parse on read in the view.
const _reportFieldOverrides = new Map<string, string>();

export function getReportField(auditId: string, fieldKey: string): string | undefined {
  return _reportFieldOverrides.get(`${auditId}:${fieldKey}`);
}
export function setReportField(auditId: string, fieldKey: string, value: string): void {
  _reportFieldOverrides.set(`${auditId}:${fieldKey}`, value);
}

// Wedge helper — shared between Workbench and AuditOverview so the "AI
// identified premium" number stays in sync across surfaces. Reflects only the
// AI ceiling (no auditor decisions); pre-extraction the sub contribution is 0.
export interface AuditIdentifiedSummary {
  total: number;
  count: number;
  aiReviewTotal: number;
  aiReviewCount: number;
  subTotal: number;
  subCount: number;
}

/**
 * Single "identified" gate (Pass AC, finding #3) — the one place that decides
 * which AI suggestions count toward identified premium for an audit:
 *   - NOT_STARTED audits surface nothing (records haven't arrived yet)
 *   - FIELD audits gate on field-notes upload (Pass E / P)
 * Both the read-only surfaces (computeIdentifiedForAudit, Executive Report) and
 * the Workbench live wedge route through this, so the baseline can't diverge.
 */
export function getGatedSuggestions(auditId: string): AISuggestion[] {
  const audit = audits.find((a) => a.id === auditId);
  if (!audit) return [];
  if (audit.status === "NOT_STARTED") return [];
  if (audit.type === "FIELD" && !isFieldNotesUploaded(auditId)) return [];
  return aiSuggestions.filter((s) => s.auditId === auditId);
}

/** Single identified-impact formula: prefer suggestedImpact, fall back to impactDelta. */
export function sumIdentifiedImpact(suggestions: AISuggestion[]): number {
  return suggestions.reduce((sum, s) => sum + (s.suggestedImpact ?? s.impactDelta ?? 0), 0);
}

// ---------------------------------------------------------------------------
// Pass AD — Auditor decisions on AI findings.
//
// The Workbench previously held accept/dismiss state in local React state, so
// it never reached the final report (a separate route). These module-level
// records persist a decision per suggestion so the report can itemize confirmed
// findings and bill only what the auditor confirmed. Keyed by suggestion id
// (globally unique across audits).
// ---------------------------------------------------------------------------

export interface SuggestionDecision {
  status: "accepted" | "dismissed";
  enteredImpact?: number; // auditor-entered premium; overrides suggestedImpact when > 0
  editedTitle?: string;
  reviewedAt?: string;
}

const _suggestionDecisions = new Map<string, SuggestionDecision>();

export function getSuggestionDecision(suggestionId: string): SuggestionDecision | undefined {
  return _suggestionDecisions.get(suggestionId);
}

export function setSuggestionDecision(suggestionId: string, decision: SuggestionDecision): void {
  _suggestionDecisions.set(suggestionId, decision);
}

export function clearSuggestionDecision(suggestionId: string): void {
  _suggestionDecisions.delete(suggestionId);
}

/** A gated finding joined with its auditor decision + the premium actually applied. */
export interface FindingWithDecision {
  suggestion: AISuggestion;
  status: "accepted" | "dismissed" | "pending";
  aiEstimate: number; // suggestedImpact ?? impactDelta
  applied: number; // premium applied to the audit (confirmed only)
  title: string; // auditor-edited title when present
}

export function getFindingsWithDecisions(auditId: string): FindingWithDecision[] {
  return getGatedSuggestions(auditId).map((suggestion) => {
    const decision = _suggestionDecisions.get(suggestion.id);
    const status = decision?.status ?? "pending";
    const aiEstimate = suggestion.suggestedImpact ?? suggestion.impactDelta ?? 0;
    const applied =
      status === "accepted"
        ? decision?.enteredImpact && decision.enteredImpact > 0
          ? decision.enteredImpact
          : aiEstimate
        : 0;
    return {
      suggestion,
      status,
      aiEstimate,
      applied,
      title: decision?.editedTitle || suggestion.title,
    };
  });
}

export function computeIdentifiedForAudit(auditId: string): AuditIdentifiedSummary {
  const suggestions = getGatedSuggestions(auditId);
  const aiReviewTotal = sumIdentifiedImpact(suggestions);
  const aiReviewCount = suggestions.length;

  // Sub findings only after Acme's disbursement report has been extracted.
  let subTotal = 0;
  let subCount = 0;
  if (auditId === "audit-1" && getDisbursementExtractorState(auditId) === "loaded") {
    const pendingRows = acmeDisbursement.buckets.needsReview.rows.filter(
      (r) => r.coiOnFile !== true,
    );
    subTotal = pendingRows.reduce(
      (s, r) =>
        s + calculatePremiumImpact(r.totalPaid, extractPrimaryClassCode(r.suggestedClassCode)),
      0,
    );
    subCount = pendingRows.length;
  }

  return {
    total: aiReviewTotal + subTotal,
    count: aiReviewCount + subCount,
    aiReviewTotal,
    aiReviewCount,
    subTotal,
    subCount,
  };
}

// ---------------------------------------------------------------------------
// Pass K — Audit kickoff (notification) pipeline
//
// Unifies two sources into one "Upcoming audits" feed:
//   1. NOT_STARTED audits that already exist in the fixture (e.g. BrightBuild)
//   2. Policies due for audit within ~60 days that have no audit record yet
//
// Bulk-send creates audits for source-2 entries and flips status on source-1
// entries, marking a kickoff notification on each.
// ---------------------------------------------------------------------------

export interface KickoffPipelineEntry {
  id: string;                  // stable key (policy id)
  policy: Policy;
  audit?: Audit;               // present for source-1 (existing NOT_STARTED audits)
  dueDate: string;             // ISO
  contactName: string;         // derived recipient name
  contactEmail: string;        // derived recipient email
  notificationSent?: { sentAt: string; channels: string[] };
}

const _kickoffNotifications = new Map<string, { sentAt: string; channels: string[] }>();

// Derive a plausible recipient email for the demo. Keeps the bulk modal
// concrete without requiring a contacts fixture.
function deriveContactEmailAndName(policy: Policy): { name: string; email: string } {
  const cleanName = policy.name
    .replace(/,? (Inc|LLC|LLP|Co|Corp|Group|Company)\.?$/i, "")
    .trim();
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 18);
  const titles = ["Owner", "Office Manager", "Controller", "Operations Lead", "Bookkeeper"];
  // Stable pseudo-random pick based on policy id so each insured has a consistent contact.
  const titleIdx =
    Array.from(policy.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % titles.length;
  return {
    name: `${cleanName} (${titles[titleIdx]})`,
    email: `accounting@${slug || "insured"}.com`,
  };
}

export function getKickoffPipeline(): KickoffPipelineEntry[] {
  const entries: KickoffPipelineEntry[] = [];

  audits
    .filter((a) => a.status === "NOT_STARTED")
    .forEach((audit) => {
      const policy = getPolicyById(audit.policyId);
      if (!policy) return;
      const { name, email } = deriveContactEmailAndName(policy);
      entries.push({
        id: policy.id,
        policy,
        audit,
        dueDate: audit.dueDate,
        contactName: name,
        contactEmail: email,
        notificationSent: _kickoffNotifications.get(audit.id),
      });
    });

  getUpcomingAuditPolicies().forEach((policy) => {
    const { name, email } = deriveContactEmailAndName(policy);
    entries.push({
      id: policy.id,
      policy,
      dueDate: calculateAuditDueDate(policy),
      contactName: name,
      contactEmail: email,
    });
  });

  entries.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  return entries;
}

export function getKickoffNotification(auditId: string): { sentAt: string; channels: string[] } | undefined {
  return _kickoffNotifications.get(auditId);
}

// Stamp the "Outreach sent" timeline step DONE. The audit's overall status
// stays NOT_STARTED — sending the notification letter does NOT mean the audit
// is in progress (the insured still has to provide records). The transition
// to IN_PROGRESS happens later when records start flowing in.
function stampOutreachSent(auditId: string): void {
  const audit = audits.find((a) => a.id === auditId);
  if (!audit) return;
  // Match the outreach step by icon since fixtures use different labels
  // ("Outreach pending" vs "Outreach sent to insured").
  const outreachStep = audit.steps.find((s) => s.icon === "email");
  if (outreachStep && outreachStep.status === "PENDING") {
    outreachStep.status = "DONE";
    outreachStep.label = "Outreach sent to insured";
    outreachStep.timestamp = new Date().toISOString();
  }
}

export function markKickoffSent(auditId: string, channels: string[]): void {
  _kickoffNotifications.set(auditId, { sentAt: new Date().toISOString(), channels });
  stampOutreachSent(auditId);
}

// Used in the unlikely demo flow where the auditor manually advances an audit
// to IN_PROGRESS (e.g., after recording records). Reserved for future passes.
export function setAuditStatus(auditId: string, status: AuditStatus): void {
  const audit = audits.find((a) => a.id === auditId);
  if (audit) audit.status = status;
}

// Bulk-send entry point: returns the resolved audit ID per entry (creating
// audits for pre-audit policies as needed).
export function sendKickoffForEntries(
  entries: KickoffPipelineEntry[],
  channels: string[],
): Array<{ policyId: string; auditId: string }> {
  return entries.map((entry) => {
    let auditId: string;
    if (entry.audit) {
      auditId = entry.audit.id;
    } else {
      // Pass W — honor the auditor's pre-audit type pick if set; otherwise
      // fall back to the policy-level recommendation rather than a blind
      // VIRTUAL default.
      const preselected =
        _preAuditTypeOverrides.get(entry.policy.id) ??
        recommendTypeForPolicy(entry.policy).recommendedType;
      const newAudit = createAudit(entry.policy.id, preselected);
      auditId = newAudit.id;
    }
    markKickoffSent(auditId, channels);
    return { policyId: entry.policy.id, auditId };
  });
}

/**
 * Setup PAS integration (mock function for demo)
 */
export function setupPasIntegration(connectionUrl: string, apiKey: string): void {
  // In a real implementation, this would establish a connection
  // For demo purposes, we just store it in localStorage
  localStorage.setItem("pas_connection_url", connectionUrl);
  localStorage.setItem("pas_api_key", apiKey);
  localStorage.setItem("pas_integration_active", "true");
}

/**
 * Import policies from PAS integration (mock function)
 * Returns the imported policies
 */
export function importPoliciesFromPas(): Policy[] {
  // Generate some mock policies for demo
  const now = new Date();
  const newPolicies: Policy[] = [
    {
      id: `policy-imported-${Date.now()}-1`,
      name: "Dynamic Construction Group",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 185 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 85000,
      classCodes: ["5606", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Construction",
      primaryState: "CA",
    },
    {
      id: `policy-imported-${Date.now()}-2`,
      name: "Hartwell Mechanical & Plumbing",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 245 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 145000,
      classCodes: ["5183", "5538"],
      broker: "Premier Risk Partners",
      industry: "Mechanical / Plumbing",
      primaryState: "CA",
    },
    {
      id: `policy-imported-${Date.now()}-3`,
      name: "Beacon Hill Masonry, LLC",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 275 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 62000,
      classCodes: ["5022", "8810"],
      broker: "Main Street Brokers",
      industry: "Masonry",
      primaryState: "CA",
    },
  ];

  // Add policies to the array (const arrays can still be mutated)
  policies.push(...newPolicies);
  return newPolicies;
}

/**
 * Import policies from uploaded file (mock function)
 * Returns the imported policies
 */
export function importPoliciesFromFile(_file: File): Policy[] {
  // In a real implementation, this would parse the CSV/Excel file
  // For demo purposes, we generate mock policies based on the file
  // The file parameter is prefixed with _ to indicate it's intentionally unused in this mock
  const now = new Date();
  const newPolicies: Policy[] = [
    {
      id: `policy-file-${Date.now()}-1`,
      name: "Acme Construction, Inc.",
      policyNumber: "WC-123456",
      effectiveFrom: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 0 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 72500,
      classCodes: ["5606", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Construction",
      primaryState: "CA",
      additionalStates: ["NV", "OR"],
    },
    {
      id: `policy-file-${Date.now()}-2`,
      name: "BrightBuild Renovations, LLC",
      policyNumber: "WC-654321",
      effectiveFrom: new Date(now.getTime() - 330 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 48500,
      classCodes: ["5645"],
      broker: "Premier Risk Partners",
      industry: "Construction",
      primaryState: "CA",
    },
    {
      id: `policy-file-${Date.now()}-3`,
      name: "Keystone Concrete & Foundation",
      policyNumber: "WC-789012",
      effectiveFrom: new Date(now.getTime() - 340 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 125000,
      classCodes: ["5213", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Concrete Contracting",
      primaryState: "CA",
    },
  ];

  // Add policies to the array
  policies.push(...newPolicies);
  return newPolicies;
}

/**
 * Create a new audit for a policy
 * Initializes timeline with 'Audit triggered' as DONE; "Outreach sent" stays PENDING
 * until markKickoffSent stamps it after the actual notification letter goes out.
 */
export function createAudit(policyId: string, auditType: AuditType = "VIRTUAL"): Audit {
  const policy = getPolicyById(policyId);
  if (!policy) {
    throw new Error(`Policy with id ${policyId} not found`);
  }

  const now = new Date();
  const triggeredAt = now.toISOString();
  const dueDate = calculateAuditDueDate(policy);
  
  // Generate a unique audit ID
  const auditId = `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Create initial timeline steps
  const steps: AuditStep[] = [
    {
      id: `${auditId}-step-1`,
      label: "Audit triggered",
      icon: "pas",
      timestamp: triggeredAt,
      status: "DONE",
    },
    {
      id: `${auditId}-step-2`,
      label: "Outreach sent to insured",
      icon: "email",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-3`,
      label: "Payroll data ingested",
      icon: "payroll",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-4`,
      label: "Documents received",
      icon: "docs",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-5`,
      label: "Virtual audit scheduled",
      icon: "calendar",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-6`,
      label: "Audit under review",
      icon: "review",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-7`,
      label: "Audit finalized",
      icon: "finalized",
      timestamp: "",
      status: "PENDING",
    },
  ];

  // Determine default auditor (for demo purposes)
  const auditors = ["Jane Doe", "John Smith"];
  const assignedAuditor = auditors[Math.floor(Math.random() * auditors.length)];

  // Create the audit. Status defaults to NOT_STARTED — the audit isn't
  // actually "in progress" until records arrive from the insured. Sending
  // the audit notification letter (markKickoffSent) only stamps the timeline
  // step, not the overall status. See markKickoffSent for the rationale.
  const newAudit: Audit = {
    id: auditId,
    policyId: policyId,
    type: auditType,
    status: "NOT_STARTED",
    triggeredAt: triggeredAt,
    dueDate: dueDate,
    assignedAuditor: assignedAuditor,
    predictedChangePercent: Math.floor(Math.random() * 15) + 5, // Random between 5-20%
    volatility: (["LOW", "MEDIUM", "HIGH"] as const)[Math.floor(Math.random() * 3)],
    steps: steps,
  };

  // Add to audits array (const arrays are still mutable)
  audits.push(newAudit);

  return newAudit;
}

/**
 * Upload a meeting recording (file or link) and process it
 * Returns the created document and any new AI suggestions generated
 */
export function uploadMeetingRecording(
  auditId: string,
  fileOrLink: File | string
): { document: Document; newSuggestions: AISuggestion[] } {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const isLink = typeof fileOrLink === "string";

  const newDocument: Document = {
    id: docId,
    auditId: auditId,
    type: "MEETING_RECORDING",
    name: isLink
      ? "Meeting Recording (Link)"
      : `Meeting Recording - ${(fileOrLink as File).name}`,
    status: "PARSED", // Immediately parsed after processing
    url: isLink ? fileOrLink : undefined,
  };

  documents.push(newDocument);

  // Update timeline steps when meeting recording is uploaded
  updateAuditTimeline(auditId);

  // Check if all documents are uploaded and generate findings
  // This will generate findings if all required documents are now parsed
  checkAndGenerateFindings(auditId);

  // Return empty suggestions array - findings will be generated by checkAndGenerateFindings
  return { document: newDocument, newSuggestions: [] };
}

/**
 * Upload a document (file or link) for a specific document type
 * Updates existing document if found, otherwise creates new one
 */
export function uploadDocument(
  auditId: string,
  documentType: DocumentType,
  fileOrLink: File | string
): Document {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  const isLink = typeof fileOrLink === "string";
  const fileName = isLink ? "Document Link" : (fileOrLink as File).name;

  // Check if document of this type already exists
  const existingDoc = documents.find(
    (doc) => doc.auditId === auditId && doc.type === documentType
  );

  let document: Document;
  if (existingDoc) {
    // Update existing document
    existingDoc.name = fileName;
    existingDoc.status = "RECEIVED";
    existingDoc.url = isLink ? fileOrLink : undefined;
    document = existingDoc;
  } else {
    // Create new document
    const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newDocument: Document = {
      id: docId,
      auditId: auditId,
      type: documentType,
      name: fileName,
      status: "RECEIVED",
      url: isLink ? fileOrLink : undefined,
    };

    documents.push(newDocument);
    document = newDocument;
  }

  // Update timeline steps when document is received
  updateAuditTimeline(auditId);

  return document;
}

/**
 * Mark virtual audit scheduled step as done
 * This is called when a meeting is scheduled (Zoom/Teams)
 */
export function markVirtualAuditScheduled(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const virtualAuditStep = audit.steps.find((step) => step.label === "Virtual audit scheduled");
  if (virtualAuditStep && virtualAuditStep.status === "PENDING") {
    virtualAuditStep.status = "DONE";
    virtualAuditStep.timestamp = new Date().toISOString();
  }
}

/**
 * Update audit timeline steps based on document status
 */
function updateAuditTimeline(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const auditDocuments = getDocumentsByAuditId(auditId);
  const now = new Date().toISOString();

  // Check if payroll is uploaded and parsed
  const payrollDoc = auditDocuments.find((d) => d.type === "PAYROLL");
  if (payrollDoc && payrollDoc.status === "PARSED") {
    const payrollStep = audit.steps.find((step) => step.label === "Payroll data ingested");
    if (payrollStep && payrollStep.status === "PENDING") {
      payrollStep.status = "DONE";
      payrollStep.timestamp = now;
    }
  }

  // Check if all required documents (PAYROLL, SUBS, COI) are received
  const requiredDocTypes: DocumentType[] = ["PAYROLL", "SUBS", "COI"];
  const allDocsReceived = requiredDocTypes.every((type) => {
    const doc = auditDocuments.find((d) => d.type === type);
    return doc && (doc.status === "RECEIVED" || doc.status === "PARSED");
  });
  
  if (allDocsReceived) {
    const docsReceivedStep = audit.steps.find((step) => step.label === "Documents received");
    if (docsReceivedStep && docsReceivedStep.status === "PENDING") {
      docsReceivedStep.status = "DONE";
      docsReceivedStep.timestamp = now;
    }
  }

  // Check if meeting recording is uploaded
  const meetingRecordingDoc = auditDocuments.find((d) => d.type === "MEETING_RECORDING");
  if (meetingRecordingDoc && (meetingRecordingDoc.status === "RECEIVED" || meetingRecordingDoc.status === "PARSED")) {
    const virtualAuditStep = audit.steps.find((step) => step.label === "Virtual audit scheduled");
    if (virtualAuditStep && virtualAuditStep.status === "PENDING") {
      virtualAuditStep.status = "DONE";
      virtualAuditStep.timestamp = now;
    }
  }
}

/**
 * Connect to a payroll system and ingest data
 * Creates a payroll document and processes it automatically
 */
export function connectPayrollSystem(auditId: string, systemName: string): Document {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  // Check if payroll document already exists
  const existingPayrollDoc = documents.find(
    (doc) => doc.auditId === auditId && doc.type === "PAYROLL"
  );

  let payrollDoc: Document;
  if (existingPayrollDoc) {
    // Update existing document
    existingPayrollDoc.name = `${systemName} Payroll Integration`;
    existingPayrollDoc.status = "PARSED"; // Immediately parsed after integration
    payrollDoc = existingPayrollDoc;
  } else {
    // Create new document
    const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    payrollDoc = {
      id: docId,
      auditId: auditId,
      type: "PAYROLL",
      name: `${systemName} Payroll Integration`,
      status: "PARSED", // Immediately parsed after integration
    };
    documents.push(payrollDoc);
  }

  // Update timeline steps
  updateAuditTimeline(auditId);
  
  // Check if all documents are uploaded and generate findings
  checkAndGenerateFindings(auditId);
  
  return payrollDoc;
}

/**
 * Process a received document (simulate parsing)
 * Updates document status to PARSED
 */
export function processDocument(documentId: string): Document {
  const document = documents.find((doc) => doc.id === documentId);
  if (!document) {
    throw new Error(`Document with id ${documentId} not found`);
  }

  document.status = "PARSED";
  
  // Update timeline steps
  updateAuditTimeline(document.auditId);
  
  // Check if all documents are uploaded and generate findings
  checkAndGenerateFindings(document.auditId);
  
  return document;
}

/**
 * Check if all required documents are uploaded and generate AI findings
 */
function checkAndGenerateFindings(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const auditDocuments = getDocumentsByAuditId(auditId);
  const policy = getPolicyById(audit.policyId);
  if (!policy) return;

  // Required documents: PAYROLL, SUBS, COI, MEETING_RECORDING
  const requiredTypes: DocumentType[] = ["PAYROLL", "SUBS", "COI", "MEETING_RECORDING"];
  const hasAllDocuments = requiredTypes.every((type) => {
    const doc = auditDocuments.find((d) => d.type === type);
    return doc && doc.status === "PARSED";
  });

  // Only generate findings if all documents are parsed and we don't already have findings
  const existingSuggestions = getAISuggestionsByAuditId(auditId);
  if (hasAllDocuments && existingSuggestions.length === 0) {
    generateAuditFindings(auditId);
  }
}

/**
 * Generate AI findings for an audit once all documents are uploaded
 * Marks "Audit under review" as CURRENT (loading), then completes after 5 seconds
 */
function generateAuditFindings(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  // Mark "Audit under review" as CURRENT (loading state)
  const reviewStep = audit.steps.find((step) => step.label === "Audit under review");
  if (reviewStep && reviewStep.status === "PENDING") {
    reviewStep.status = "CURRENT";
  }

  // Generate comprehensive AI findings based on all uploaded documents
  const newSuggestions: AISuggestion[] = [
    {
      id: `ai-${auditId}-${Date.now()}-1`,
      auditId: auditId,
      category: "MISCLASSIFICATION",
      title: "Possible misclassification of project managers",
      description:
        "Payroll data and meeting transcript indicate project managers make regular site visits to active construction locations. Current classification uses 8810 (clerical only), but should consider reclassifying to 5606.",
      impactEstimate: "+$4,500 est. additional premium",
      impactDelta: 4500,
      accepted: false,
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 3-A",
          description: "Classification of employees based on work performed",
        },
        {
          manualType: "SCOPES",
          jurisdiction: "NCCI",
          section: "Class 5606",
          description: "Contractor classification includes project managers with field duties",
        },
      ],
    },
    {
      id: `ai-${auditId}-${Date.now()}-2`,
      auditId: auditId,
      category: "MISSING_EXPOSURE",
      title: "Uninsured roofing subcontractors",
      description:
        "Subcontractor ledger shows ~$150k in roofing subcontractor payments with no corresponding certificates of insurance on file. This represents unreported exposure.",
      impactEstimate: "High – exposure gap requires review",
      impactDelta: 3500,
      accepted: false,
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 2-D",
          description: "Subcontractor exposure must be included if uninsured",
        },
      ],
    },
    {
      id: `ai-${auditId}-${Date.now()}-3`,
      auditId: auditId,
      category: "CLAIMS_MISMATCH",
      title: "Claims data indicates class code discrepancy",
      description:
        "Claims data shows injuries occurring in construction activities, but policy shows clerical classification for these employees. Claims suggest these employees should be classified under construction class codes.",
      impactEstimate: "+$6,200 est. additional premium",
      impactDelta: 6200,
      accepted: false,
      claimIdsReferenced: ["claim-1", "claim-2", "claim-3"],
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 3-A",
          description: "Classification based on actual work performed, not job title",
        },
      ],
    },
  ];

  aiSuggestions.push(...newSuggestions);

  // Update audit with findings. Premium identified is derived live via
  // computeIdentifiedForAudit — no fixture field to write.
  audit.misclassifiedWorkers = 4;
  audit.subcontractorCoisMissing = 3;

  // After 5 seconds, mark "Audit under review" as DONE
  setTimeout(() => {
    const auditToUpdate = getAuditById(auditId);
    if (auditToUpdate) {
      const reviewStepToComplete = auditToUpdate.steps.find((step) => step.label === "Audit under review");
      if (reviewStepToComplete && reviewStepToComplete.status === "CURRENT") {
        reviewStepToComplete.status = "DONE";
        reviewStepToComplete.timestamp = new Date().toISOString();
      }
    }
  }, 5000);
}
