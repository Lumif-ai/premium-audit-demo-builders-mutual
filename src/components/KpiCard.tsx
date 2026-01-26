interface KpiCardProps {
  title: string;
  value: string | number;
  className?: string;
}

export default function KpiCard({ title, value, className = "" }: KpiCardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <h3 className="text-caption font-medium text-text-muted mb-2">{title}</h3>
      <p className="text-h1 font-semibold text-text-primary">{value}</p>
    </div>
  );
}
