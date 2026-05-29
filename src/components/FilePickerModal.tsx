import { useEffect, useMemo, useRef, useState } from "react";
import {
  CatalogFile,
  CatalogContext,
  FileKind,
  catalogToFile,
  formatCatalogSize,
  getCatalog,
} from "../data/fileCatalog";

// ---------------------------------------------------------------------------
// Pass T — Finder-style file picker.
//
// In-app modal that mimics the macOS Finder window. Renders the catalog for
// a given context (disbursement / field-notes / missing-coi / …) and lets the
// auditor pick one or many files via click / Cmd-click / Shift-click. The
// real OS chooser is no longer used — see src/utils/filePicker.ts and the
// FilePickerProvider for wiring.
// ---------------------------------------------------------------------------

export interface FilePickerModalProps {
  isOpen: boolean;
  context: CatalogContext;
  auditId?: string;
  multiple?: boolean;
  /** Optional list of extensions to enable (e.g. [".pdf", ".csv"]). Files
   *  outside the filter render greyed and are not selectable. */
  accept?: string[];
  title?: string;
  onCancel: () => void;
  onConfirm: (files: File[]) => void;
}

export default function FilePickerModal({
  isOpen,
  context,
  auditId,
  multiple = true,
  accept,
  title,
  onCancel,
  onConfirm,
}: FilePickerModalProps) {
  const catalog = useMemo(() => getCatalog(context, auditId), [context, auditId]);
  const [selectedIdxs, setSelectedIdxs] = useState<Set<number>>(new Set());
  const lastClickedIdx = useRef<number | null>(null);

  // Reset selection whenever the modal is reopened or context changes.
  useEffect(() => {
    if (isOpen) {
      setSelectedIdxs(new Set());
      lastClickedIdx.current = null;
    }
  }, [isOpen, context, auditId]);

  // Close on Esc.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter" && selectedIdxs.size > 0) {
        e.preventDefault();
        handleConfirm();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, selectedIdxs]);

  if (!isOpen) return null;

  const isAllowed = (file: CatalogFile): boolean => {
    if (!accept || accept.length === 0) return true;
    const lower = file.name.toLowerCase();
    return accept.some((ext) => lower.endsWith(ext.toLowerCase()));
  };

  const handleRowClick = (idx: number, e: React.MouseEvent) => {
    if (!isAllowed(catalog[idx])) return;
    setSelectedIdxs((prev) => {
      const next = new Set(prev);
      if (e.shiftKey && lastClickedIdx.current !== null) {
        const [a, b] = [lastClickedIdx.current, idx].sort((x, y) => x - y);
        if (!multiple) next.clear();
        for (let i = a; i <= b; i++) {
          if (isAllowed(catalog[i])) next.add(i);
        }
      } else if (e.metaKey || e.ctrlKey) {
        if (next.has(idx)) {
          next.delete(idx);
        } else {
          if (!multiple) next.clear();
          next.add(idx);
        }
      } else {
        next.clear();
        next.add(idx);
      }
      lastClickedIdx.current = idx;
      return next;
    });
  };

  const handleRowDoubleClick = (idx: number) => {
    if (!isAllowed(catalog[idx])) return;
    onConfirm([catalogToFile(catalog[idx])]);
  };

  const handleConfirm = () => {
    const files = Array.from(selectedIdxs)
      .sort((a, b) => a - b)
      .map((i) => catalogToFile(catalog[i]));
    onConfirm(files);
  };

  const folderName = folderForContext(context);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Choose a file"}
    >
      <div
        className="w-[940px] max-w-[95vw] h-[600px] bg-[#f6f6f6] rounded-xl overflow-hidden shadow-2xl border border-black/10 flex flex-col"
        style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title bar — traffic lights + folder name */}
        <div className="h-9 flex items-center px-3 bg-gradient-to-b from-[#e8e8e8] to-[#d6d6d6] border-b border-black/10 select-none">
          <div className="flex items-center gap-2 mr-3">
            <button
              type="button"
              onClick={onCancel}
              className="w-3 h-3 rounded-full bg-[#ff5f57] hover:bg-[#ff4842] transition-colors"
              aria-label="Close"
            />
            <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <span className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex-1 text-center text-[13px] text-[#3a3a3a] font-medium">
            {folderName}
          </div>
          <div className="w-12" />
        </div>

        {/* Toolbar — back/forward, view toggle, breadcrumb */}
        <div className="h-11 flex items-center px-4 gap-3 bg-[#ececec] border-b border-black/5">
          <div className="flex items-center gap-1 text-[#9a9a9a]">
            <button type="button" className="w-7 h-7 rounded-md hover:bg-black/5 flex items-center justify-center" aria-label="Back">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button type="button" className="w-7 h-7 rounded-md hover:bg-black/5 flex items-center justify-center" aria-label="Forward">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="text-[14px] text-[#1d1d1f] font-semibold">{folderName}</div>
          <div className="flex-1" />
          {/* View toggle (cosmetic — list view active) */}
          <div className="flex items-center bg-white rounded-md border border-black/10 overflow-hidden">
            <span className="px-2 py-1 text-[#9a9a9a]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
            </span>
            <span className="px-2 py-1 bg-[#d6d6d6] text-[#1d1d1f]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg>
            </span>
            <span className="px-2 py-1 text-[#9a9a9a]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="6" y1="4" x2="6" y2="20" /><line x1="12" y1="4" x2="12" y2="20" /><line x1="18" y1="4" x2="18" y2="20" /></svg>
            </span>
          </div>
        </div>

        {/* Body — sidebar + file list */}
        <div className="flex-1 flex min-h-0">
          {/* Sidebar */}
          <aside className="w-44 bg-[#ececec] border-r border-black/5 py-2 overflow-y-auto text-[13px]">
            <SidebarGroup label="Favorites">
              <SidebarItem icon="recents">Recents</SidebarItem>
              <SidebarItem icon="folder">Shared</SidebarItem>
              <SidebarItem icon="applications">Applications</SidebarItem>
              <SidebarItem icon="desktop">Desktop</SidebarItem>
              <SidebarItem icon="documents" active>
                Documents
              </SidebarItem>
              <SidebarItem icon="downloads">Downloads</SidebarItem>
            </SidebarGroup>
            <SidebarGroup label="Locations">
              <SidebarItem icon="icloud">iCloud Drive</SidebarItem>
              <SidebarItem icon="home">sharan</SidebarItem>
              <SidebarItem icon="airdrop">AirDrop</SidebarItem>
              <SidebarItem icon="network">Network</SidebarItem>
            </SidebarGroup>
            <SidebarGroup label="Tags">
              <SidebarItem dot="#ff5f57">Red</SidebarItem>
              <SidebarItem dot="#febc2e">Yellow</SidebarItem>
              <SidebarItem dot="#28c840">Green</SidebarItem>
            </SidebarGroup>
          </aside>

          {/* File list */}
          <div className="flex-1 bg-white flex flex-col min-w-0">
            {/* Column headers */}
            <div className="flex items-center px-4 py-1.5 border-b border-black/5 bg-[#fafafa] text-[11px] uppercase tracking-wider text-[#7a7a7a] select-none">
              <div className="flex-1 min-w-0">Name</div>
              <div className="w-20 text-right">Size</div>
              <div className="w-44 pl-4">Kind</div>
              <div className="w-44 pl-4">Date Added</div>
            </div>

            {/* Rows */}
            <div className="flex-1 overflow-y-auto">
              {catalog.map((file, idx) => {
                const allowed = isAllowed(file);
                const selected = selectedIdxs.has(idx);
                return (
                  <div
                    key={`${file.name}-${idx}`}
                    onClick={(e) => handleRowClick(idx, e)}
                    onDoubleClick={() => handleRowDoubleClick(idx)}
                    className={[
                      "flex items-center px-4 py-1.5 text-[13px] select-none",
                      "border-b border-black/[0.03]",
                      allowed ? "cursor-pointer" : "cursor-not-allowed opacity-40",
                      selected
                        ? "bg-[#0a84ff] text-white"
                        : "text-[#1d1d1f] hover:bg-[#f0f0f0]",
                    ].join(" ")}
                  >
                    <div className="flex-1 min-w-0 flex items-center gap-2">
                      <FileTypeIcon kind={file.kind} />
                      <span className="truncate" title={file.name}>
                        {file.name}
                      </span>
                    </div>
                    <div className="w-20 text-right tabular-nums">
                      {formatCatalogSize(file.sizeBytes)}
                    </div>
                    <div className="w-44 pl-4 truncate" title={file.kindLabel}>
                      {file.kindLabel}
                    </div>
                    <div className="w-44 pl-4 truncate">{file.dateAdded}</div>
                  </div>
                );
              })}
              {catalog.length === 0 && (
                <div className="px-4 py-12 text-center text-[#7a7a7a] text-[13px]">
                  No items.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status bar — breadcrumb path */}
        <div className="h-7 flex items-center px-4 bg-[#ececec] border-t border-black/5 text-[11px] text-[#7a7a7a] select-none">
          <span>Macintosh HD</span>
          <Chevron />
          <span>Users</span>
          <Chevron />
          <span>sharan</span>
          <Chevron />
          <span>{folderName}</span>
          {selectedIdxs.size > 0 && (
            <span className="ml-auto text-[#1d1d1f] font-medium">
              {selectedIdxs.size} of {catalog.length} selected
            </span>
          )}
        </div>

        {/* Footer — Cancel / Open */}
        <div className="h-14 flex items-center justify-end gap-2 px-4 bg-[#ececec] border-t border-black/10">
          {accept && accept.length > 0 && (
            <span className="mr-auto text-[11px] text-[#7a7a7a]">
              Showing: {accept.join(", ")}
            </span>
          )}
          {multiple && (
            <span className="text-[11px] text-[#7a7a7a] mr-2">
              Tip: Cmd-click for multi-select
            </span>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-1.5 rounded-md bg-white border border-black/15 text-[13px] text-[#1d1d1f] hover:bg-[#fafafa] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIdxs.size === 0}
            className="px-5 py-1.5 rounded-md bg-[#0a84ff] text-white text-[13px] font-medium hover:bg-[#0070e0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Open
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function folderForContext(context: CatalogContext): string {
  switch (context) {
    case "disbursement":
      return "Disbursement Reports";
    case "field-notes":
      return "Field Notes";
    case "missing-payroll":
      return "Payroll";
    case "missing-tax":
      return "Tax Filings";
    case "missing-coi":
      return "Certificates of Insurance";
    case "missing-subs":
      return "Subcontractor Ledgers";
    case "missing-meeting":
      return "Meeting Recordings";
    case "missing-doc":
    case "documents":
    case "default":
    default:
      return "Audit Documents";
  }
}

function Chevron() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-1 text-[#bbb]">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

function SidebarGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <div className="px-4 py-1 text-[10px] uppercase tracking-wider text-[#9a9a9a] font-medium">
        {label}
      </div>
      <div>{children}</div>
    </div>
  );
}

function SidebarItem({
  children,
  icon,
  active,
  dot,
}: {
  children: React.ReactNode;
  icon?: string;
  active?: boolean;
  dot?: string;
}) {
  return (
    <div
      className={[
        "flex items-center gap-2 px-4 py-1 text-[13px] text-[#1d1d1f]",
        active ? "bg-[#0a84ff] text-white rounded-md mx-1.5 px-2.5" : "",
      ].join(" ")}
    >
      {dot ? (
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dot }} />
      ) : (
        <SidebarIcon name={icon} active={active} />
      )}
      <span className="truncate">{children}</span>
    </div>
  );
}

function SidebarIcon({ name, active }: { name?: string; active?: boolean }) {
  const color = active ? "white" : "#0a84ff";
  const stroke = active ? "white" : "#0a84ff";
  switch (name) {
    case "recents":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" d="M12 7v5l3 2" />
        </svg>
      );
    case "applications":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4l-4.8 2.5.9-5.4L4.2 7.7l5.4-.8L12 2z" />
        </svg>
      );
    case "desktop":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2">
          <rect x="3" y="4" width="18" height="12" rx="1" />
          <line x1="8" y1="20" x2="16" y2="20" />
          <line x1="12" y1="16" x2="12" y2="20" />
        </svg>
      );
    case "documents":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
        </svg>
      );
    case "downloads":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M12 3v10m-4-4l4 4 4-4M5 21h14" stroke="white" strokeWidth="0" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
    case "icloud":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M19.35 10.04A7.49 7.49 0 0012 4.5 7.5 7.5 0 005 9c-2.76.3-5 2.65-5 5.5A5.5 5.5 0 005.5 20h13a4.5 4.5 0 00.85-8.96z" />
        </svg>
      );
    case "home":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M3 12L12 3l9 9v9a2 2 0 01-2 2h-4v-7H10v7H6a2 2 0 01-2-2v-9z" />
        </svg>
      );
    case "airdrop":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12l4-4 4 4M12 8v8" />
        </svg>
      );
    case "network":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
        </svg>
      );
    case "folder":
    default:
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
          <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        </svg>
      );
  }
}

function FileTypeIcon({ kind }: { kind: FileKind }) {
  const config = ICON_CONFIG[kind];
  return (
    <span className="flex-shrink-0 w-5 h-6 relative">
      <svg viewBox="0 0 24 28" className="w-full h-full">
        <path
          d="M2 2 H16 L22 8 V26 H2 Z"
          fill={config.bg}
          stroke={config.stroke}
          strokeWidth="0.5"
        />
        <path d="M16 2 L22 8 H16 Z" fill={config.fold} />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-[7px] font-bold uppercase pt-1"
        style={{ color: config.label }}
      >
        {config.text}
      </span>
    </span>
  );
}

const ICON_CONFIG: Record<FileKind, { bg: string; stroke: string; fold: string; label: string; text: string }> = {
  pdf: { bg: "#ffe5e5", stroke: "#e94d35", fold: "#ffb8b0", label: "#c5311e", text: "PDF" },
  csv: { bg: "#dff4e1", stroke: "#22c55e", fold: "#a7e0b3", label: "#1a8e44", text: "CSV" },
  xlsx: { bg: "#dff4e1", stroke: "#22c55e", fold: "#a7e0b3", label: "#1a8e44", text: "XLS" },
  docx: { bg: "#dbe7f7", stroke: "#3b82f6", fold: "#a8c5ed", label: "#2563eb", text: "DOC" },
  image: { bg: "#fdebcf", stroke: "#f59e0b", fold: "#f7d394", label: "#b45309", text: "JPG" },
  zip: { bg: "#ece4f5", stroke: "#a855f7", fold: "#cbb2e7", label: "#7c3aed", text: "ZIP" },
  txt: { bg: "#f1f1f1", stroke: "#94a3b8", fold: "#cbd5e1", label: "#475569", text: "TXT" },
};
