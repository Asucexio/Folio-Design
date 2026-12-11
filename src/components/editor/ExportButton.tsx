"use client";

import { useRef, useState } from "react";
import { Download, ImageDown } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { useEditorStore } from "@/store/editorStore";
import { useClickOutside } from "@/components/ui/useClickOutside";
import { cn } from "@/lib/utils";

const SCALES = [1, 2] as const;

export function ExportButton() {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  const { width, height, objectCount, ready } = useEditorStore();
  const showToast = useEditorStore((s) => s.showToast);
  const empty = objectCount === 0;

  const run = async () => {
    setBusy(true);
    try {
      const ok = await editor.exportPng(scale);
      if (ok) {
        showToast("PNG exported.", "success");
        setOpen(false);
      } else {
        showToast("Your canvas is empty — add something to export.", "info");
      }
    } catch (err) {
      console.error(err);
      showToast("Export failed. Try a smaller scale or a smaller canvas.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={!ready}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-accent-hover active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring focus-visible:ring-offset-1 disabled:opacity-50"
      >
        <Download size={15} />
        <span className="hidden sm:inline">Export</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 animate-pop-in rounded-xl bg-white p-3.5 shadow-pop">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <ImageDown size={16} className="text-accent" /> Export as PNG
          </div>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Export size">
            {SCALES.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={scale === s}
                onClick={() => setScale(s)}
                className={cn(
                  "rounded-lg border px-2.5 py-2 text-left transition",
                  scale === s ? "border-accent bg-accent-soft" : "border-zinc-200 hover:border-zinc-300",
                )}
              >
                <div className="text-[13px] font-semibold">{s}×</div>
                <div className="text-[11px] tabular-nums text-zinc-500">
                  {width * s} × {height * s}
                </div>
              </button>
            ))}
          </div>
          {empty && <p className="mt-3 text-xs text-zinc-500">Your canvas is empty — add an element first.</p>}
          <button
            type="button"
            disabled={busy || empty}
            onClick={run}
            className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[13px] font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-40"
          >
            <Download size={14} /> {busy ? "Exporting…" : "Download PNG"}
          </button>
        </div>
      )}
    </div>
  );
}
