"use client";

import { AlertTriangle, Check, Loader2, Redo2, Undo2 } from "lucide-react";
import { editor } from "@/lib/editor/controller";
import { useEditorStore } from "@/store/editorStore";
import { IconButton } from "@/components/ui/IconButton";
import { DesignsMenu } from "./DesignsMenu";
import { ExportButton } from "./ExportButton";
import { ZoomControls } from "./ZoomControls";

export function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#5b4df5" />
      <circle cx="12.5" cy="13" r="6" fill="#fff" fillOpacity=".95" />
      <rect x="14" y="14" width="10" height="10" rx="2.5" fill="#fde68a" style={{ mixBlendMode: "normal" }} />
    </svg>
  );
}

function SaveStatus() {
  const status = useEditorStore((s) => s.saveStatus);
  if (status === "idle") return null;
  const map = {
    saving: { icon: <Loader2 size={13} className="animate-spin" />, text: "Saving…", cls: "text-zinc-500" },
    saved: { icon: <Check size={13} />, text: "Saved", cls: "text-zinc-500" },
    error: { icon: <AlertTriangle size={13} />, text: "Not saved", cls: "text-red-600" },
  } as const;
  const m = map[status];
  return (
    <span className={`hidden items-center gap-1 text-xs sm:flex ${m.cls}`} aria-live="polite">
      {m.icon} {m.text}
    </span>
  );
}

export function TopToolbar() {
  const name = useEditorStore((s) => s.name);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const ready = useEditorStore((s) => s.ready);

  return (
    <header className="relative z-40 flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-3">
      <div className="flex items-center gap-2 pr-1">
        <Logo />
        <span className="hidden text-[15px] font-bold tracking-tight lg:block">Folio</span>
      </div>
      <DesignsMenu />
      <div className="mx-1 hidden h-5 w-px bg-zinc-200 sm:block" />
      <div className="flex items-center">
        <IconButton label="Undo (Ctrl+Z)" onClick={() => void editor.undo()} disabled={!canUndo || !ready}>
          <Undo2 size={17} />
        </IconButton>
        <IconButton label="Redo (Ctrl+Shift+Z)" onClick={() => void editor.redo()} disabled={!canRedo || !ready}>
          <Redo2 size={17} />
        </IconButton>
      </div>

      <div className="mx-auto flex min-w-0 items-center gap-3">
        <input
          aria-label="Design title"
          value={name}
          maxLength={80}
          spellCheck={false}
          onChange={(e) => editor.setName(e.target.value)}
          onBlur={(e) => !e.target.value.trim() && editor.setName("Untitled design")}
          onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape") && e.currentTarget.blur()}
          onFocus={(e) => e.currentTarget.select()}
          className="h-9 w-36 truncate rounded-lg border border-transparent bg-transparent px-2.5 text-center text-sm font-semibold text-ink outline-none transition hover:border-zinc-200 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent-ring/60 sm:w-56"
        />
        <SaveStatus />
      </div>

      <div className="hidden md:block">
        <ZoomControls />
      </div>
      <ExportButton />
    </header>
  );
}
