"use client";

import { useRef } from "react";
import { ImagePlus, ShieldCheck } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { importImageFiles } from "@/lib/editor/importFiles";
import { useEditorStore } from "@/store/editorStore";
import { PanelHeader } from "./ElementsPanel";

export function UploadsPanel() {
  const uploads = useEditorStore((s) => s.uploads);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <PanelHeader title="Uploads" hint="Images are processed locally and never leave your device." />

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) void importImageFiles(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="mb-5 flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-6 text-center transition hover:border-accent hover:bg-accent-soft/50"
      >
        <ImagePlus size={22} className="text-accent" />
        <span className="text-[13px] font-semibold">Upload images</span>
        <span className="text-xs text-zinc-500">or drop files onto the canvas</span>
      </button>

      {uploads.length === 0 ? (
        <p className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-500">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-zinc-400" />
          Uploaded images will show up here for this session, so you can reuse them. Images already on the canvas are saved with your design.
        </p>
      ) : (
        <>
          <p className="section-label">This session</p>
          <div className="grid grid-cols-2 gap-2">
            {uploads.map((u) => (
              <button
                key={u.id}
                title={`Add ${u.name}`}
                onClick={() => void editor.addImage(u.src)}
                className="group relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-[repeating-conic-gradient(#f4f4f5_0%_25%,#fff_0%_50%)] [background-size:12px_12px] transition hover:border-accent hover:shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u.src} alt={u.name} className="h-full w-full object-contain p-1" draggable={false} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
