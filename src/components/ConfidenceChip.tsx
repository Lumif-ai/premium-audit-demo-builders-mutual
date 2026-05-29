interface ConfidenceChipProps {
  confidence: number; // 0-100 (drives bar fill only; percentage is NOT displayed)
  label?: "High" | "Medium" | "Low";
}

export default function ConfidenceChip({ confidence, label }: ConfidenceChipProps) {
  const derivedLabel = label ?? (confidence >= 85 ? "High" : confidence >= 55 ? "Medium" : "Low");

  const dotColor =
    derivedLabel === "High" ? "bg-green-500" : derivedLabel === "Medium" ? "bg-amber-500" : "bg-gray-400";
  const barFill =
    derivedLabel === "High" ? "bg-green-500" : derivedLabel === "Medium" ? "bg-amber-500" : "bg-gray-300";
  const textColor =
    derivedLabel === "High" ? "text-green-700" : derivedLabel === "Medium" ? "text-amber-700" : "text-gray-600";

  return (
    <span
      role="status"
      aria-label={`AI confidence: ${derivedLabel.toLowerCase()}`}
      className="inline-flex items-center gap-1.5 text-caption font-medium"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
      <span className="w-7 h-1 bg-gray-100 rounded-sm overflow-hidden" aria-hidden="true">
        <span className={`block h-full ${barFill}`} style={{ width: `${Math.max(8, Math.min(100, confidence))}%` }} />
      </span>
      <span className={textColor}>{derivedLabel}</span>
    </span>
  );
}
