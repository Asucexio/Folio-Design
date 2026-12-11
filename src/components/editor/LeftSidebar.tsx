"use client";

import { LayoutGrid, Shapes, Type, Upload, type LucideIcon } from "lucide-react";
import { useEditorStore } from "@/store/editorStore";
import type { PanelId } from "@/lib/editor/types";
import { cn } from "@/lib/utils";
import { ElementsPanel, ShapesPanel } from "./ElementsPanel";
import { TextPanel } from "./TextPanel";
import { UploadsPanel } from "./UploadsPanel";

const TABS: { id: PanelId; label: string; icon: LucideIcon }[] = [
  { id: "elements", label: "Elements", icon: LayoutGrid },
  { id: "text", label: "Text", icon: Type },
  { id: "uploads", label: "Uploads", icon: Upload },
  { id: "shapes", label: "Shapes", icon: Shapes },
];

export function LeftSidebar() {
  const active = useEditorStore((s) => s.activePanel);
  const setActive = useEditorStore((s) => s.setActivePanel);

  return (
    <div className="order-2 flex shrink-0 lg:order-1">
      <nav
        aria-label="Editor tools"
        className="z-30 flex h-16 w-full items-stretch justify-around border-t border-zinc-200 bg-white lg:h-auto lg:w-[76px] lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:px-2 lg:py-3"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const on = active === id;
          return (
            <button
              key={id}
              onClick={() => setActive(on ? null : id)}
              aria-pressed={on}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition lg:aspect-square lg:flex-none",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                on ? "bg-accent-soft text-accent" : "text-zinc-600 hover:bg-zinc-100 hover:text-ink",
              )}
            >
              <Icon size={20} strokeWidth={on ? 2.2 : 1.9} />
              {label}
            </button>
          );
        })}
      </nav>

      {active && (
        <aside
          key={active}
          className="absolute inset-x-0 bottom-16 z-20 h-[46vh] animate-fade-in overflow-y-auto border-t border-zinc-200 bg-white p-4 shadow-pop lg:static lg:h-auto lg:w-[292px] lg:animate-none lg:border-r lg:border-t-0 lg:shadow-none"
        >
          {active === "elements" && <ElementsPanel />}
          {active === "text" && <TextPanel />}
          {active === "uploads" && <UploadsPanel />}
          {active === "shapes" && <ShapesPanel />}
        </aside>
      )}
    </div>
  );
}
