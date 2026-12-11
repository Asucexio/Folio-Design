"use client";

import { MousePointer2 } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { CANVAS_PRESETS, MAX_CANVAS, MIN_CANVAS } from "@/lib/constants";
import { useEditorStore } from "@/store/editorStore";
import { ColorField } from "@/components/ui/ColorField";
import { NumberField } from "@/components/ui/NumberField";

const SHORTCUTS: [string, string][] = [
  ["Delete", "Remove selection"],
  ["Ctrl + D", "Duplicate"],
  ["Ctrl + Z / Shift + Z", "Undo / redo"],
  ["Arrow keys", "Nudge (Shift = ×10)"],
  ["Ctrl + scroll", "Zoom"],
  ["Double-click text", "Edit text"],
];

/** Shown in the properties panel when nothing is selected. */
export function CanvasSettings() {
  const { width, height, background } = useEditorStore();
  const preset = CANVAS_PRESETS.find((p) => p.width === width && p.height === height);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-sm font-semibold">Canvas</h2>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
          <MousePointer2 size={12} /> Select an element to edit its properties.
        </p>
      </div>

      <section className="space-y-3">
        <p className="section-label !mb-0">Size</p>
        <select
          className="field"
          aria-label="Canvas size preset"
          value={preset?.id ?? "custom"}
          onChange={(e) => {
            const p = CANVAS_PRESETS.find((x) => x.id === e.target.value);
            if (p) editor.setCanvasSize(p.width, p.height);
          }}
        >
          {CANVAS_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} — {p.width} × {p.height}
            </option>
          ))}
          {!preset && <option value="custom">Custom</option>}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Width" suffix="px" digits={0} min={MIN_CANVAS} max={MAX_CANVAS} value={width} onChange={(v) => editor.setCanvasSize(v, height)} />
          <NumberField label="Height" suffix="px" digits={0} min={MIN_CANVAS} max={MAX_CANVAS} value={height} onChange={(v) => editor.setCanvasSize(width, v)} />
        </div>
      </section>

      <section>
        <p className="section-label">Background</p>
        <ColorField value={background} onChange={(c) => editor.setBackground(c)} />
      </section>

      <section>
        <p className="section-label">Shortcuts</p>
        <dl className="space-y-1.5 text-xs">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <dt className="text-zinc-500">{v}</dt>
              <dd>
                <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-sans text-[11px] text-zinc-700">{k}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
