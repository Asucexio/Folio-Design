"use client";

import { useRef, useState } from "react";
import { Ban } from "lucide-react";
import { PALETTE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useClickOutside } from "./useClickOutside";

interface Props {
  label?: string;
  value: string | null;
  onChange: (color: string) => void;
  /** Offer a "no colour" choice (transparent). */
  allowNone?: boolean;
}

const CHECKER =
  "conic-gradient(#d4d4d8 25%, #fff 0 50%, #d4d4d8 0 75%, #fff 0) 0 0 / 8px 8px";

function toHex(value: string | null): string {
  if (!value) return "#000000";
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    const [, r, g, b] = value;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return "#000000";
}

export function ColorField({ label, value, onChange, allowNone }: Props) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  const none = !value || value === "transparent";
  const hex = toHex(value);

  return (
    <div ref={ref} className="relative">
      {label && <span className="mb-1 block text-xs text-zinc-500">{label}</span>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-8 w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2 text-left transition hover:border-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
      >
        <span
          className="h-5 w-5 shrink-0 rounded-md border border-black/10"
          style={{ background: none ? CHECKER : hex }}
        />
        <span className="font-mono text-xs uppercase text-zinc-600">{none ? "None" : hex}</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-60 animate-pop-in rounded-xl bg-white p-3 shadow-pop">
          <div className="grid grid-cols-8 gap-1.5">
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Colour ${c}`}
                onClick={() => onChange(c)}
                className={cn(
                  "h-5 w-5 rounded-md border border-black/10 transition hover:scale-110",
                  !none && hex === c && "ring-2 ring-accent ring-offset-1",
                )}
                style={{ background: c }}
              />
            ))}
          </div>
          {allowNone && (
            <button
              type="button"
              onClick={() => onChange("transparent")}
              className={cn(
                "mt-3 flex h-8 w-full items-center gap-2 rounded-lg border border-zinc-200 px-2 text-xs text-zinc-600 hover:bg-zinc-50",
                none && "border-accent text-accent",
              )}
            >
              <Ban size={14} /> No colour
            </button>
          )}
          <div className="mt-3 flex items-center gap-2">
            <input
              type="color"
              aria-label="Custom colour"
              value={hex}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 w-10 shrink-0 cursor-pointer rounded-md border border-zinc-200 bg-white p-0.5"
            />
            <input
              className="field font-mono uppercase"
              aria-label="Hex value"
              maxLength={7}
              value={hexDraft ?? (none ? "" : hex)}
              placeholder="#000000"
              onChange={(e) => {
                const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
                setHexDraft(v);
                if (/^#[0-9a-f]{6}$/i.test(v)) onChange(v.toLowerCase());
              }}
              onBlur={() => setHexDraft(null)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
