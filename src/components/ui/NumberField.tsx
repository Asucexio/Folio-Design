"use client";

import { useState } from "react";
import { clamp, round } from "@/lib/utils";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
  digits?: number;
}

/** Numeric input that lets you type freely and commits each valid number as you go. */
export function NumberField({ label, value, onChange, min = -99999, max = 99999, step = 1, suffix, disabled, digits = 1 }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (raw: string) => {
    const n = parseFloat(raw);
    if (Number.isFinite(n)) onChange(clamp(n, min, max));
  };

  return (
    <label className="block">
      <span className="mb-1 block text-xs text-zinc-500">{label}</span>
      <span className="relative block">
        <input
          type="number"
          className="field pr-6"
          disabled={disabled}
          step={step}
          min={min}
          max={max}
          value={draft ?? String(round(value, digits))}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = parseFloat(e.target.value);
            if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
          }}
          onBlur={(e) => {
            commit(e.target.value);
            setDraft(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const dir = e.key === "ArrowUp" ? 1 : -1;
              const amount = (e.shiftKey ? 10 : 1) * step;
              const next = clamp(round(value + dir * amount, 2), min, max);
              setDraft(null);
              onChange(next);
            }
          }}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-zinc-400">
            {suffix}
          </span>
        )}
      </span>
    </label>
  );
}
