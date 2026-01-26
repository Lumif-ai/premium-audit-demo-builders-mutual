import { Volatility, AuditStatus } from "../types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | Volatility | AuditStatus;
  className?: string;
}

export default function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  const getVariantClasses = () => {
    if (variant === "LOW") {
      return "bg-accent-success/10 text-accent-success border-accent-success/20";
    }
    if (variant === "MEDIUM") {
      return "bg-accent-warning/10 text-accent-warning border-accent-warning/20";
    }
    if (variant === "HIGH") {
      return "bg-primary/10 text-primary border-primary/20";
    }
    if (variant === "NOT_STARTED") {
      return "bg-gray-100 text-text-muted border-gray-200";
    }
    if (variant === "IN_PROGRESS") {
      return "bg-accent-warning/10 text-accent-warning border-accent-warning/20";
    }
    if (variant === "COMPLETED") {
      return "bg-accent-success/10 text-accent-success border-accent-success/20";
    }
    return "bg-gray-100 text-text-muted border-gray-200";
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-medium border ${getVariantClasses()} ${className}`}
    >
      {children}
    </span>
  );
}
