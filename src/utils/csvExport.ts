import type {
  AISuggestion,
  Audit,
  DisbursementBucketKey,
  DisbursementReport,
  DisbursementRow,
  Policy,
  RowMoveRecord,
} from "../types";

// ---------------------------------------------------------------------------
// Pass K.6 — full audit packet CSV
// Combines AI Review findings (with auditor status) and Subcontractor line items
// (with original AI bucket + auditor-overridden bucket if moved) into a single
// CSV. Empty cells where the column doesn't apply to a row's section.
// ---------------------------------------------------------------------------

const BUCKET_LABEL: Record<DisbursementBucketKey, string> = {
  confirmedSubs: "AI Confirmed",
  needsReview: "Needs Review",
  likelyNotASub: "Likely Not A Sub",
};

const HEADERS = [
  "section",
  "id",
  "title_or_vendor",
  "detail",
  "class_code",
  "amount_usd",
  "status",
  "original_bucket",
  "current_bucket",
  "auditor_action",
  "confidence_pct",
  "confidence_label",
  "ai_classification",
  "ai_reasoning",
  "manual_reference",
  "coi_on_file",
  "coi_expires",
  "frequency",
  "payments_count",
] as const;

type Cell = string | number | undefined | null;

function escapeCell(value: Cell): string {
  if (value === undefined || value === null) return "";
  const str = String(value);
  // RFC 4180: wrap in quotes if value contains comma, quote, or newline. Escape inner quotes.
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function rowToCsvLine(row: Record<(typeof HEADERS)[number], Cell>): string {
  return HEADERS.map((h) => escapeCell(row[h])).join(",");
}

function findOriginalBucket(
  fixture: DisbursementReport,
  rowId: string,
): DisbursementBucketKey | null {
  if (fixture.buckets.confirmedSubs.rows.some((r) => r.id === rowId)) return "confirmedSubs";
  if (fixture.buckets.needsReview.rows.some((r) => r.id === rowId)) return "needsReview";
  if (fixture.buckets.likelyNotASub.rows.some((r) => r.id === rowId)) return "likelyNotASub";
  return null;
}

export interface AuditPacketCsvInput {
  audit: Audit;
  policy: Policy;
  suggestions: AISuggestion[];
  acceptedIds: Set<string>;
  editedTitles?: Map<string, string>;
  enteredImpacts?: Map<string, number>;
  disbursementReport?: DisbursementReport | null;
  subMoves?: Map<string, RowMoveRecord>;
}

export interface AuditPacketCsvResult {
  csv: string;
  filename: string;
  rowCounts: {
    aiFindings: number;
    subRows: number;
    total: number;
  };
}

export function buildAuditPacketCsv(input: AuditPacketCsvInput): AuditPacketCsvResult {
  const {
    audit,
    policy,
    suggestions,
    acceptedIds,
    editedTitles,
    enteredImpacts,
    disbursementReport,
    subMoves,
  } = input;

  const lines: string[] = [HEADERS.join(",")];

  // --- AI Review findings ---------------------------------------------------
  suggestions.forEach((s) => {
    const accepted = acceptedIds.has(s.id);
    const enteredImpact = enteredImpacts?.get(s.id);
    const editedTitle = editedTitles?.get(s.id);
    const finalAmount = accepted && enteredImpact !== undefined && enteredImpact > 0
      ? enteredImpact
      : (s.suggestedImpact ?? s.impactDelta ?? 0);
    const classCode = s.manualRefs?.[0]?.section ?? "";
    const manualRef = (s.manualRefs ?? [])
      .map((r) => `${r.manualType} ${r.jurisdiction} ${r.section}`)
      .join("; ");

    lines.push(
      rowToCsvLine({
        section: "AI Review Finding",
        id: s.id,
        title_or_vendor: editedTitle ?? s.title,
        detail: s.description?.replace(/\s+/g, " ").trim() ?? "",
        class_code: classCode,
        amount_usd: finalAmount,
        status: accepted ? "Accepted" : "Pending",
        original_bucket: "",
        current_bucket: "",
        auditor_action: accepted ? "Accepted by auditor" : "",
        confidence_pct: s.confidence ?? "",
        confidence_label: s.confidenceLabel ?? "",
        ai_classification: s.category.replace(/_/g, " "),
        ai_reasoning: s.reasoning?.replace(/\s+/g, " ").trim() ?? "",
        manual_reference: manualRef,
        coi_on_file: "",
        coi_expires: "",
        frequency: "",
        payments_count: "",
      }),
    );
  });

  let subRowCount = 0;

  // --- Subcontractor disbursement rows -------------------------------------
  if (disbursementReport) {
    const fixtureRows: DisbursementRow[] = [
      ...disbursementReport.buckets.confirmedSubs.rows,
      ...disbursementReport.buckets.needsReview.rows,
      ...disbursementReport.buckets.likelyNotASub.rows,
    ];

    fixtureRows.forEach((row) => {
      const move = subMoves?.get(row.id);
      const originalBucketKey = findOriginalBucket(disbursementReport, row.id);
      const currentBucketKey: DisbursementBucketKey =
        move?.toBucket ?? originalBucketKey ?? "needsReview";

      const originalLabel = originalBucketKey ? BUCKET_LABEL[originalBucketKey] : "";
      const currentLabel = BUCKET_LABEL[currentBucketKey];

      let status: string;
      let auditorAction: string;
      if (move) {
        status = `Auditor moved → ${currentLabel}`;
        auditorAction = `Moved from ${originalLabel} by ${move.movedBy}`;
      } else if (currentBucketKey === "confirmedSubs") {
        status = "AI Confirmed";
        auditorAction = "";
      } else if (currentBucketKey === "needsReview") {
        status = "Pending auditor review";
        auditorAction = "";
      } else {
        status = "Likely Not A Sub";
        auditorAction = "";
      }

      lines.push(
        rowToCsvLine({
          section: "Subcontractor",
          id: row.id,
          title_or_vendor: row.vendor,
          detail: row.aiReasoning?.replace(/\s+/g, " ").trim() ?? "",
          class_code: row.suggestedClassCode ?? row.classCode ?? "",
          amount_usd: row.totalPaid,
          status,
          original_bucket: originalLabel,
          current_bucket: currentLabel,
          auditor_action: auditorAction,
          confidence_pct: row.confidence,
          confidence_label: row.confidenceLabel,
          ai_classification: row.aiClassification,
          ai_reasoning: row.aiReasoning?.replace(/\s+/g, " ").trim() ?? "",
          manual_reference: "",
          coi_on_file: row.coiOnFile === true ? "Yes" : row.coiOnFile === false ? "No" : "",
          coi_expires: row.coiExpires ?? "",
          frequency: row.frequency ?? "",
          payments_count: row.payments,
        }),
      );
      subRowCount += 1;
    });
  }

  const filename = makeFilename(policy, audit);

  return {
    csv: lines.join("\n"),
    filename,
    rowCounts: {
      aiFindings: suggestions.length,
      subRows: subRowCount,
      total: suggestions.length + subRowCount,
    },
  };
}

function makeFilename(policy: Policy, audit: Audit): string {
  const insuredSlug = policy.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const today = new Date().toISOString().slice(0, 10);
  return `${insuredSlug}_${policy.policyNumber}_${audit.id}_findings_${today}.csv`;
}

// Browser-only: trigger a CSV download for the given content.
export function triggerCsvDownload(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
