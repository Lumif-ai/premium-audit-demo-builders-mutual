import { createContext, useCallback, useContext, useState } from "react";
import FilePickerModal from "./FilePickerModal";
import type { CatalogContext } from "../data/fileCatalog";

// ---------------------------------------------------------------------------
// Pass T — File picker context.
//
// Replaces the imperative OS-native picker with a React-managed modal so the
// demo can show project-relevant filenames (Acme disbursement register,
// Summit field notes, sub COI bundles) instead of whatever happens to live
// in the host machine's Downloads folder. Callers get a promise that
// resolves with the chosen File[]; cancellation resolves with [].
// ---------------------------------------------------------------------------

export interface PickFilesOptions {
  /** Which catalog to render. Required so each upload affordance shows
   *  relevant filenames. */
  context: CatalogContext;
  /** Which audit's catalog to prefer. Falls back to generic context if no
   *  audit-specific catalog exists. */
  auditId?: string;
  /** Allow multi-select via Cmd-click / Shift-click. Defaults to true. */
  multiple?: boolean;
  /** Extension allow-list, e.g. [".pdf", ".csv"]. Non-matching files are
   *  rendered greyed and disabled in the list. */
  accept?: string[];
  /** Optional modal title; rarely needed since the folder name is derived
   *  from the context. */
  title?: string;
}

interface FilePickerContextValue {
  pickFiles: (opts: PickFilesOptions) => Promise<File[]>;
}

const FilePickerCtx = createContext<FilePickerContextValue | null>(null);

interface PendingRequest {
  opts: PickFilesOptions;
  resolve: (files: File[]) => void;
}

export function FilePickerProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<PendingRequest | null>(null);

  const pickFiles = useCallback((opts: PickFilesOptions): Promise<File[]> => {
    return new Promise<File[]>((resolve) => {
      setPending({ opts, resolve });
    });
  }, []);

  const handleCancel = () => {
    if (!pending) return;
    pending.resolve([]);
    setPending(null);
  };

  const handleConfirm = (files: File[]) => {
    if (!pending) return;
    pending.resolve(files);
    setPending(null);
  };

  return (
    <FilePickerCtx.Provider value={{ pickFiles }}>
      {children}
      {pending && (
        <FilePickerModal
          isOpen
          context={pending.opts.context}
          auditId={pending.opts.auditId}
          multiple={pending.opts.multiple ?? true}
          accept={pending.opts.accept}
          title={pending.opts.title}
          onCancel={handleCancel}
          onConfirm={handleConfirm}
        />
      )}
    </FilePickerCtx.Provider>
  );
}

export function useFilePicker(): FilePickerContextValue {
  const ctx = useContext(FilePickerCtx);
  if (!ctx) {
    throw new Error("useFilePicker must be used inside <FilePickerProvider>");
  }
  return ctx;
}
