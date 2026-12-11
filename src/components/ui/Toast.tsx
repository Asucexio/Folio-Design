"use client";

import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useEditorStore } from "@/store/editorStore";
import { cn } from "@/lib/utils";

export function Toast() {
  const toast = useEditorStore((s) => s.toast);
  const dismiss = useEditorStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, toast.kind === "error" ? 6000 : 3200);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  if (!toast) return null;
  const Icon = toast.kind === "error" ? AlertTriangle : toast.kind === "success" ? CheckCircle2 : Info;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        className="pointer-events-auto flex max-w-md animate-fade-in items-start gap-2.5 rounded-xl bg-ink px-3.5 py-2.5 text-[13px] text-white shadow-pop"
      >
        <Icon size={16} className={cn("mt-0.5 shrink-0", toast.kind === "error" ? "text-red-300" : "text-white/70")} />
        <span className="leading-snug">{toast.message}</span>
        <button onClick={dismiss} aria-label="Dismiss" className="-mr-1 ml-1 rounded p-0.5 text-white/60 hover:text-white">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
