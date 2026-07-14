import { useState } from "react";
import LoadingScreen from "./LoadingScreen";
import QuoteInsightCard from "./QuoteInsightCard";
import SystemLogo from "./SystemLogo";
import { markVirtualAuditScheduled } from "../services/mockDataService";

interface MeetingRecordingUploadProps {
  auditId: string;
  onUploadComplete: (fileOrLink: File | string) => void;
  onMeetingScheduled?: () => void; // Optional callback when meeting is scheduled
}

export default function MeetingRecordingUpload({
  auditId,
  onUploadComplete,
}: MeetingRecordingUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [scheduled, setScheduled] = useState<"zoom" | "teams" | "gmeet" | null>(null);
  const [uploadType, setUploadType] = useState<"file" | "link" | null>(null);
  const [recordingLink, setRecordingLink] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [uploadedItem, setUploadedItem] = useState<File | string | null>(null);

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
      handleUpload(recordingLink, "link");
    }
  };

  const handleUpload = async (item?: File | string, type?: "file" | "link") => {
    // Determine what to upload
    const uploadTypeToUse = type || uploadType;
    const itemToUpload = item || (uploadTypeToUse === "file" && selectedFile ? selectedFile : recordingLink);
    
    if (!itemToUpload) return;

    setUploadedItem(itemToUpload);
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
            if (uploadedItem) {
              onUploadComplete(uploadedItem);
            }
            setUploadType(null);
            setRecordingLink("");
            setSelectedFile(null);
            setUploadedItem(null);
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

  const handleScheduleMeeting = (platform: "zoom" | "teams" | "gmeet") => {
    // Demo: scheduling the call marks the virtual-audit step done and "sends"
    // the invite. It does not process a recording — that's the upload path below.
    markVirtualAuditScheduled(auditId);
    setScheduled(platform);
  };

  if (scheduled) {
    const label = scheduled === "zoom" ? "Zoom" : scheduled === "gmeet" ? "Google Meet" : "Teams";
    return (
      <QuoteInsightCard title="Add Meeting Recording">
        <div className="flex items-center gap-4 p-5 rounded-lg border border-accent-success/30 bg-accent-success/5">
          <span className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
            <SystemLogo systemName={scheduled} className="h-8 w-8 object-contain" />
          </span>
          <div className="min-w-0">
            <div className="text-body font-semibold text-text-primary">{label} call scheduled</div>
            <div className="text-caption text-text-muted">
              The meeting invite was sent to the insured automatically. The recording will process here once the call is done.
            </div>
          </div>
          <svg className="w-6 h-6 text-accent-success ml-auto flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </QuoteInsightCard>
    );
  }

  return (
    <QuoteInsightCard title="Add Meeting Recording">
      <div className="space-y-4">
        <p className="text-body text-text-muted">
          Schedule a virtual audit meeting or upload a recording to extract insights and update AI suggestions.
        </p>

        {/* Scheduling Options - Primary CTAs */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleScheduleMeeting("teams")}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="w-16 h-16 flex items-center justify-center">
              <SystemLogo systemName="teams" className="h-12 w-12 object-contain" />
            </div>
            <div className="text-center">
              <span className="text-body font-semibold text-text-primary block">Schedule with Teams</span>
              <span className="text-caption text-text-muted">Create a Teams meeting</span>
            </div>
          </button>

          <button
            onClick={() => handleScheduleMeeting("zoom")}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="w-16 h-16 flex items-center justify-center">
              <SystemLogo systemName="zoom" className="h-12 w-12 object-contain" />
            </div>
            <div className="text-center">
              <span className="text-body font-semibold text-text-primary block">Schedule with Zoom</span>
              <span className="text-caption text-text-muted">Create a Zoom meeting</span>
            </div>
          </button>

          <button
            onClick={() => handleScheduleMeeting("gmeet")}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="w-16 h-16 flex items-center justify-center">
              <SystemLogo systemName="gmeet" className="h-12 w-12 object-contain" />
            </div>
            <div className="text-center">
              <span className="text-body font-semibold text-text-primary block">Schedule with Google Meet</span>
              <span className="text-caption text-text-muted">Create a Meet meeting</span>
            </div>
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-caption text-text-muted">OR</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        {/* Secondary Option: Upload Recording Link */}
        <div className="space-y-2">
          <label htmlFor="recording-link" className="block text-body font-medium text-text-primary">
            Upload Recording Link
          </label>
          <p className="text-caption text-text-muted mb-2">
            If you already have a Teams or Zoom recording link, paste it here
          </p>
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

        {/* File Upload Option - Hidden by default, can be shown if needed */}
        <details className="group">
          <summary className="cursor-pointer text-body font-medium text-text-primary hover:text-primary transition-colors">
            Upload Recording File
          </summary>
          <div className="mt-3 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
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
              <span className="text-body font-medium text-text-primary">Select File</span>
              <span className="text-caption text-text-muted">
                {selectedFile ? selectedFile.name : "Click to select audio or video file"}
              </span>
            </label>
            {selectedFile && (
              <button
                onClick={() => handleUpload(selectedFile, "file")}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
              >
                Process Recording
              </button>
            )}
          </div>
        </details>
      </div>
    </QuoteInsightCard>
  );
}
