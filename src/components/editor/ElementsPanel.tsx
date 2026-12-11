"use client";

import { useState } from "react";
import { editor } from "@/lib/editor/controller";
import { BACKGROUND_SWATCHES, PALETTE, TEXT_PRESETS, type ShapeKind } from "@/lib/constants";
import { useEditorStore } from "@/store/editorStore";
import { cn } from "@/lib/utils";
import { ShapeTile } from "./ShapeTile";

const SHAPES: { kind: ShapeKind; label: string }[] = [
  { kind: "rect", label: "Square" },
  { kind: "rounded", label: "Rounded square" },
  { kind: "pill", label: "Pill" },
  { kind: "circle", label: "Circle" },
  { kind: "ellipse", label: "Ellipse" },
];

const LINES: { kind: ShapeKind; label: string }[] = [
  { kind: "line", label: "Line" },
  { kind: "line-thick", label: "Thick line" },
  { kind: "line-dashed", label: "Dashed line" },
];

const ACCENT = "#5b4df5";

export function PanelHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

/** Elements tab: a quick overview of everything you can drop onto the canvas. */
export function ElementsPanel() {
  const background = useEditorStore((s) => s.background);
  return (
    <div>
      <PanelHeader title="Elements" hint="Click to add to your design." />

      <p className="section-label">Shapes</p>
      <div className="mb-5 grid grid-cols-3 gap-2">
        {SHAPES.slice(0, 3).map((s) => (
          <ShapeTile key={s.kind} {...s} color={ACCENT} onClick={() => editor.addShape(s.kind, ACCENT)} />
        ))}
      </div>

      <p className="section-label">Lines</p>
      <div className="mb-5 grid grid-cols-3 gap-2">
        {LINES.map((s) => (
          <ShapeTile key={s.kind} {...s} color="#16181d" onClick={() => editor.addShape(s.kind, "#16181d")} />
        ))}
      </div>

      <p className="section-label">Text</p>
      <div className="mb-5 space-y-2">
        {TEXT_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => editor.addText(p)}
            className="flex w-full items-center rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left transition hover:border-accent hover:bg-white active:scale-[.99]"
            style={{ fontFamily: p.fontFamily, fontWeight: p.fontWeight, fontSize: p.preview }}
          >
            {p.sample}
          </button>
        ))}
      </div>

      <p className="section-label">Canvas background</p>
      <div className="grid grid-cols-8 gap-1.5">
        {BACKGROUND_SWATCHES.map((c) => (
          <button
            key={c}
            aria-label={`Background ${c}`}
            onClick={() => editor.setBackground(c, 60)}
            className={cn(
              "aspect-square rounded-lg border border-black/10 transition hover:scale-110",
              background.toLowerCase() === c && "ring-2 ring-accent ring-offset-1",
            )}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

/** Shapes tab: pick a colour first, then drop shapes and lines in that colour. */
export function ShapesPanel() {
  const [color, setColor] = useState(ACCENT);
  return (
    <div>
      <PanelHeader title="Shapes" hint="Choose a colour, then click a shape." />

      <p className="section-label">Colour</p>
      <div className="mb-5 grid grid-cols-8 gap-1.5">
        {PALETTE.map((c) => (
          <button
            key={c}
            aria-label={`Colour ${c}`}
            onClick={() => setColor(c)}
            className={cn(
              "aspect-square rounded-lg border border-black/10 transition hover:scale-110",
              color === c && "ring-2 ring-accent ring-offset-1",
            )}
            style={{ background: c }}
          />
        ))}
      </div>

      <p className="section-label">Basic shapes</p>
      <div className="mb-5 grid grid-cols-3 gap-2">
        {SHAPES.map((s) => (
          <ShapeTile key={s.kind} {...s} color={color} onClick={() => editor.addShape(s.kind, color)} />
        ))}
      </div>

      <p className="section-label">Lines</p>
      <div className="grid grid-cols-3 gap-2">
        {LINES.map((s) => (
          <ShapeTile key={s.kind} {...s} color={color} onClick={() => editor.addShape(s.kind, color)} />
        ))}
      </div>
    </div>
  );
}
