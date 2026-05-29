import type { StateExposure } from "../types";

interface StateExposureTableProps {
  exposures?: StateExposure[];
  /** "comfortable" — Overview section (px-6 py-4). "compact" — Workbench tab (px-4 py-3). */
  density?: "comfortable" | "compact";
  /** Shown when there are no exposures. Omit to render nothing on empty. */
  emptyMessage?: string;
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
 * Pass AC (finding #2) — single source for the multi-state exposure table.
 * Replaces the Overview "Multi-State Exposure Segregation" section and the
 * Workbench "State Exposures" tab, which rendered the same table twice.
 */
export default function StateExposureTable({
  exposures,
  density = "comfortable",
  emptyMessage,
}: StateExposureTableProps) {
  if (!exposures || exposures.length === 0) {
    if (!emptyMessage) return null;
    return (
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-body text-text-muted">{emptyMessage}</p>
      </div>
    );
  }

  const cell = density === "compact" ? "px-4 py-3" : "px-6 py-4";
  const headCell = density === "compact" ? "px-4 py-3" : "px-6 py-3";
  const total = exposures.reduce((sum, exp) => sum + exp.payroll, 0);

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className={`${headCell} text-left text-caption font-medium text-text-muted uppercase tracking-wider`}>
              State
            </th>
            <th className={`${headCell} text-left text-caption font-medium text-text-muted uppercase tracking-wider`}>
              Class Code
            </th>
            <th className={`${headCell} text-left text-caption font-medium text-text-muted uppercase tracking-wider`}>
              Description
            </th>
            <th className={`${headCell} text-right text-caption font-medium text-text-muted uppercase tracking-wider`}>
              Payroll
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {exposures.map((exposure, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className={`${cell} whitespace-nowrap text-body font-medium text-text-primary`}>
                {exposure.state}
              </td>
              <td className={`${cell} whitespace-nowrap text-body text-text-muted`}>
                {exposure.classCode}
              </td>
              <td className={`${cell} text-body text-text-muted`}>{exposure.description}</td>
              <td className={`${cell} whitespace-nowrap text-body text-text-primary text-right font-medium`}>
                {formatCurrency(exposure.payroll)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50">
          <tr>
            <td colSpan={3} className={`${cell} text-body font-semibold text-text-primary text-right`}>
              Total Payroll:
            </td>
            <td className={`${cell} whitespace-nowrap text-body font-bold text-text-primary text-right`}>
              {formatCurrency(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
