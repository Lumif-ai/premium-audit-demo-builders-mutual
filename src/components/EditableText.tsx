import { useRef, useEffect, useState } from "react";

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}

export default function EditableText({
  value,
  onChange,
  multiline = false,
  className = "",
  placeholder,
  ariaLabel,
}: EditableTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (ref.current && !isFocused && ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value, isFocused]);

  return (
    <div
      ref={ref}
      role="textbox"
      aria-label={ariaLabel}
      aria-multiline={multiline}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        setIsFocused(false);
        const next = e.currentTarget.innerText.trim();
        if (next !== value) onChange(next);
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLDivElement).blur();
        }
        if (e.key === "Escape") {
          (e.currentTarget as HTMLDivElement).blur();
        }
      }}
      className={`editable-text outline-none rounded px-1.5 -mx-1.5 transition-colors hover:bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:shadow-sm ${className}`}
    >
      {value}
    </div>
  );
}
