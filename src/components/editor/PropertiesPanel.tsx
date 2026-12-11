"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronsDown, ChevronsUp, ChevronUp, Copy, RotateCw, Trash2 } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { useEditorStore } from "@/store/editorStore";
import type { ElementKind } from "@/lib/editor/types";
import { ColorField } from "@/components/ui/ColorField";
import { IconButton } from "@/components/ui/IconButton";
import { NumberField } from "@/components/ui/NumberField";
import { cn } from "@/lib/utils";
import { CanvasSettings } from "./CanvasSettings";
import { TextToolbar } from "./TextToolbar";

const KIND_LABEL: Record<ElementKind, string> = {
  text: "Text",
  rect: "Rectangle",
  circle: "Circle",
  line: "Line",
  image: "Image",
  multi: "Selection",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-zinc-100 pt-4">
      <p className="section-label">{title}</p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function PropertiesPanel() {
  const sel = useEditorStore((s) => s.selection);
  const update = editor.updateSelected.bind(editor);

  return (
    <aside
      aria-label="Properties"
      className={cn(
        "order-3 z-30 overflow-y-auto border-zinc-200 bg-white p-4",
        // desktop: docked right column; mobile: bottom sheet that only appears with a selection
        "lg:static lg:block lg:max-h-none lg:w-[288px] lg:shrink-0 lg:border-l",
        sel
          ? "absolute inset-x-0 bottom-16 max-h-[48vh] animate-fade-in border-t shadow-pop lg:animate-none lg:border-t-0 lg:shadow-none"
          : "hidden lg:block",
      )}
    >
      {!sel ? (
        <CanvasSettings />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">{KIND_LABEL[sel.kind]}</h2>
              {sel.kind === "multi" && <p className="text-xs text-zinc-500">{sel.count} elements</p>}
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => void editor.duplicateSelected()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 active:scale-95"
              >
                <Copy size={14} /> Duplicate
              </button>
              <button
                onClick={() => editor.deleteSelected()}
                aria-label="Delete"
                title="Delete (Del)"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 px-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50 active:scale-95"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>

          {sel.kind === "text" && (
            <Section title="Text">
              <TextToolbar sel={sel} />
            </Section>
          )}

          {sel.kind !== "image" && (
            <Section title="Colour">
              {sel.kind !== "multi" && (
                <ColorField
                  label={sel.kind === "text" ? "Text colour" : sel.kind === "line" ? "Line colour" : "Fill"}
                  value={sel.color}
                  allowNone={sel.kind === "rect" || sel.kind === "circle"}
                  onChange={(c) => update({ color: c })}
                />
              )}
              {sel.kind === "multi" && (
                <ColorField label="Fill all" value={null} onChange={(c) => update({ color: c })} />
              )}
              {(sel.kind === "rect" || sel.kind === "circle") && (
                <div className="grid grid-cols-2 gap-2">
                  <ColorField label="Border" value={sel.strokeWidth > 0 ? sel.stroke : null} allowNone onChange={(c) => update(c === "transparent" ? { strokeWidth: 0 } : { stroke: c, strokeWidth: sel.strokeWidth || 4 })} />
                  <NumberField label="Border width" suffix="px" min={0} max={200} value={sel.strokeWidth} onChange={(v) => update({ strokeWidth: v })} />
                </div>
              )}
              {sel.kind === "line" && (
                <NumberField label="Thickness" suffix="px" min={1} max={200} value={sel.strokeWidth} onChange={(v) => update({ strokeWidth: v })} />
              )}
              {sel.kind === "rect" && (
                <NumberField label="Corner radius" suffix="px" min={0} max={2000} value={sel.radius} onChange={(v) => update({ radius: v })} />
              )}
            </Section>
          )}

          <Section title="Opacity">
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Opacity"
                min={0}
                max={100}
                value={Math.round(sel.opacity * 100)}
                onChange={(e) => update({ opacity: Number(e.target.value) / 100 })}
                className="min-w-0 flex-1"
              />
              <span className="w-9 text-right text-xs tabular-nums text-zinc-600">{Math.round(sel.opacity * 100)}%</span>
            </div>
          </Section>

          <Section title="Size & position">
            <div className="grid grid-cols-2 gap-2">
              <NumberField label={sel.kind === "line" ? "Length" : "Width"} suffix="px" min={1} max={8000} value={sel.width} disabled={sel.kind === "multi"} onChange={(v) => update({ width: v })} />
              {sel.kind !== "line" && (
                <NumberField label="Height" suffix="px" min={1} max={8000} value={sel.height} disabled={sel.kind === "multi" || sel.kind === "text"} onChange={(v) => update({ height: v })} />
              )}
              <NumberField label="X" suffix="px" value={sel.left} onChange={(v) => update({ left: v })} />
              <NumberField label="Y" suffix="px" value={sel.top} onChange={(v) => update({ top: v })} />
            </div>
          </Section>

          <Section title="Rotation">
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Rotation"
                min={0}
                max={360}
                value={Math.round(sel.angle)}
                onChange={(e) => update({ angle: Number(e.target.value) })}
                className="min-w-0 flex-1"
              />
              <div className="w-20 shrink-0">
                <NumberField label="Angle" suffix="°" min={0} max={360} digits={0} value={sel.angle} onChange={(v) => update({ angle: v })} />
              </div>
              <IconButton label="Rotate 90°" className="mt-5 border border-zinc-200" onClick={() => update({ angle: (sel.angle + 90) % 360 }, 60)}>
                <RotateCw size={15} />
              </IconButton>
            </div>
          </Section>

          {sel.canReorder && (
            <Section title="Layer">
              <div className="flex gap-1">
                <IconButton label="Bring to front" className="border border-zinc-200" onClick={() => editor.reorder("front")}>
                  <ChevronsUp size={16} />
                </IconButton>
                <IconButton label="Bring forward" className="border border-zinc-200" onClick={() => editor.reorder("forward")}>
                  <ChevronUp size={16} />
                </IconButton>
                <IconButton label="Send backward" className="border border-zinc-200" onClick={() => editor.reorder("backward")}>
                  <ChevronDown size={16} />
                </IconButton>
                <IconButton label="Send to back" className="border border-zinc-200" onClick={() => editor.reorder("back")}>
                  <ChevronsDown size={16} />
                </IconButton>
              </div>
            </Section>
          )}
        </div>
      )}
    </aside>
  );
}
