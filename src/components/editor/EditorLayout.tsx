"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";
import { Toast } from "@/components/ui/Toast";
import DesignCanvas from "./DesignCanvas";
import { LeftSidebar } from "./LeftSidebar";
import { NewDesignDialog } from "./NewDesignDialog";
import { PropertiesPanel } from "./PropertiesPanel";
import { TopToolbar } from "./TopToolbar";
import { useEditorShortcuts } from "./useEditorShortcuts";

export default function EditorLayout() {
  useEditorShortcuts();

  // On small screens the tool drawer covers the canvas, so start with it closed.
  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) useEditorStore.getState().setActivePanel(null);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#f6f6f8]">
      <TopToolbar />
      <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
        <LeftSidebar />
        <DesignCanvas />
        <PropertiesPanel />
      </div>
      <NewDesignDialog />
      <Toast />
    </div>
  );
}
