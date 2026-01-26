import { useState } from "react";
import LoadingScreen from "./LoadingScreen";
import QuoteInsightCard from "./QuoteInsightCard";

interface MeetingRecordingUploadProps {
  auditId: string;
  onUploadComplete: () => void;
}

export default function MeetingRecordingUpload({
  auditId,
  onUploadComplete,
}: MeetingRecordingUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadType, setUploadType] = useState<"file" | "link" | null>(null);
  const [recordingLink, setRecordingLink] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const processingSteps = [
    { label: "Processing recording...", completed: false, current: false },
    { label: "Transcribing audio...", completed: false, current: false },
    { label: "Extracting insights...", completed: false, current: false },
    { label: "Updating AI suggestions...", completed: false, current: false },
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadType("file");
    }
  };

  const handleLinkSubmit = () => {
    if (recordingLink.trim()) {
      setUploadType("link");
      handleUpload();
    }
  };

  const handleUpload = async () => {
    setIsUploading(true);
    setCurrentStep(0);
    setProgress(0);

    // Simulate processing steps
    const stepDuration = 2000; // 2 seconds per step
    const progressInterval = 50;
    const progressIncrement = 100 / ((stepDuration / progressInterval) * processingSteps.length);

    let currentProgress = 0;
    const progressTimer = setInterval(() => {
      currentProgress += progressIncrement;
      if (currentProgress <= 100) {
        setProgress(Math.min(currentProgress, 100));
      }
    }, progressInterval);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < processingSteps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepTimer);
          clearInterval(progressTimer);
          setTimeout(() => {
            setIsUploading(false);
            setUploadType(null);
            setRecordingLink("");
            setSelectedFile(null);
            onUploadComplete();
          }, 500);
          return prev;
        }
      });
    }, stepDuration);
  };

  if (isUploading) {
    const displaySteps = processingSteps.map((step, index) => ({
      ...step,
      completed: index < currentStep,
      current: index === currentStep,
    }));

    return (
      <LoadingScreen
        title="Processing Meeting Recording"
        subtitle="Extracting insights from your recording..."
        progress={progress}
        steps={displaySteps}
      />
    );
  }

  return (
    <QuoteInsightCard title="Add Meeting Recording">
      <div className="space-y-4">
        <p className="text-body text-text-muted">
          Upload a meeting recording file or provide a Teams/Zoom recording link to extract insights
          and update AI suggestions.
        </p>

        {/* File Upload Option */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
          <input
            type="file"
            id="recording-file"
            accept="audio/*,video/*,.mp4,.mp3,.wav,.m4a"
            className="hidden"
            onChange={handleFileSelect}
          />
          <label
            htmlFor="recording-file"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span className="text-body font-medium text-text-primary">Upload Recording File</span>
            <span className="text-caption text-text-muted">
              {selectedFile ? selectedFile.name : "Click to select audio or video file"}
            </span>
          </label>
          {selectedFile && (
            <button
              onClick={handleUpload}
              className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
            >
              Process Recording
            </button>
          )}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-caption text-text-muted">OR</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        {/* Link Input Option */}
        <div className="space-y-2">
          <label htmlFor="recording-link" className="block text-body font-medium text-text-primary">
            Recording Link (Teams/Zoom)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="recording-link"
              value={recordingLink}
              onChange={(e) => setRecordingLink(e.target.value)}
              placeholder="https://teams.microsoft.com/... or https://zoom.us/..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
              onClick={handleLinkSubmit}
              disabled={!recordingLink.trim()}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Process
            </button>
          </div>
        </div>
      </div>
    </QuoteInsightCard>
  );
}
