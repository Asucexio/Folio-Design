"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Shapes, Type } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { importImageFiles } from "@/lib/editor/importFiles";
import { TEXT_PRESETS } from "@/lib/constants";
import { useEditorStore } from "@/store/editorStore";
import { ZoomControls } from "./ZoomControls";

function EmptyState() {
  const setActive = useEditorStore((s) => s.setActivePanel);
  const btn =
    "pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-[13px] font-medium text-zinc-700 shadow-sm transition hover:border-accent hover:text-accent active:scale-95";
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="rounded-2xl bg-white/80 px-6 py-5 backdrop-blur-sm">
        <p className="text-base font-semibold text-ink">Start designing</p>
        <p className="mt-1 text-[13px] text-zinc-500">Add something to your canvas, or drop an image here.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button className={btn} onClick={() => editor.addText(TEXT_PRESETS[0])}>
            <Type size={15} /> Heading
          </button>
          <button className={btn} onClick={() => setActive("shapes")}>
            <Shapes size={15} /> Shapes
          </button>
          <button className={btn} onClick={() => setActive("uploads")}>
            <ImagePlus size={15} /> Upload
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DesignCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const width = useEditorStore((s) => s.width);
  const height = useEditorStore((s) => s.height);
  const zoom = useEditorStore((s) => s.zoom);
  const ready = useEditorStore((s) => s.ready);
  const objectCount = useEditorStore((s) => s.objectCount);

  // Mount Fabric on a fresh <canvas> each time so React strict mode / HMR can't double-init it.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const el = document.createElement("canvas");
    host.appendChild(el);
    void editor.attach(el);
    return () => {
      editor.detach();
      host.replaceChildren();
    };
  }, []);

  // Keep the controller informed about the visible workspace so "fit" works.
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;
    const ro = new ResizeObserver(() => editor.setViewportSize(ws.clientWidth, ws.clientHeight));
    ro.observe(ws);
    editor.setViewportSize(ws.clientWidth, ws.clientHeight);

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const z = useEditorStore.getState().zoom;
      editor.setZoom(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    };
    ws.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      ws.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <main
      className="relative order-1 min-h-0 min-w-0 flex-1 lg:order-2"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files.length) void importImageFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <div
        ref={workspaceRef}
        className="flex h-full w-full overflow-auto bg-workspace"
        onPointerDown={(e) => {
          // Clicking the grey area (not the canvas) deselects.
          if (!(e.target as HTMLElement).closest(".canvas-container")) editor.clearSelection();
        }}
      >
        <div className="m-auto flex flex-col items-center p-16">
          <div className="relative bg-white shadow-canvas" style={{ width: Math.round(width * zoom), height: Math.round(height * zoom) }}>
            <div ref={hostRef} />
            {ready && objectCount === 0 && <EmptyState />}
          </div>
          <p className="mt-4 select-none text-[11px] tabular-nums text-zinc-500">
            {width} × {height} px
          </p>
        </div>
      </div>

      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-workspace text-sm text-zinc-500">Loading design…</div>
      )}

      <div className="absolute bottom-4 right-4 z-10">
        <ZoomControls variant="floating" />
      </div>

      {dragging && (
        <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-2xl border-2 border-dashed border-accent bg-accent-soft/70 text-sm font-semibold text-accent">
          Drop images to add them to your design
        </div>
      )}
    </main>
  );
}
