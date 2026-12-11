"use client";

import { Maximize, Minus, Plus } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { MAX_ZOOM, MIN_ZOOM } from "@/lib/constants";
import { useEditorStore } from "@/store/editorStore";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils";

const LOG_RANGE = Math.log(MAX_ZOOM / MIN_ZOOM);
const toSlider = (z: number) => (Math.log(z / MIN_ZOOM) / LOG_RANGE) * 100;
const fromSlider = (v: number) => MIN_ZOOM * Math.exp((v / 100) * LOG_RANGE);

export function ZoomControls({ variant = "compact" }: { variant?: "compact" | "floating" }) {
  const zoom = useEditorStore((s) => s.zoom);
  const fitMode = useEditorStore((s) => s.fitMode);
  const pct = Math.round(zoom * 100);

  if (variant === "compact") {
    return (
      <div className="flex items-center rounded-lg border border-zinc-200 bg-white">
        <IconButton label="Zoom out" onClick={() => editor.zoomOut()} disabled={zoom <= MIN_ZOOM + 0.001}>
          <Minus size={15} />
        </IconButton>
        <button
          type="button"
          title="Fit to screen"
          onClick={() => editor.fit()}
          className="h-8 w-12 text-center text-xs font-medium tabular-nums text-zinc-700 hover:bg-zinc-50"
        >
          {pct}%
        </button>
        <IconButton label="Zoom in" onClick={() => editor.zoomIn()} disabled={zoom >= MAX_ZOOM - 0.001}>
          <Plus size={15} />
        </IconButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-xl bg-white/95 p-1 shadow-pop backdrop-blur">
      <IconButton label="Zoom out" onClick={() => editor.zoomOut()} disabled={zoom <= MIN_ZOOM + 0.001}>
        <Minus size={15} />
      </IconButton>
      <input
        type="range"
        aria-label="Zoom"
        min={0}
        max={100}
        step={0.5}
        value={toSlider(zoom)}
        onChange={(e) => editor.setZoom(fromSlider(Number(e.target.value)))}
        className="w-24 sm:w-32"
      />
      <IconButton label="Zoom in" onClick={() => editor.zoomIn()} disabled={zoom >= MAX_ZOOM - 0.001}>
        <Plus size={15} />
      </IconButton>
      <span className="w-10 text-center text-xs font-medium tabular-nums text-zinc-700">{pct}%</span>
      <IconButton label="Fit to screen" onClick={() => editor.fit()} active={fitMode}>
        <Maximize size={15} />
      </IconButton>
    </div>
  );
}
