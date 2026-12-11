"use client";

import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Minus, Plus, Underline } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { FONT_FAMILIES, FONT_WEIGHTS } from "@/lib/constants";
import type { SelectionInfo } from "@/lib/editor/types";
import { IconButton } from "@/components/ui/IconButton";

/** Text formatting controls shown in the properties panel when text is selected. */
export function TextToolbar({ sel }: { sel: SelectionInfo }) {
  const update = editor.updateSelected.bind(editor);
  const families = FONT_FAMILIES.includes(sel.fontFamily) ? FONT_FAMILIES : [sel.fontFamily, ...FONT_FAMILIES];
  const weights = FONT_WEIGHTS.some((w) => w.value === sel.fontWeight)
    ? FONT_WEIGHTS
    : [...FONT_WEIGHTS, { value: sel.fontWeight, label: String(sel.fontWeight) }].sort((a, b) => a.value - b.value);

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-xs text-zinc-500">Content</span>
        <textarea
          className="field h-20 resize-none py-2 leading-snug"
          value={sel.text}
          onChange={(e) => update({ text: e.target.value })}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs text-zinc-500">Font</span>
        <select className="field" value={sel.fontFamily} style={{ fontFamily: sel.fontFamily }} onChange={(e) => update({ fontFamily: e.target.value }, 60)}>
          {families.map((f) => (
            <option key={f} value={f} style={{ fontFamily: f }}>
              {f}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="mb-1 block text-xs text-zinc-500">Size</span>
          <div className="flex items-center rounded-lg border border-zinc-200 bg-white focus-within:border-accent focus-within:ring-2 focus-within:ring-accent-ring/60">
            <button aria-label="Decrease font size" className="grid h-8 w-8 place-items-center text-zinc-500 hover:text-ink" onClick={() => update({ fontSize: sel.fontSize - 2 }, 120)}>
              <Minus size={14} />
            </button>
            <input
              type="number"
              aria-label="Font size"
              min={4}
              max={800}
              value={sel.fontSize}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (Number.isFinite(n) && n > 0) update({ fontSize: n });
              }}
              className="h-8 w-full min-w-0 bg-transparent text-center text-[13px] outline-none"
            />
            <button aria-label="Increase font size" className="grid h-8 w-8 place-items-center text-zinc-500 hover:text-ink" onClick={() => update({ fontSize: sel.fontSize + 2 }, 120)}>
              <Plus size={14} />
            </button>
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-zinc-500">Weight</span>
          <select className="field" value={sel.fontWeight} onChange={(e) => update({ fontWeight: Number(e.target.value) }, 60)}>
            {weights.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-0.5">
          <IconButton label="Bold" active={sel.fontWeight >= 600} onClick={() => update({ fontWeight: sel.fontWeight >= 600 ? 400 : 700 }, 60)}>
            <Bold size={16} />
          </IconButton>
          <IconButton label="Italic" active={sel.italic} onClick={() => update({ italic: !sel.italic }, 60)}>
            <Italic size={16} />
          </IconButton>
          <IconButton label="Underline" active={sel.underline} onClick={() => update({ underline: !sel.underline }, 60)}>
            <Underline size={16} />
          </IconButton>
        </div>
        <div className="flex gap-0.5">
          <IconButton label="Align left" active={sel.textAlign === "left"} onClick={() => update({ textAlign: "left" }, 60)}>
            <AlignLeft size={16} />
          </IconButton>
          <IconButton label="Align centre" active={sel.textAlign === "center"} onClick={() => update({ textAlign: "center" }, 60)}>
            <AlignCenter size={16} />
          </IconButton>
          <IconButton label="Align right" active={sel.textAlign === "right"} onClick={() => update({ textAlign: "right" }, 60)}>
            <AlignRight size={16} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
