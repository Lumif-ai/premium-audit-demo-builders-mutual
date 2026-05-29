import { useEffect, useRef, useState } from "react";

interface IngestionStageLoaderProps {
  stages: string[];
  totalDurationMs?: number;     // default 8000 (2s per stage for 4 stages)
  onComplete?: () => void;
  title?: string;               // optional small heading shown above stages
}

// Inline ingestion loader for the disbursement extractor (Pass C).
// Coral pulsing dot + current stage text + thin progress line. No shimmer.
// 80-100px vertical envelope per Schoger.
// StrictMode-safe: callback in ref, deps array uses only primitives.
export default function IngestionStageLoader({
  stages,
  totalDurationMs = 8000,
  onComplete,
  title,
}: IngestionStageLoaderProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // Stable ref for the onComplete callback so it can be excluded from useEffect deps.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const stageCount = stages.length;
    if (stageCount === 0) return;
    const stageDuration = totalDurationMs / stageCount;
    const startTime = performance.now();
    let rafId = 0;
    let stageTimer: ReturnType<typeof setInterval> | undefined;
    let completed = false;

    const tick = () => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, (elapsed / totalDurationMs) * 100);
      setProgress(pct);
      if (elapsed >= totalDurationMs) {
        if (!completed) {
          completed = true;
          if (onCompleteRef.current) onCompleteRef.current();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    stageTimer = setInterval(() => {
      setStageIndex((prev) => Math.min(prev + 1, stageCount - 1));
    }, stageDuration);

    return () => {
      cancelAnimationFrame(rafId);
      if (stageTimer) clearInterval(stageTimer);
    };
  }, [stages.length, totalDurationMs]);

  const currentStage = stages[stageIndex] ?? "";

  return (
    <div className="py-6 px-5 bg-white rounded-lg border border-gray-100" role="status" aria-live="polite">
      {title && (
        <div className="text-caption font-medium text-text-label mb-2 uppercase tracking-wider">
          {title}
        </div>
      )}
      <div className="flex items-center gap-2.5">
        <span
          className="w-2 h-2 rounded-full bg-primary animate-pulse"
          aria-hidden="true"
        />
        <span className="text-body text-text-primary font-medium">
          {currentStage}
        </span>
      </div>
      <div className="mt-3 h-[2px] w-full bg-gray-100 rounded overflow-hidden">
        <div
          className="h-full bg-primary transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
