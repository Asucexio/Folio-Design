"use client";

import type { ShapeKind } from "@/lib/constants";

/** Small SVG preview used by the Elements and Shapes panels. */
export function ShapeGlyph({ kind, color }: { kind: ShapeKind; color: string }) {
  const stroke = color === "#ffffff" ? "#d4d4d8" : color;
  switch (kind) {
    case "rect":
      return <rect x="12" y="12" width="40" height="40" fill={color} stroke={color === "#ffffff" ? stroke : "none"} />;
    case "rounded":
      return <rect x="12" y="12" width="40" height="40" rx="9" fill={color} stroke={color === "#ffffff" ? stroke : "none"} />;
    case "pill":
      return <rect x="6" y="20" width="52" height="24" rx="12" fill={color} stroke={color === "#ffffff" ? stroke : "none"} />;
    case "circle":
      return <circle cx="32" cy="32" r="21" fill={color} stroke={color === "#ffffff" ? stroke : "none"} />;
    case "ellipse":
      return <ellipse cx="32" cy="32" rx="26" ry="16" fill={color} stroke={color === "#ffffff" ? stroke : "none"} />;
    case "line":
      return <line x1="9" y1="32" x2="55" y2="32" stroke={stroke} strokeWidth="3" strokeLinecap="round" />;
    case "line-thick":
      return <line x1="9" y1="32" x2="55" y2="32" stroke={stroke} strokeWidth="8" strokeLinecap="round" />;
    case "line-dashed":
      return <line x1="9" y1="32" x2="55" y2="32" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeDasharray="7 6" />;
  }
}

export function ShapeTile({
  kind,
  color,
  label,
  onClick,
}: {
  kind: ShapeKind;
  color: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={`Add ${label}`}
      onClick={onClick}
      className="group flex aspect-square items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 transition hover:-translate-y-0.5 hover:border-accent hover:bg-white hover:shadow-sm active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full p-1.5">
        <ShapeGlyph kind={kind} color={color} />
      </svg>
    </button>
  );
}
