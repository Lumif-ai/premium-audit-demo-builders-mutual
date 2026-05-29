import type { Policy } from "../types";

interface PolicySummaryCardProps {
  policy: Policy;
  /**
   * "full" — the read-only Overview card (8 fields, h2, generous padding).
   * "compact" — the Workbench sidebar snapshot (4 fields, h3, dense).
   */
  variant?: "full" | "compact";
  className?: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Pass AC (finding #1) — single source for the policy facts card. Replaces the
 * Overview "Policy Summary" and the Workbench "Policy Snapshot", which rendered
 * the same data with two different layouts.
 */
export default function PolicySummaryCard({
  policy,
  variant = "full",
  className = "",
}: PolicySummaryCardProps) {
  if (variant === "compact") {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-3 ${className}`}>
        <h3 className="text-body font-semibold text-text-primary mb-2">Policy Snapshot</h3>
        <dl className="space-y-1.5 text-caption">
          <div>
            <dt className="text-text-label">Named Insured</dt>
            <dd className="text-text-primary font-medium text-body truncate">{policy.name}</dd>
          </div>
          <div>
            <dt className="text-text-label">Policy</dt>
            <dd className="text-text-primary font-medium">{policy.policyNumber}</dd>
          </div>
          <div>
            <dt className="text-text-label">Class Codes</dt>
            <dd className="text-text-primary">{policy.classCodes.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-text-label">Written Premium</dt>
            <dd className="text-text-primary font-medium">{formatCurrency(policy.writtenPremium)}</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <h2 className="text-h2 text-text-primary font-semibold mb-4">Policy Summary</h2>
      <dl className="space-y-3">
        <div>
          <dt className="text-body font-medium text-text-label">Policy Name</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.name}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Policy Number</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.policyNumber}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Written Premium</dt>
          <dd className="mt-1 text-body text-text-primary">{formatCurrency(policy.writtenPremium)}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Class Codes</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.classCodes.join(", ")}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Broker</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.broker}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Industry</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.industry}</dd>
        </div>
        <div>
          <dt className="text-body font-medium text-text-label">Primary State</dt>
          <dd className="mt-1 text-body text-text-primary">{policy.primaryState}</dd>
        </div>
        {policy.additionalStates && policy.additionalStates.length > 0 && (
          <div>
            <dt className="text-body font-medium text-text-label">Additional States</dt>
            <dd className="mt-1 text-body text-text-primary">
              {policy.additionalStates.join(", ")}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
