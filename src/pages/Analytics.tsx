import { analyticsData } from "../mockData";

export default function Analytics() {
  const maxUplift = Math.max(
    ...analyticsData.upliftByIndustry.map((s) => s.avgAuditUpliftPercent),
    ...analyticsData.upliftByBroker.map((s) => s.avgAuditUpliftPercent)
  );

  const BarChart = ({ segments }: { segments: typeof analyticsData.upliftByIndustry }) => {
    return (
      <div className="space-y-4">
        {segments.map((segment) => {
          const widthPercent = (segment.avgAuditUpliftPercent / maxUplift) * 100;
          return (
            <div key={segment.id} className="space-y-1">
              <div className="flex items-center justify-between text-body">
                <span className="font-medium text-text-primary">{segment.label}</span>
                <span className="text-text-muted">{segment.avgAuditUpliftPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-6 relative overflow-hidden">
                <div
                  className="bg-primary h-6 rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${widthPercent}%` }}
                >
                  <span className="text-caption text-white font-medium">
                    {segment.avgAuditUpliftPercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-caption text-text-muted">
                Avg dispute rate: {segment.avgDisputeRatePercent.toFixed(1)}%
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Portfolio Analytics</h1>
        <p className="mt-1 text-body text-text-muted">Audit performance insights</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Average Audit Uplift by Industry */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">
            Average Audit Uplift by Industry
          </h2>
          <BarChart segments={analyticsData.upliftByIndustry} />
        </div>

        {/* Average Audit Uplift by Broker */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">
            Average Audit Uplift by Broker
          </h2>
          <BarChart segments={analyticsData.upliftByBroker} />
        </div>
      </div>

      {/* Top Segments for Premium Recovery */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-h2 text-text-primary font-semibold mb-4">
          Top Segments for Premium Recovery
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Segment
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Avg Audit Uplift
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Avg Dispute Rate
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analyticsData.topRecoverySegments.map((segment) => (
                <tr key={segment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-body font-medium text-text-primary">
                    {segment.label}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {segment.avgAuditUpliftPercent.toFixed(1)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {segment.avgDisputeRatePercent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
