import { useState } from "react";
import { getSystemLogo } from "../utils/logos";

interface SystemLogoProps {
  systemName: string;
  className?: string;
  fallback?: React.ReactNode;
}

export default function SystemLogo({ 
  systemName, 
  className = "h-6 max-w-[120px] object-contain",
  fallback 
}: SystemLogoProps) {
  const [hasError, setHasError] = useState(false);
  const logoUrl = getSystemLogo(systemName);
  
  if (!logoUrl || hasError) {
    return fallback || <span className="text-body font-medium text-text-primary">{systemName}</span>;
  }

  return (
    <img
      src={logoUrl}
      alt={`${systemName} logo`}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
