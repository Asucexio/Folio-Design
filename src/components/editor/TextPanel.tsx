"use client";

import { Type } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { TEXT_COMBOS, TEXT_PRESETS } from "@/lib/constants";
import { PanelHeader } from "./ElementsPanel";

export function TextPanel() {
  return (
    <div>
      <PanelHeader title="Text" hint="Double-click text on the canvas to edit it." />

      <button
        onClick={() => editor.addText(TEXT_PRESETS[2])}
        className="mb-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-accent text-[13px] font-semibold text-white shadow-sm transition hover:bg-accent-hover active:scale-[.98]"
      >
        <Type size={16} /> Add a text box
      </button>

      <p className="section-label">Default styles</p>
      <div className="mb-5 space-y-2">
        {TEXT_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => editor.addText(p)}
            className="flex w-full items-center rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-left transition hover:border-accent hover:bg-white active:scale-[.99]"
            style={{ fontFamily: p.fontFamily, fontWeight: p.fontWeight, fontSize: p.preview + 2 }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="section-label">Font combinations</p>
      <div className="grid grid-cols-2 gap-2">
        {TEXT_COMBOS.map((p) => (
          <button
            key={p.id}
            onClick={() => editor.addText(p)}
            className="flex min-h-[72px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-2 py-3 text-center leading-tight transition hover:border-accent hover:bg-white active:scale-[.98]"
            style={{
              fontFamily: p.fontFamily,
              fontWeight: p.fontWeight,
              fontStyle: p.italic ? "italic" : "normal",
              fontSize: p.preview,
              color: p.fill ?? "#16181d",
            }}
          >
            {p.sample}
          </button>
        ))}
      </div>
    </div>
  );
}
