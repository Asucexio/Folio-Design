"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { CANVAS_PRESETS, MAX_CANVAS, MIN_CANVAS } from "@/lib/constants";
import { useEditorStore } from "@/store/editorStore";
import { NumberField } from "@/components/ui/NumberField";
import { cn } from "@/lib/utils";

export function NewDesignDialog() {
  const open = useEditorStore((s) => s.newDialogOpen);
  const setOpen = useEditorStore((s) => s.setNewDialogOpen);
  const [presetId, setPresetId] = useState(CANVAS_PRESETS[0].id);
  const [w, setW] = useState(1080);
  const [h, setH] = useState(1080);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  const pick = (id: string) => {
    setPresetId(id);
    const p = CANVAS_PRESETS.find((x) => x.id === id);
    if (p) {
      setW(p.width);
      setH(p.height);
    }
  };

  const create = async () => {
    setOpen(false);
    await editor.newDesign(w, h);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
      onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div role="dialog" aria-modal="true" aria-label="New design" className="w-full max-w-lg animate-pop-in rounded-2xl bg-white p-5 shadow-pop">
        <div className="mb-1 flex items-start justify-between">
          <h2 className="text-base font-semibold">Create a new design</h2>
          <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100">
            <X size={18} />
          </button>
        </div>
        <p className="mb-4 text-[13px] text-zinc-500">Your current design is saved automatically and stays in the Designs menu.</p>

        <div className="grid grid-cols-3 gap-2.5">
          {CANVAS_PRESETS.map((p) => {
            const ratio = p.width / p.height;
            const boxW = ratio >= 1 ? 44 : 44 * ratio;
            const boxH = ratio >= 1 ? 44 / ratio : 44;
            return (
              <button
                key={p.id}
                onClick={() => pick(p.id)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition",
                  presetId === p.id ? "border-accent bg-accent-soft" : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50",
                )}
              >
                <span className="flex h-12 items-center justify-center">
                  <span className="rounded-[3px] border border-zinc-300 bg-white shadow-sm" style={{ width: boxW, height: boxH }} />
                </span>
                <span className="text-xs font-medium leading-tight">{p.label}</span>
                <span className="-mt-1.5 text-[11px] tabular-nums text-zinc-500">
                  {p.width} × {p.height}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <NumberField label="Width (px)" value={w} min={MIN_CANVAS} max={MAX_CANVAS} digits={0} onChange={(v) => { setW(v); setPresetId("custom"); }} />
          <NumberField label="Height (px)" value={h} min={MIN_CANVAS} max={MAX_CANVAS} digits={0} onChange={(v) => { setH(v); setPresetId("custom"); }} />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={() => setOpen(false)} className="h-9 rounded-lg px-3.5 text-[13px] font-medium text-zinc-600 hover:bg-zinc-100">
            Cancel
          </button>
          <button onClick={create} className="h-9 rounded-lg bg-accent px-4 text-[13px] font-semibold text-white hover:bg-accent-hover active:scale-[.98]">
            Create design
          </button>
        </div>
      </div>
    </div>
  );
}
