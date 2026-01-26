interface QuoteInsightCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function QuoteInsightCard({
  title,
  children,
  className = "",
}: QuoteInsightCardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 ${className}`}>
      <h4 className="text-h3 font-semibold text-text-primary mb-3">{title}</h4>
      {children}
    </div>
  );
}
