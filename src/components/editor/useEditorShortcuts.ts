import { useEffect } from "react";
import { editor } from "@/lib/editor/controller";

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
}

/** Global keyboard shortcuts. Ignored while typing in a field or editing text on the canvas. */
export function useEditorShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || editor.isEditingText()) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === "z") {
        e.preventDefault();
        void (e.shiftKey ? editor.redo() : editor.undo());
      } else if (mod && key === "y") {
        e.preventDefault();
        void editor.redo();
      } else if (mod && key === "d") {
        e.preventDefault();
        void editor.duplicateSelected();
      } else if (mod && key === "a") {
        e.preventDefault();
        editor.selectAll();
      } else if (mod && (key === "=" || key === "+")) {
        e.preventDefault();
        editor.zoomIn();
      } else if (mod && key === "-") {
        e.preventDefault();
        editor.zoomOut();
      } else if (mod && key === "0") {
        e.preventDefault();
        editor.fit();
      } else if (!mod && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        editor.deleteSelected();
      } else if (e.key === "Escape") {
        editor.clearSelection();
      } else if (e.key.startsWith("Arrow") && !mod) {
        const step = e.shiftKey ? 10 : 1;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (d) {
          e.preventDefault();
          editor.nudge(d[0], d[1]);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
