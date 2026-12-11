"use client";

import { useRef, useState } from "react";
import { ChevronDown, FilePlus2, FolderOpen, Trash2 } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { useEditorStore } from "@/store/editorStore";
import { useClickOutside } from "@/components/ui/useClickOutside";
import { cn } from "@/lib/utils";

function ago(ts: number): string {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(ts).toLocaleDateString();
}

export function DesignsMenu() {
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => { setOpen(false); setConfirmId(null); }, open);

  const designs = useEditorStore((s) => s.designs);
  const currentId = useEditorStore((s) => s.designId);
  const setNewDialogOpen = useEditorStore((s) => s.setNewDialogOpen);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
      >
        <FolderOpen size={16} />
        <span className="hidden md:inline">Designs</span>
        <ChevronDown size={14} className={cn("text-zinc-400 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div role="menu" className="absolute left-0 top-full z-50 mt-2 w-72 animate-pop-in rounded-xl bg-white p-1.5 shadow-pop">
          <button
            role="menuitem"
            onClick={() => { setOpen(false); setNewDialogOpen(true); }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-accent hover:bg-accent-soft"
          >
            <FilePlus2 size={16} /> New blank design
          </button>
          <div className="my-1 h-px bg-zinc-100" />
          <div className="max-h-72 overflow-y-auto">
            {designs.length === 0 && <p className="px-2.5 py-3 text-xs text-zinc-500">No saved designs yet.</p>}
            {designs.map((d) => (
              <div
                key={d.id}
                className={cn("group flex items-center gap-1 rounded-lg", d.id === currentId ? "bg-zinc-100" : "hover:bg-zinc-50")}
              >
                <button
                  role="menuitem"
                  onClick={() => { setOpen(false); void editor.openDesign(d.id); }}
                  className="min-w-0 flex-1 px-2.5 py-2 text-left"
                >
                  <div className="truncate text-[13px] font-medium">{d.name}</div>
                  <div className="text-[11px] tabular-nums text-zinc-500">
                    {d.width} × {d.height} · {ago(d.updatedAt)}
                  </div>
                </button>
                {confirmId === d.id ? (
                  <button
                    onClick={() => { setConfirmId(null); void editor.removeDesign(d.id); }}
                    className="mr-1.5 rounded-md bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-100"
                  >
                    Delete?
                  </button>
                ) : (
                  <button
                    aria-label={`Delete ${d.name}`}
                    onClick={() => setConfirmId(d.id)}
                    className="mr-1.5 rounded-md p-1.5 text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
