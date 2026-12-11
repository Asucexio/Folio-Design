"use client";

import dynamic from "next/dynamic";

// Fabric needs the DOM, so the whole editor is client-only.
const EditorLayout = dynamic(() => import("./EditorLayout"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center bg-[#f6f6f8] text-sm text-zinc-500">
      Loading editor…
    </div>
  ),
});

export default function EditorShell() {
  return <EditorLayout />;
}
