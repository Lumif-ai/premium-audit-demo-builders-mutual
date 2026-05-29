import { AuditorNote } from "../types";

interface AuditorNoteItemProps {
  note: AuditorNote;
}

function formatNoteTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.round(diffMs / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin} min ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 8 && d.toDateString() === now.toDateString()) return `${diffHr} hr ago`;

    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) return `Today, ${time}`;

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;

    const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${date}, ${time}`;
  } catch {
    return "";
  }
}

export default function AuditorNoteItem({ note }: AuditorNoteItemProps) {
  return (
    <div className="bg-gray-50 rounded-md px-3 py-2.5">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-caption font-semibold text-text-primary">{note.author}</span>
        <span className="text-[11px] text-text-label">· {formatNoteTime(note.authoredAt)}</span>
      </div>
      <p className="text-caption text-text-secondary leading-relaxed m-0">{note.body}</p>
    </div>
  );
}
