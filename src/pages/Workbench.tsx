import { useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import IconTabs from "../components/IconTabs";
import QuoteInsightCard from "../components/QuoteInsightCard";
import AIReviewTable from "../components/AIReviewTable";
import AISuggestionPanel, { PanelDecision } from "../components/AISuggestionPanel";
import AuditNotificationBanner from "../components/AuditNotificationBanner";
import AuditNotificationModal from "../components/AuditNotificationModal";
import DisbursementExtractor, { type ExtractorState } from "../components/DisbursementExtractor";
import DocumentSlot, { type DocumentSlotState } from "../components/DocumentSlot";
import ExportFindingsModal from "../components/ExportFindingsModal";
import IngestionStageLoader from "../components/IngestionStageLoader";
import OcipBadge from "../components/OcipBadge";
import PolicySummaryCard from "../components/PolicySummaryCard";
import StateExposureTable from "../components/StateExposureTable";
import DisbursementUploadCta from "../components/DisbursementUploadCta";
import ProposedAuditResultCard from "../components/ProposedAuditResultCard";
import { SuggestionStatus } from "../components/StatusSelector";
import { AISuggestion, PremiumLineItem, Reviewer, RowMoveRecord } from "../types";
import { acmeDisbursement } from "../data/acmeDisbursement";
import { calculatePremiumImpact, extractPrimaryClassCode, getNcciRate } from "../data/ncciRates";
import { useFilePicker } from "../components/FilePickerProvider";
import { getSystemLogo } from "../utils/logos";
import type { CatalogContext } from "../data/fileCatalog";
import {
  getAuditById,
  getPolicyById,
  getDocumentsByAuditId,
  getGatedSuggestions,
  sumIdentifiedImpact,
  getSuggestionDecision,
  setSuggestionDecision,
  clearSuggestionDecision,
  getClaimsByPolicyId,
  getDisbursementExtractorState,
  setDisbursementExtractorState,
  isFieldNotesUploaded,
  setFieldNotesUploaded,
} from "../services/mockDataService";

// Pass R — human-readable file size for the DocumentSlot metadata line.
function formatBytes(bytes?: number): string | undefined {
  if (!bytes) return undefined;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// Pass T — map a fixture document type to the right catalog and accept list
// so the Finder-style picker shows project-relevant filenames per slot.
function catalogContextForDocType(type?: string): CatalogContext {
  switch (type) {
    case "PAYROLL":
      return "missing-payroll";
    case "TAX":
      return "missing-tax";
    case "COI":
      return "missing-coi";
    case "SUBS":
      return "missing-subs";
    case "MEETING_RECORDING":
      return "missing-meeting";
    case "DISBURSEMENT_REPORT":
      return "disbursement";
    case "FIELD_NOTES":
      return "field-notes";
    default:
      return "missing-doc";
  }
}

function acceptForDocType(type?: string): string[] | undefined {
  switch (type) {
    case "PAYROLL":
    case "TAX":
      return [".pdf", ".csv", ".xlsx", ".xls"];
    case "COI":
      return [".pdf", ".zip"];
    case "SUBS":
      return [".pdf", ".csv", ".xlsx", ".xls", ".zip"];
    case "MEETING_RECORDING":
      return [".mp4", ".m4a", ".wav", ".txt", ".pdf"];
    default:
      return undefined;
  }
}

const DISBURSEMENT_STAGES = [
  "Connecting to QuickBooks…",
  "Pulling cash-disbursements / check register…",
  "Matching vendors & checking COIs…",
  "Categorizing by confidence…",
];

// Payroll auto-sync (ADP) — the payroll register pulls from the carrier's
// payroll processor, separate from the accounting/AP check register above.
const PAYROLL_STAGES = [
  "Connecting to ADP…",
  "Pulling payroll register…",
  "Mapping wages to class codes…",
];

const FIELD_NOTES_STAGES = [
  "Parsing notes…",
  "Extracting crew observations…",
  "Cross-referencing payroll roster…",
  "Generating findings…",
];

export default function Workbench() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const { pickFiles } = useFilePicker();
  const documents = audit ? getDocumentsByAuditId(audit.id) : [];
  const claims = policy ? getClaimsByPolicyId(policy.id) : [];

  const isFieldAudit = audit?.type === "FIELD";
  const isNotStarted = audit?.status === "NOT_STARTED";

  const [activeTab, setActiveTab] = useState<string>("ai-review");
  // Payroll auto-sync from ADP — manual trigger, mirrors the check-register
  // sync but for the payroll processor. "loaded" means the register is in.
  const [payrollSyncPhase, setPayrollSyncPhase] = useState<"empty" | "loading" | "loaded">("empty");
  // Pass Q / R — ad-hoc documents the auditor uploads (any type). Cosmetic for
  // demo: file is read for its name only, no parsing. Lives in component state
  // so it resets on reload.
  type ExtraDoc = { id: string; name: string; type: string; status: "RECEIVED" | "PARSED"; receivedAt: string; sizeBytes: number };
  const [extraDocs, setExtraDocs] = useState<ExtraDoc[]>([]);
  // Pass R — drag-and-drop overlay state.
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const dragCounter = useRef(0);

  // Pass S — accepts an array so the native picker (multi-select) and drag-drop
  // (multiple files at once) can both go through one code path.
  const addExtraDocs = (files: File[]) => {
    if (files.length === 0) return;
    const baseTs = Date.now();
    const newDocs: ExtraDoc[] = files.map((file, idx) => {
      const lower = file.name.toLowerCase();
      const inferredType = lower.includes("payroll")
        ? "PAYROLL"
        : lower.includes("coi") || lower.includes("certificate")
          ? "COI"
          : lower.includes("sub")
            ? "SUBS"
            : lower.includes("941") || lower.includes("tax")
              ? "TAX"
              : "DOCUMENT";
      return {
        id: `extra-${baseTs}-${idx}`,
        name: file.name,
        type: inferredType,
        status: "RECEIVED" as const,
        receivedAt: "Just now",
        sizeBytes: file.size || 250_000,
      };
    });
    setExtraDocs((prev) => [...prev, ...newDocs]);
    const newIds = new Set(newDocs.map((d) => d.id));
    setTimeout(() => {
      setExtraDocs((prev) => prev.map((d) => (newIds.has(d.id) ? { ...d, status: "PARSED" } : d)));
    }, 2000);
  };

  // Pass T — opens the in-app Finder-style chooser populated with the
  // generic "documents" catalog (mix of payroll, COIs, field summaries).
  // Multi-select via Cmd-click / Shift-click.
  const handlePickExtraDocs = async () => {
    const files = await pickFiles({
      context: "documents",
      auditId: audit?.id,
      multiple: true,
    });
    addExtraDocs(files);
  };

  // Pass R — overrides for fixture docs that the user "uploaded for" via the
  // missing-row Upload button. Lets the slot flip from missing → parsing →
  // parsed without mutating the global fixture.
  type DocOverride = { state: DocumentSlotState; metadata?: { receivedAt: string; size: string; source: string } };
  const [docOverrides, setDocOverrides] = useState<Map<string, DocOverride>>(new Map());
  const handleUploadForMissingDoc = async (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    const context = catalogContextForDocType(doc?.type);
    const accept = acceptForDocType(doc?.type);
    const files = await pickFiles({
      context,
      auditId: audit?.id,
      multiple: true,
      accept,
    });
    if (files.length === 0) return;
    const file = files[0];
    setDocOverrides((prev) => new Map(prev).set(docId, { state: "parsing" }));
    setTimeout(() => {
      const sizeKB = file.size ? `${Math.round(file.size / 1024)} KB` : "245 KB";
      setDocOverrides((prev) =>
        new Map(prev).set(docId, {
          state: "parsed",
          metadata: { receivedAt: "Just now", size: sizeKB, source: "uploaded by JD" },
        }),
      );
    }, 2000);
  };

  // Pass R / S — drag-and-drop file router. Tries to match each dropped file to
  // a known empty slot (disbursement, field notes); falls through to extraDocs.
  // Defined as a closure that reads fresh state values at call time.
  const handleDroppedFiles = (files: File[]) => {
    if (files.length === 0) return;
    const extras: File[] = [];
    let consumedDisbursement = false;
    let consumedFieldNotes = false;
    for (const file of files) {
      const lower = file.name.toLowerCase();
      if (
        !consumedDisbursement &&
        audit?.id === "audit-1" &&
        extractorState === "empty" &&
        (lower.includes("payroll") || lower.includes("disbursement"))
      ) {
        consumedDisbursement = true;
        handleStartDisbursementExtraction();
        continue;
      }
      if (
        !consumedFieldNotes &&
        fieldNotesPhase === "empty" &&
        (lower.includes("field") || lower.includes("notes"))
      ) {
        consumedFieldNotes = true;
        handleStartFieldNotesUpload();
        continue;
      }
      extras.push(file);
    }
    addExtraDocs(extras);
  };
  // Pass E / P / R — field notes upload state. Module-level "uploaded" flag
  // survives navigation; local "phase" drives the 8s ingestion animation in
  // the Documents tab.
  const [fieldNotesUploaded, setFieldNotesUploadedLocal] = useState<boolean>(() =>
    audit ? isFieldNotesUploaded(audit.id) : false,
  );
  const [fieldNotesPhase, setFieldNotesPhase] = useState<"empty" | "loading" | "loaded">(() =>
    audit && isFieldNotesUploaded(audit.id) ? "loaded" : "empty",
  );
  // Pass T — Finder-lookalike picker showing per-audit field-notes catalog.
  // Multi-select allowed; we only consume the first pick for the loader.
  const handleStartFieldNotesUpload = async () => {
    const files = await pickFiles({
      context: "field-notes",
      auditId: audit?.id,
      multiple: true,
      accept: [".pdf", ".doc", ".docx", ".txt", ".zip"],
    });
    if (files.length === 0) return;
    setFieldNotesPhase("loading");
  };
  const handleFieldNotesLoaderComplete = () => {
    if (audit) setFieldNotesUploaded(audit.id, true);
    setFieldNotesUploadedLocal(true);
    setFieldNotesPhase("loaded");
  };
  // Pass D — NOT_STARTED audits start with the kickoff notification UI.
  const [notificationSent, setNotificationSent] = useState<{ at: string; channels: string[] } | null>(null);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  // Pass F — export findings modal
  const [exportModalOpen, setExportModalOpen] = useState(false);
  // Pass O / P — disbursement extractor state is module-level (mockDataService)
  // so it survives navigation between Workbench and AuditOverview. The local
  // mirror just triggers re-renders when the user uploads.
  const [extractorState, setExtractorStateLocal] = useState<ExtractorState>(() =>
    audit ? getDisbursementExtractorState(audit.id) : "empty",
  );
  const updateExtractorState = (next: ExtractorState) => {
    if (audit) setDisbursementExtractorState(audit.id, next);
    setExtractorStateLocal(next);
  };
  const handleStartDisbursementExtraction = async () => {
    const files = await pickFiles({
      context: "disbursement",
      auditId: audit?.id,
      multiple: true,
      accept: [".pdf", ".csv", ".xlsx", ".xls"],
    });
    if (files.length === 0) return;
    updateExtractorState("loading");
    setActiveTab("subcontractors"); // auto-navigate so the user watches the animation play
  };
  // Pass AF (#6) — ADP auto-sync path: no file picker. The payroll/disbursement
  // register pulls straight from the payroll integration, so the auditor never
  // handles a file. Directly kicks off the ingest animation.
  const handleSyncDisbursementFromAdp = () => {
    updateExtractorState("loading");
    setActiveTab("subcontractors"); // auto-navigate so the user watches the animation play
  };
  const handleGoToDocuments = () => setActiveTab("documents");
  // Pass AC — single source for the gated suggestion set (NOT_STARTED → none;
  // FIELD audits gate on field-notes upload). The local fieldNotesUploaded
  // state (line ~225) stays as a re-render trigger; getGatedSuggestions reads
  // fresh module state on each render so the Workbench wedge and read-only KPIs
  // can't diverge.
  const suggestions = getGatedSuggestions(audit?.id ?? "");
  // Pass AD — hydrate accept/dismiss from the persisted service decisions so
  // they survive navigation (and reach the final report). Decisions are written
  // back in the accept/dismiss/manual handlers below.
  const [acceptedMap, setAcceptedMap] = useState<Map<string, PanelDecision>>(() => {
    const m = new Map<string, PanelDecision>();
    for (const s of getGatedSuggestions(audit?.id ?? "")) {
      const d = getSuggestionDecision(s.id);
      if (d?.status === "accepted") {
        m.set(s.id, {
          enteredImpact: d.enteredImpact ?? 0,
          reviewedAt: d.reviewedAt ?? new Date().toISOString(),
          reviewedBy: audit?.assignedAuditor ?? "Auditor",
          editedTitle: d.editedTitle,
        });
      }
    }
    return m;
  });
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const s of getGatedSuggestions(audit?.id ?? "")) {
      if (getSuggestionDecision(s.id)?.status === "dismissed") set.add(s.id);
    }
    return set;
  });
  const [assignedMap, setAssignedMap] = useState<Map<string, Reviewer>>(new Map());
  const [manualInProgressIds, setManualInProgressIds] = useState<Set<string>>(new Set());
  const [manualPendingIds, setManualPendingIds] = useState<Set<string>>(new Set());
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  // Pass H — sub move records lifted from DisbursementExtractor so the Proposed
  // Audit Result card can sum across tabs.
  const [subMoves, setSubMoves] = useState<Map<string, RowMoveRecord>>(new Map());
  const handleAddSubMove = (record: RowMoveRecord) => {
    setSubMoves((prev) => {
      const next = new Map(prev);
      next.set(record.rowId, record);
      return next;
    });
  };
  const handleClearSubMoves = () => setSubMoves(new Map());

  const handleAssign = (suggestionId: string, reviewer: Reviewer | null) => {
    setAssignedMap((prev) => {
      const next = new Map(prev);
      if (reviewer) next.set(suggestionId, reviewer);
      else next.delete(suggestionId);
      return next;
    });
  };

  const removeFromSet = (id: string) => (prev: Set<string>) => {
    if (!prev.has(id)) return prev;
    const s = new Set(prev);
    s.delete(id);
    return s;
  };

  const handleSetManualStatus = (suggestionId: string, next: SuggestionStatus) => {
    // Clear final-decision state (local + persisted) — moving to pending /
    // in-progress un-confirms the finding so it no longer bills on the report.
    clearSuggestionDecision(suggestionId);
    setAcceptedMap((prev) => {
      if (!prev.has(suggestionId)) return prev;
      const m = new Map(prev);
      m.delete(suggestionId);
      return m;
    });
    setDismissedIds(removeFromSet(suggestionId));
    if (next === "in-progress") {
      setManualInProgressIds((prev) => new Set(prev).add(suggestionId));
      setManualPendingIds(removeFromSet(suggestionId));
    } else if (next === "pending") {
      setManualPendingIds((prev) => new Set(prev).add(suggestionId));
      setManualInProgressIds(removeFromSet(suggestionId));
    }
    // accepted/dismissed should not reach here (handled by buttons)
  };

  const resolveStatus = (s: AISuggestion): SuggestionStatus => {
    if (acceptedMap.has(s.id)) return "accepted";
    if (dismissedIds.has(s.id)) return "dismissed";
    if (manualPendingIds.has(s.id)) return "pending";
    if (manualInProgressIds.has(s.id)) return "in-progress";
    if ((s.notes?.length ?? 0) > 0) return "in-progress";
    return "pending";
  };

  if (!audit || !policy) {
    return (
      <div className="text-center py-12">
        <p className="text-body text-text-muted">Audit not found</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "MEDICAL_ONLY":
        return "bg-blue-100 text-blue-800";
      case "LOST_TIME":
        return "bg-orange-100 text-orange-800";
      case "PERM_PARTIAL":
        return "bg-red-100 text-red-800";
      case "PERM_TOTAL":
        return "bg-red-200 text-red-900";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case "FROI":
        return "bg-green-100 text-green-800";
      case "SROI":
        return "bg-purple-100 text-purple-800";
      case "INTERNAL":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleAcceptFromPanel = (suggestionId: string, decision: PanelDecision) => {
    setAcceptedMap((prev) => {
      const next = new Map(prev);
      next.set(suggestionId, decision);
      return next;
    });
    setDismissedIds(removeFromSet(suggestionId));
    setManualInProgressIds(removeFromSet(suggestionId));
    setManualPendingIds(removeFromSet(suggestionId));
    setSelectedSuggestionId(null);
    // Pass AD — persist so the final report can itemize + bill this finding.
    setSuggestionDecision(suggestionId, {
      status: "accepted",
      enteredImpact: decision.enteredImpact,
      editedTitle: decision.editedTitle,
      reviewedAt: decision.reviewedAt,
    });
  };

  const handleDismissFromPanel = (suggestionId: string) => {
    setAcceptedMap((prev) => {
      if (!prev.has(suggestionId)) return prev;
      const next = new Map(prev);
      next.delete(suggestionId);
      return next;
    });
    setDismissedIds((prev) => new Set(prev).add(suggestionId));
    setManualInProgressIds(removeFromSet(suggestionId));
    setManualPendingIds(removeFromSet(suggestionId));
    setSelectedSuggestionId(null);
    // Pass AD — persist the dismissal so the report shows it as reviewed-out.
    setSuggestionDecision(suggestionId, { status: "dismissed" });
  };

  const enteredImpacts = new Map(
    Array.from(acceptedMap.entries()).map(([id, data]) => [id, data.enteredImpact])
  );
  const reviewedAtMap = new Map(
    Array.from(acceptedMap.entries()).map(([id, data]) => [id, data.reviewedAt])
  );
  const editedTitles = new Map(
    Array.from(acceptedMap.entries())
      .filter(([, data]) => !!data.editedTitle)
      .map(([id, data]) => [id, data.editedTitle as string])
  );

  const originalPremium = policy.writtenPremium;

  // Pass H — assemble PremiumLineItems from every premium-producing tab.
  // AI Review: each accepted suggestion → one item (uses auditor-entered impact when present).
  // Subcontractors: each manual move INTO AI Confirmed where the row had no COI → one item.
  const aiReviewLineItems: PremiumLineItem[] = suggestions
    .filter((s) => acceptedMap.has(s.id))
    .map((s) => {
      const data = acceptedMap.get(s.id);
      const amount = data && data.enteredImpact > 0 ? data.enteredImpact : s.impactDelta;
      return {
        id: `ai-${s.id}`,
        source: "ai-review" as const,
        title: (data && data.editedTitle) || s.title,
        amount,
      };
    });

  const subLineItems: PremiumLineItem[] = (() => {
    if (audit.id !== "audit-1") return [];
    // Pass P — sub wedge math is gated on extractor state. Before extraction
    // runs, there are no sub findings to surface in the wedge.
    if (extractorState !== "loaded") return [];
    // Build a fixture row lookup
    const rowIdx = new Map<string, (typeof acmeDisbursement.buckets.confirmedSubs.rows)[number]>();
    acmeDisbursement.buckets.confirmedSubs.rows.forEach((r) => rowIdx.set(r.id, r));
    acmeDisbursement.buckets.needsReview.rows.forEach((r) => rowIdx.set(r.id, r));
    acmeDisbursement.buckets.likelyNotASub.rows.forEach((r) => rowIdx.set(r.id, r));

    const items: PremiumLineItem[] = [];
    subMoves.forEach((move, rowId) => {
      if (move.toBucket !== "confirmedSubs") return;
      const row = rowIdx.get(rowId);
      if (!row || row.coiOnFile === true) return;       // skip rows with COI already on file
      const classCode = extractPrimaryClassCode(row.suggestedClassCode);
      const rate = getNcciRate(classCode);
      const amount = calculatePremiumImpact(row.totalPaid, classCode);
      items.push({
        id: `sub-${rowId}`,
        source: "subcontractors" as const,
        title: row.vendor,
        detail: `${rate.code} ${rate.description} · no COI`,
        amount,
      });
    });
    return items;
  })();

  // Pass I.3 — Identified / Confirmed / Pending aggregates for ProposedAuditResultCard.
  // Confirmed = what auditor accepted. Identified = wedge AI surfaced (confirmed + still-pending).
  const aiReviewConfirmedTotal = aiReviewLineItems.reduce((s, i) => s + i.amount, 0);
  const aiReviewConfirmedCount = aiReviewLineItems.length;
  const aiReviewIdentifiedTotal = sumIdentifiedImpact(suggestions);
  const aiReviewIdentifiedCount = suggestions.length;

  const subConfirmedTotal = subLineItems.reduce((s, i) => s + i.amount, 0);
  const subConfirmedCount = subLineItems.length;
  // Pending = needsReview rows without COI that the auditor has not yet acted on.
  // Pass P — also gated on extractor state: before extraction, no sub pending.
  const subPending = (() => {
    if (audit.id !== "audit-1" || extractorState !== "loaded") return { total: 0, count: 0 };
    const movedIds = new Set(subMoves.keys());
    const pendingRows = acmeDisbursement.buckets.needsReview.rows.filter(
      (r) => !movedIds.has(r.id) && r.coiOnFile !== true,
    );
    const total = pendingRows.reduce(
      (s, r) => s + calculatePremiumImpact(r.totalPaid, extractPrimaryClassCode(r.suggestedClassCode)),
      0,
    );
    return { total, count: pendingRows.length };
  })();

  const identifiedTotal = aiReviewIdentifiedTotal + subConfirmedTotal + subPending.total;
  const confirmedTotal = aiReviewConfirmedTotal + subConfirmedTotal;
  const identifiedCount = aiReviewIdentifiedCount + subConfirmedCount + subPending.count;
  const confirmedCount = aiReviewConfirmedCount + subConfirmedCount;

  const tabs = [
    {
      id: "ai-review",
      label: "AI Review",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          {/* Pass I.2 / O — Umbrella row: single entry pointing to the Subcontractors tab.
              Renders only after the disbursement report has been ingested in Documents,
              so AI Review never claims findings that aren't yet extracted. */}
          {audit.id === "audit-1" && extractorState === "loaded" && (subPending.count > 0 || subConfirmedCount > 0) && (
            <button
              type="button"
              onClick={() => setActiveTab("subcontractors")}
              className="w-full text-left bg-primary/5 hover:bg-primary/10 border border-primary/20 hover:border-primary/40 rounded-lg px-4 py-3 flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <div className="text-body font-medium text-text-primary truncate">
                    Subcontractor extraction
                  </div>
                  <div className="text-caption text-text-secondary">
                    {subPending.count} need review
                    {subConfirmedCount > 0 ? ` · ${subConfirmedCount} confirmed` : ""}
                    {" · "}
                    <span className="text-primary font-medium">+{formatCurrency(subPending.total + subConfirmedTotal)} identified</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-caption text-primary font-medium flex-shrink-0">
                <span>Open Subcontractors tab</span>
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}

          <AIReviewTable
            suggestions={suggestions}
            selectedId={selectedSuggestionId}
            acceptedIds={new Set(acceptedMap.keys())}
            dismissedIds={dismissedIds}
            enteredImpacts={enteredImpacts}
            reviewedAtMap={reviewedAtMap}
            editedTitles={editedTitles}
            assignedMap={assignedMap}
            manualInProgressIds={manualInProgressIds}
            manualPendingIds={manualPendingIds}
            onSelect={(id) => setSelectedSuggestionId(id)}
          />
        </div>
      ),
    },
    {
      id: "call-summary",
      // Pass P — single "Call Summary" tab for all audit types. Field notes
      // upload moved to Documents tab; the AI Review tab still gates findings
      // on field-notes upload for FIELD audits (e.g., Summit).
      label: "Call Summary",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      content: isFieldAudit ? (
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 text-center">
          <p className="text-body text-text-muted">
            No call recorded for this audit — site observations were captured as field notes.
          </p>
          <button
            type="button"
            onClick={handleGoToDocuments}
            className="inline-flex items-center gap-1 mt-2 text-caption text-primary hover:underline font-medium"
          >
            Open Documents to {fieldNotesUploaded ? "review field notes" : "upload field notes"}
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-h3 text-text-primary font-semibold">{policy.name}</h3>
                <p className="text-body text-text-muted mt-1">
                  Virtual audit call - {formatDateTime(audit.triggeredAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Key Highlights and Transcript */}
            <div className="space-y-6">
              {/* Key Highlights */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 className="text-h3 text-text-primary font-semibold mb-4">Key Highlights</h3>
                <ul className="space-y-2 text-body text-text-primary">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">•</span>
                    <span>
                      Project managers confirmed to make regular site visits to construction locations
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">•</span>
                    <span>
                      Approximately $150k in roofing subcontractor payments identified
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">•</span>
                    <span>
                      Company expanded into roofing services in Q3 2025
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">•</span>
                    <span>
                      Some subcontractors may not have current certificates of insurance
                    </span>
                  </li>
                </ul>
              </div>

              {/* Transcript */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 className="text-h3 text-text-primary font-semibold mb-4">Call Transcript</h3>
                <div className="space-y-4 text-body text-text-primary">
                  <div>
                    <p className="font-medium text-text-primary mb-1">Auditor:</p>
                    <p>
                      Can you tell me about the day-to-day activities of your project managers?
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary mb-1">Insured:</p>
                    <p>
                      They spend about 60% of their time on construction sites, overseeing projects and
                      coordinating with subcontractors. The rest is office work.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary mb-1">Auditor:</p>
                    <p>
                      I see. And regarding your subcontractors, particularly in roofing—do you have
                      certificates of insurance for all of them?
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary mb-1">Insured:</p>
                    <p>
                      We request them, but some of the smaller roofing contractors haven't provided
                      updated COIs. We're working on collecting those.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary mb-1">Auditor:</p>
                    <p>
                      Thank you. Based on what you've shared, we may need to reclassify some employees
                      and review your subcontractor exposure. I'll follow up with specific
                      recommendations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Insights from Call */}
            <div className="space-y-4">
              <h3 className="text-h3 text-text-primary font-semibold">Insights from Call</h3>
              {suggestions.slice(0, 3).map((suggestion) => (
                <QuoteInsightCard key={suggestion.id} title={suggestion.title}>
                  <p className="text-body text-text-muted mb-2">{suggestion.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-body font-medium text-text-primary">
                      {suggestion.impactEstimate}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-text-primary rounded text-caption font-medium">
                      {suggestion.category.replace("_", " ")}
                    </span>
                  </div>
                </QuoteInsightCard>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "documents",
      label: "Documents",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      content: (
        <div
          className="relative space-y-5"
          onDragEnter={(e) => {
            e.preventDefault();
            dragCounter.current += 1;
            if (e.dataTransfer.types.includes("Files")) setIsDraggingFile(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => {
            e.preventDefault();
            dragCounter.current -= 1;
            if (dragCounter.current <= 0) {
              setIsDraggingFile(false);
              dragCounter.current = 0;
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            dragCounter.current = 0;
            setIsDraggingFile(false);
            const files = Array.from(e.dataTransfer.files ?? []);
            if (files.length) handleDroppedFiles(files);
          }}
        >
          {/* Required documents — gating the audit forward */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[11px] uppercase tracking-wider text-text-label font-medium">
                Required documents
              </h3>
            </div>
            <div className="space-y-2">
              {/* Disbursement report (Acme only) */}
              {audit.id === "audit-1" && extractorState === "loading" ? (
                <IngestionStageLoader
                  stages={DISBURSEMENT_STAGES}
                  totalDurationMs={8000}
                  onComplete={() => setExtractorStateLocal("loaded")}
                />
              ) : audit.id === "audit-1" ? (
                <DocumentSlot
                  title="Check register (cash disbursements)"
                  type="DISBURSEMENT_REPORT"
                  description={
                    extractorState === "empty"
                      ? "Acme cash-disbursements / check register, pulls automatically from QuickBooks, no upload needed"
                      : undefined
                  }
                  state={extractorState === "loaded" ? "parsed" : "empty-required"}
                  uploadLabel="Sync from QuickBooks"
                  metadata={
                    extractorState === "loaded"
                      ? { receivedAt: "Just now", size: "1.2 MB", source: "synced from QuickBooks" }
                      : undefined
                  }
                  onUpload={handleSyncDisbursementFromAdp}
                  onClick={
                    extractorState === "loaded" ? () => setActiveTab("subcontractors") : undefined
                  }
                />
              ) : null}

              {/* Field notes — required for FIELD audits, gates AI findings */}
              {isFieldAudit && fieldNotesPhase === "loading" ? (
                <IngestionStageLoader
                  stages={FIELD_NOTES_STAGES}
                  totalDurationMs={8000}
                  onComplete={handleFieldNotesLoaderComplete}
                />
              ) : isFieldAudit ? (
                <DocumentSlot
                  title="Field notes"
                  type="FIELD_NOTES"
                  description={
                    fieldNotesPhase === "empty"
                      ? "Word doc or PDF write-up from the site visit"
                      : undefined
                  }
                  state={fieldNotesPhase === "loaded" ? "parsed" : "empty-required"}
                  metadata={
                    fieldNotesPhase === "loaded"
                      ? { receivedAt: "Today", size: "84 KB", source: "uploaded by JD" }
                      : undefined
                  }
                  onUpload={handleStartFieldNotesUpload}
                />
              ) : null}

              {/* Fixture documents */}
              {documents.map((doc) => {
                const override = docOverrides.get(doc.id);
                const baseState: DocumentSlotState =
                  doc.status === "PARSED" ? "parsed" : doc.status === "MISSING" ? "missing" : "parsing";
                const state = override?.state ?? baseState;
                const metadata =
                  override?.metadata ??
                  (state === "parsed"
                    ? {
                        receivedAt: doc.receivedAt,
                        size: formatBytes(doc.sizeBytes),
                        source: doc.uploadedBy,
                      }
                    : undefined);
                return (
                  <DocumentSlot
                    key={doc.id}
                    title={doc.name}
                    type={doc.type}
                    state={state}
                    metadata={metadata}
                    onUpload={state === "missing" ? () => handleUploadForMissingDoc(doc.id) : undefined}
                    onClick={state === "parsed" ? () => setSelectedDocument(doc.id) : undefined}
                    isSelected={selectedDocument === doc.id}
                  />
                );
              })}
            </div>
          </section>

          {/* Supplementary — optional uploads, ad-hoc docs */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[11px] uppercase tracking-wider text-text-label font-medium">
                Supplementary
              </h3>
            </div>
            <div className="space-y-2">
              {/* Field notes optional for non-FIELD audits */}
              {!isFieldAudit && fieldNotesPhase === "loading" ? (
                <IngestionStageLoader
                  stages={FIELD_NOTES_STAGES}
                  totalDurationMs={8000}
                  onComplete={handleFieldNotesLoaderComplete}
                />
              ) : !isFieldAudit ? (
                <DocumentSlot
                  title="Field notes"
                  type="FIELD_NOTES"
                  description={
                    fieldNotesPhase === "empty"
                      ? "Optional: Word doc or PDF from a site visit"
                      : undefined
                  }
                  state={fieldNotesPhase === "loaded" ? "parsed" : "empty-optional"}
                  metadata={
                    fieldNotesPhase === "loaded"
                      ? { receivedAt: "Today", size: "84 KB", source: "uploaded by JD" }
                      : undefined
                  }
                  onUpload={handleStartFieldNotesUpload}
                />
              ) : null}

              {/* User-uploaded extras */}
              {extraDocs.map((doc) => (
                <DocumentSlot
                  key={doc.id}
                  title={doc.name}
                  type={doc.type}
                  state={doc.status === "PARSED" ? "parsed" : "parsing"}
                  metadata={
                    doc.status === "PARSED"
                      ? {
                          receivedAt: doc.receivedAt,
                          size: formatBytes(doc.sizeBytes),
                          source: "uploaded by JD",
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          </section>

          {/* Generic add-document affordance — opens the native file chooser
              with multi-select enabled (Pass S). */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handlePickExtraDocs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-medium text-primary border border-primary/30 hover:border-primary hover:bg-primary/5 rounded-md transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add documents
            </button>
            <span className="text-[11px] text-text-label italic">
              or drag files anywhere in this tab
            </span>
          </div>

          {selectedDocument && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-body font-semibold text-text-primary mb-2">Document Preview</h4>
              <p className="text-caption text-text-muted">
                This is a static preview of the selected document. In a real application, this would
                display the actual document content.
              </p>
            </div>
          )}

          {/* Drag-drop overlay — covers the tab content while a file is being dragged in */}
          {isDraggingFile && (
            <div className="absolute inset-0 z-10 rounded-lg border-2 border-dashed border-primary bg-primary/5 backdrop-blur-[1px] pointer-events-none flex items-center justify-center animate-[fadeIn_150ms_ease-out]">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.9A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div className="text-body font-medium text-text-primary">Drop file to upload</div>
                <div className="text-caption text-text-secondary mt-1">
                  We'll route it to the right slot based on the filename
                </div>
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "payroll",
      label: "Payroll",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          {payrollSyncPhase === "loading" ? (
            <IngestionStageLoader
              stages={PAYROLL_STAGES}
              totalDurationMs={4000}
              onComplete={() => setPayrollSyncPhase("loaded")}
            />
          ) : payrollSyncPhase === "empty" ? (
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <img src={getSystemLogo("adp")} alt="ADP" className="h-4 w-auto" />
                  <h4 className="text-body font-medium text-text-primary">ADP Payroll</h4>
                </div>
                <span className="px-2 py-1 rounded-full text-caption font-medium bg-gray-100 text-text-muted">
                  Not synced
                </span>
              </div>
              <p className="text-caption text-text-muted mb-3">
                Pulls the payroll register straight from ADP and maps wages to class codes. No spreadsheet to request from the insured.
              </p>
              <button
                type="button"
                onClick={() => setPayrollSyncPhase("loading")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-medium text-white bg-primary hover:bg-primary/90 rounded-md transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Sync from ADP
              </button>
            </div>
          ) : (
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <img src={getSystemLogo("adp")} alt="ADP" className="h-4 w-auto" />
                  <h4 className="text-body font-medium text-text-primary">ADP Payroll</h4>
                </div>
                <span className="px-2 py-1 rounded-full text-caption font-medium bg-accent-success/10 text-accent-success">
                  Synced just now
                </span>
              </div>
              <div className="space-y-1 text-caption text-text-muted">
                <p>Total Payroll: {formatCurrency(1450000)}</p>
                <p>Period: Q1-Q4 2025</p>
                <p>Class codes mapped: 5403, 5474, 5183, 5606, 8810</p>
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "subcontractors",
      label: "Subcontractors",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      content: audit.id === "audit-1" ? (
        <DisbursementExtractor
          auditId={audit.id}
          state={extractorState}
          onStateChange={updateExtractorState}
          subMoves={subMoves}
          onAddMove={handleAddSubMove}
          onClearMoves={handleClearSubMoves}
          onGoToDocuments={handleGoToDocuments}
        />
      ) : (
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-body text-text-muted">
            Disbursement extraction is not part of the current audit workflow.
          </p>
          <p className="text-caption text-text-label mt-1">
            Subs surfaced via field notes appear in the AI Review tab.
          </p>
        </div>
      ),
    },
    {
      id: "state-exposures",
      label: "State Exposures",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      content: (
        <div className="space-y-4">
          {/* Shared component — Pass AC */}
          <StateExposureTable
            exposures={audit.stateExposures}
            density="compact"
            emptyMessage="No multi-state exposure data available for this audit."
          />
        </div>
      ),
    },
    {
      id: "claims",
      label: "Claims",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          {claims.length > 0 ? (
            claims.map((claim) => (
              <div
                key={claim.id}
                className="p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-body font-semibold text-text-primary">{claim.claimNumber}</h4>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getSeverityColor(claim.severity)}`}>
                        {claim.severity.replace("_", " ")}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getSourceColor(claim.source)}`}>
                        {claim.source}
                      </span>
                    </div>
                    <p className="text-caption text-text-muted">{claim.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 text-caption">
                  <div>
                    <span className="text-text-label">Date of Injury: </span>
                    <span className="text-text-primary">{formatDate(claim.dateOfInjury)}</span>
                  </div>
                  <div>
                    <span className="text-text-label">State: </span>
                    <span className="text-text-primary">{claim.state}</span>
                  </div>
                  <div>
                    <span className="text-text-label">Class Code at Injury: </span>
                    <span className="text-text-primary">{claim.classCodeAtInjury}</span>
                  </div>
                  <div>
                    <span className="text-text-label">Job Title: </span>
                    <span className="text-text-primary">{claim.jobTitle}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-text-label">Nature: </span>
                    <span className="text-text-primary">{claim.natureOfInjury}</span>
                    <span className="text-text-muted mx-1">•</span>
                    <span className="text-text-label">Cause: </span>
                    <span className="text-text-primary">{claim.causeOfInjury}</span>
                    <span className="text-text-muted mx-1">•</span>
                    <span className="text-text-label">Body Part: </span>
                    <span className="text-text-primary">{claim.partOfBody}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-body text-text-muted">No claims data available for this policy.</p>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-h1 text-text-primary font-semibold">Auditor Workbench</h1>
              {audit.isOcipProject && <OcipBadge projectName={audit.ocipProjectName} />}
            </div>
            <p className="mt-1 text-body text-text-muted">
              {policy.policyNumber} - {policy.name}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Pass F — Export findings (hidden for NOT_STARTED audits with no findings) */}
            {!isNotStarted && suggestions.length > 0 && (
              <button
                type="button"
                onClick={() => setExportModalOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 hover:border-primary/40 hover:bg-primary/5 text-caption font-medium text-text-primary rounded-md transition-colors"
              >
                <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export findings
              </button>
            )}
            {/* Pass Z — Generate final audit report. Surfaces once findings
                are available (NOT_STARTED audits don't have anything to report
                on yet). For Acme (audit-1) it also stays hidden until the
                disbursement report is ingested — you can't finalize before the
                subcontractor findings are in. */}
            {!isNotStarted && suggestions.length > 0 && !(audit.id === "audit-1" && extractorState !== "loaded") && (
              <button
                type="button"
                onClick={() => navigate(`/audit/${audit.id}/report`)}
                className="inline-flex items-center gap-2 px-3 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Generate audit report
              </button>
            )}
          </div>
        </div>

        {/* Pass D — Audit notification banner: appears only for NOT_STARTED audits */}
        {isNotStarted && (
          <AuditNotificationBanner
            sent={!!notificationSent}
            sentAt={notificationSent?.at}
            channels={notificationSent?.channels}
            onReview={() => setNotificationModalOpen(true)}
          />
        )}

        {/* Pass P / AC — Disbursement upload CTA banner for Acme until extraction
            has been run. Action switches the active tab to Documents (upload card). */}
        {audit.id === "audit-1" && !isNotStarted && extractorState === "empty" && (
          <DisbursementUploadCta
            description="AI will surface subcontractor findings once the check register syncs from QuickBooks."
            ctaLabel="Go to Documents"
            onCta={handleGoToDocuments}
          />
        )}

        {/* Pass I.4 — Header banner: AI wedge headline, always visible across tabs */}
        {!isNotStarted && identifiedTotal > 0 && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5 flex items-center gap-3 flex-wrap">
            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center" aria-hidden="true">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-caption text-text-secondary uppercase tracking-wider">AI identified</span>
              <span
                key={identifiedTotal}
                className="text-h3 font-bold tabular-nums text-primary animate-[countBounce_350ms_ease-out]"
              >
                +{formatCurrency(identifiedTotal)}
              </span>
              <span className="text-caption text-text-secondary">in additional premium</span>
              <span className="text-text-label" aria-hidden="true">·</span>
              <span className="text-caption text-text-secondary">
                <span key={`fc-${identifiedCount}`} className="tabular-nums font-medium text-text-primary animate-[countBounce_350ms_ease-out]">{identifiedCount}</span> findings
              </span>
              <span className="text-text-label" aria-hidden="true">·</span>
              <span className="text-caption text-text-secondary">
                <span key={`cc-${confirmedCount}`} className={`tabular-nums font-medium animate-[countBounce_350ms_ease-out] ${confirmedCount > 0 ? "text-accent-success" : "text-text-primary"}`}>{confirmedCount}</span> confirmed
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 xl:gap-4">
        {/* Left Panel - Thinner */}
        <div className="lg:col-span-2 space-y-3">
          {/* Proposed Audit Result (top — the outcome the audit drives).
              Hidden for NOT_STARTED audits where the wedge math is meaningless until records arrive. */}
          {!isNotStarted && (
            <ProposedAuditResultCard
              writtenPremium={originalPremium}
              identifiedTotal={identifiedTotal}
              confirmedTotal={confirmedTotal}
              identifiedCount={identifiedCount}
              confirmedCount={confirmedCount}
            />
          )}

          {/* Policy Snapshot (shared component — Pass AC) */}
          <PolicySummaryCard policy={policy} variant="compact" />

          {/* Prior Audit Card — only render when audit has prior history */}
          {audit.priorAudit && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
              <h3 className="text-body font-semibold text-text-primary mb-2">Prior Audit</h3>
              <dl className="space-y-1.5 text-caption">
                <div>
                  <dt className="text-text-label">Last Audit Date</dt>
                  <dd className="text-text-primary">{audit.priorAudit.lastAuditDate}</dd>
                </div>
                <div>
                  <dt className="text-text-label">Additional Premium</dt>
                  <dd
                    className={`font-medium ${audit.priorAudit.additionalPremium > 0 ? "text-accent-warning" : audit.priorAudit.additionalPremium < 0 ? "text-accent-success" : "text-text-primary"}`}
                  >
                    {audit.priorAudit.additionalPremium > 0 ? "+" : ""}
                    {formatCurrency(audit.priorAudit.additionalPremium)}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-label">Class Code Changes</dt>
                  <dd className="text-text-primary">
                    {audit.priorAudit.classCodeChangesCount > 0
                      ? `Yes (${audit.priorAudit.classCodeChangesCount})`
                      : "None"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* Claims Summary Card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-body font-semibold text-text-primary mb-2">Claims Summary</h3>
            <dl className="space-y-1.5 text-caption">
              <div>
                <dt className="text-text-label">Total Claims</dt>
                <dd className="text-text-primary font-medium">{claims.length}</dd>
              </div>
              <div>
                <dt className="text-text-label">Lost Time Claims</dt>
                <dd className="text-text-primary font-medium">
                  {claims.filter((c) => c.severity === "LOST_TIME" || c.severity === "PERM_PARTIAL" || c.severity === "PERM_TOTAL").length}
                </dd>
              </div>
              {claims.length > 0 && (
                <div className="pt-2 border-t border-gray-200">
                  <ul className="space-y-1 text-caption text-text-muted">
                    {claims.slice(0, 2).map((claim) => (
                      <li key={claim.id} className="truncate">• {claim.description}</li>
                    ))}
                    {claims.length > 2 && (
                      <li className="text-text-label">+{claims.length - 2} more</li>
                    )}
                  </ul>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Center Panel (Proposed Audit Result moved to left sidebar in Pass H) */}
        <div className="lg:col-span-10 space-y-3 xl:space-y-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 xl:p-4">
            <IconTabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </div>

      </div>

      {/* Pass K.6 — Export findings (CSV) */}
      <ExportFindingsModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        audit={audit}
        policy={policy}
        suggestions={suggestions}
        acceptedIds={new Set(acceptedMap.keys())}
        editedTitles={editedTitles}
        enteredImpacts={enteredImpacts}
        disbursementReport={audit.id === "audit-1" ? acmeDisbursement : null}
        subMoves={subMoves}
        identifiedTotal={identifiedTotal}
        confirmedTotal={confirmedTotal}
      />

      {/* Pass D — Audit notification modal */}
      <AuditNotificationModal
        isOpen={notificationModalOpen}
        onClose={() => setNotificationModalOpen(false)}
        onSendComplete={(result) => {
          setNotificationSent({ at: result.sentAt, channels: result.channels });
          setNotificationModalOpen(false);
        }}
        audit={audit}
        policy={policy}
      />

      {/* AI Suggestion side panel (slide-in from right when a row is clicked in the AI Review tab) */}
      {selectedSuggestionId && (() => {
        const s = suggestions.find((x) => x.id === selectedSuggestionId);
        if (!s) return null;
        const accepted = acceptedMap.get(s.id);
        return (
          <AISuggestionPanel
            suggestion={s}
            isAccepted={acceptedMap.has(s.id)}
            isDismissed={dismissedIds.has(s.id)}
            decision={accepted}
            assignee={assignedMap.get(s.id) ?? null}
            status={resolveStatus(s)}
            onAssign={(reviewer) => handleAssign(s.id, reviewer)}
            onSetManualStatus={(next) => handleSetManualStatus(s.id, next)}
            onClose={() => setSelectedSuggestionId(null)}
            onAccept={(decision) => handleAcceptFromPanel(s.id, decision)}
            onDismiss={() => handleDismissFromPanel(s.id)}
            onNavigateSource={(src) => {
              if (src.href && src.href.startsWith("/")) {
                window.location.hash = src.href;
              } else if (src.href) {
                window.open(src.href, "_blank", "noopener,noreferrer");
              }
            }}
          />
        );
      })()}
    </div>
  );
}
