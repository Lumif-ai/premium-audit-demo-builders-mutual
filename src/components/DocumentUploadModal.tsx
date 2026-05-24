import { useState } from "react";
import { DocumentType } from "../types";

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentType: DocumentType;
  onUpload: (file: File | string) => void;
  acceptFileTypes?: string;
  allowLinkUpload?: boolean;
}

export default function DocumentUploadModal({
  isOpen,
  onClose,
  documentType,
  onUpload,
  acceptFileTypes = ".pdf,.csv,.xlsx,.xls",
  allowLinkUpload = false,
}: DocumentUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"file" | "link">("file");

  if (!isOpen) return null;

  const getDocumentTypeLabel = () => {
    switch (documentType) {
      case "PAYROLL":
        return "Payroll File";
      case "COI":
        return "Certificate of Insurance";
      case "SUBS":
        return "Subcontractor Ledger";
      case "MEETING_RECORDING":
        return "Meeting Recording";
      default:
        return "Document";
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = () => {
    if (uploadMethod === "file" && selectedFile) {
      onUpload(selectedFile);
      handleClose();
    } else if (uploadMethod === "link" && linkUrl.trim()) {
      onUpload(linkUrl);
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setLinkUrl("");
    setUploadMethod("file");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={handleClose}>
      <div
        className="bg-white rounded-lg shadow-xl border border-gray-200 p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-h2 text-text-primary font-semibold">Upload {getDocumentTypeLabel()}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {allowLinkUpload && (
          <div className="mb-4 flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setUploadMethod("file")}
              className={`px-4 py-2 text-body font-medium transition-colors ${
                uploadMethod === "file"
                  ? "text-primary border-b-2 border-primary"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Upload File
            </button>
            <button
              onClick={() => setUploadMethod("link")}
              className={`px-4 py-2 text-body font-medium transition-colors ${
                uploadMethod === "link"
                  ? "text-primary border-b-2 border-primary"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Provide Link
            </button>
          </div>
        )}

        <div className="space-y-4">
          {uploadMethod === "file" ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                id="document-file"
                accept={acceptFileTypes}
                className="hidden"
                onChange={handleFileSelect}
              />
              <label
                htmlFor="document-file"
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
                  {selectedFile ? selectedFile.name : `Accepted: ${acceptFileTypes}`}
                </span>
              </label>
            </div>
          ) : (
            <div className="space-y-2">
              <label htmlFor="document-link" className="block text-body font-medium text-text-primary">
                Document Link
              </label>
              <input
                type="text"
                id="document-link"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-white border border-gray-200 text-text-primary rounded-md hover:bg-gray-50 font-medium text-body transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={
                (uploadMethod === "file" && !selectedFile) ||
                (uploadMethod === "link" && !linkUrl.trim())
              }
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Upload
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
