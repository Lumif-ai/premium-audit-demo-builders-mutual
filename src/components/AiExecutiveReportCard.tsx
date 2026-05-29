import { useMemo } from "react";
import { AISuggestion, Audit, Policy } from "../types";
import QuoteInsightCard from "./QuoteInsightCard";
import { computeIdentifiedForAudit, getClaimsByIds } from "../services/mockDataService";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function EvidenceLine({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="text-caption text-text-muted">
      <span className="text-text-label">{label}: </span>
      <span className="text-text-muted">{value}</span>
    </div>
  );
}

export default function AiExecutiveReportCard({
  policy,
  audit,
  suggestions,
}: {
  policy: Policy;
  audit: Audit;
  suggestions: AISuggestion[];
}) {
  // Pass P — sync identified premium with the live wedge so the Executive
  // Report matches the Workbench banner and Proposed card across surfaces.
  const identifiedPremium = computeIdentifiedForAudit(audit.id).total;

  const premiumDrivers = useMemo(() => {
    const sorted = [...suggestions].sort((a, b) => (b.impactDelta ?? 0) - (a.impactDelta ?? 0));
    const top = sorted.filter((s) => (s.impactDelta ?? 0) > 0).slice(0, 3);
    const topSum = top.reduce((sum, s) => sum + (s.impactDelta ?? 0), 0);
    const remainder = Math.max(0, identifiedPremium - topSum);
    return { top, topSum, remainder };
  }, [identifiedPremium, suggestions]);

  const claimsReferenced = useMemo(() => {
    const claimIds = Array.from(new Set(suggestions.flatMap((s) => s.claimIdsReferenced ?? [])));
    return claimIds.length > 0 ? getClaimsByIds(claimIds) : [];
  }, [suggestions]);

  const executiveBullets = useMemo(() => {
    const bullets: string[] = [];

    if ((audit.misclassifiedWorkers ?? 0) > 0) {
      bullets.push(
        `Misclassification risk detected: ${audit.misclassifiedWorkers} worker role(s) likely require reclassification based on payroll + call transcript.`
      );
    }

    if ((audit.subcontractorCoisMissing ?? 0) > 0) {
      bullets.push(
        `Subcontractor coverage gaps: ${audit.subcontractorCoisMissing} missing/expired COIs; potential uninsured subcontractor exposure identified from the ledger.`
      );
    }

    if (suggestions.some((s) => s.category === "CLAIMS_MISMATCH")) {
      bullets.push(
        "Claims signals inconsistent with reported class codes; injury descriptions and job titles suggest higher-hazard duties than declared."
      );
    }

    if (audit.stateExposures && audit.stateExposures.length > 0) {
      bullets.push(
        "Multi-state payroll segregation verified; exposures allocated by jurisdiction and class code for accurate rating."
      );
    }

    const highImpact = suggestions
      .filter((s) => (s.impactDelta ?? 0) > 0)
      .sort((a, b) => (b.impactDelta ?? 0) - (a.impactDelta ?? 0))[0];
    if (highImpact) {
      bullets.push(
        `Primary premium driver: ${highImpact.title} (${formatCurrency(highImpact.impactDelta)} est.).`
      );
    }

    bullets.push(
      "Recommended actions: confirm role duties for impacted employees, obtain current COIs for all subcontractors, and approve evidence-backed adjustments."
    );

    return bullets.slice(0, 8);
  }, [audit, suggestions]);

  const summarySentence = useMemo(() => {
    const findingCount = suggestions.length;
    const claimsCount = claimsReferenced.length;
    return `AI executed an end-to-end audit review across payroll, subcontractors/COIs, and claims signals, producing ${findingCount} evidence-backed finding(s) and referencing ${claimsCount} claim(s) where relevant.`;
  }, [claimsReferenced.length, suggestions.length]);

  return (
    <QuoteInsightCard title="AI Executive Audit Report">
      <div className="space-y-4">
        {/* Headline */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <p className="text-caption text-text-muted">Additional Premium Identified</p>
              <p className="text-h1 font-bold text-accent-warning">
                +{formatCurrency(identifiedPremium)}
              </p>
              <p className="text-caption text-text-muted">
                Policy {policy.policyNumber} • {policy.name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-caption text-text-muted">Written Premium</p>
              <p className="text-h2 font-semibold text-text-primary">
                {formatCurrency(policy.writtenPremium)}
              </p>
            </div>
          </div>
        </div>

        {/* Narrative */}
        <div>
          <p className="text-body text-text-primary font-medium mb-1">Executive summary</p>
          <p className="text-body text-text-muted leading-relaxed">{summarySentence}</p>
        </div>

        {/* Bullets */}
        <div>
          <p className="text-body text-text-primary font-medium mb-2">Key findings</p>
          <ul className="space-y-2 text-body text-text-muted">
            {executiveBullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Premium drivers */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-body text-text-primary font-medium">Premium drivers (AI findings)</p>
            <p className="text-caption text-text-muted">
              Top findings reconcile against identified premium
            </p>
          </div>

          <div className="space-y-3">
            {premiumDrivers.top.length === 0 ? (
              <div className="text-body text-text-muted">
                No premium-impacting findings were generated for this audit.
              </div>
            ) : (
              premiumDrivers.top.map((s) => {
                const claims =
                  s.claimIdsReferenced && s.claimIdsReferenced.length > 0
                    ? getClaimsByIds(s.claimIdsReferenced)
                    : [];
                return (
                  <div key={s.id} className="rounded-lg border border-gray-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-body font-semibold text-text-primary">{s.title}</p>
                        <p className="text-caption text-text-muted leading-relaxed">{s.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-caption text-text-muted">Impact</p>
                        <p className="text-body font-semibold text-accent-warning">
                          +{formatCurrency(s.impactDelta)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 space-y-1">
                      {claims.length > 0 && (
                        <EvidenceLine
                          label="Referenced claims"
                          value={claims.map((c) => c.claimNumber).join(", ")}
                        />
                      )}
                      {s.manualRefs && s.manualRefs.length > 0 && (
                        <EvidenceLine
                          label="Manual citations"
                          value={s.manualRefs
                            .map((r) => `${r.jurisdiction} ${r.section}`)
                            .join(" • ")}
                        />
                      )}
                      <EvidenceLine label="Category" value={s.category.replace("_", " ")} />
                    </div>
                  </div>
                );
              })
            )}

            {identifiedPremium > 0 && (
              <div className="rounded-lg border border-gray-200 bg-white p-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-body">
                  <div className="flex justify-between sm:block">
                    <span className="text-text-label">Identified premium</span>
                    <span className="text-text-primary font-medium">
                      +{formatCurrency(identifiedPremium)}
                    </span>
                  </div>
                  <div className="flex justify-between sm:block">
                    <span className="text-text-label">Top findings subtotal</span>
                    <span className="text-text-primary font-medium">
                      +{formatCurrency(premiumDrivers.topSum)}
                    </span>
                  </div>
                  <div className="flex justify-between sm:block">
                    <span className="text-text-label">Other adjustments</span>
                    <span className="text-text-primary font-medium">
                      +{formatCurrency(premiumDrivers.remainder)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </QuoteInsightCard>
  );
}

