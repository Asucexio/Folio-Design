import { create } from "zustand";
import type {
  DesignMeta,
  PanelId,
  SelectionInfo,
  ToastMessage,
  UploadedImage,
} from "@/lib/editor/types";
import { DEFAULT_PRESET } from "@/lib/constants";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface EditorState {
  ready: boolean;
  designId: string;
  name: string;
  width: number;
  height: number;
  background: string;
  zoom: number;
  fitMode: boolean;
  selection: SelectionInfo | null;
  objectCount: number;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus: SaveStatus;
  designs: DesignMeta[];

  activePanel: PanelId | null;
  uploads: UploadedImage[];
  toast: ToastMessage | null;
  newDialogOpen: boolean;

  setActivePanel: (panel: PanelId | null) => void;
  addUploads: (items: UploadedImage[]) => void;
  showToast: (message: string, kind?: ToastMessage["kind"]) => void;
  dismissToast: () => void;
  setNewDialogOpen: (open: boolean) => void;
}

let toastId = 0;

/**
 * Pure UI/editor state. Canvas manipulation lives in `lib/editor/controller.ts`, which writes
 * into this store; components only read from here and call controller methods.
 */
export const useEditorStore = create<EditorState>((set) => ({
  ready: false,
  designId: "",
  name: "Untitled design",
  width: DEFAULT_PRESET.width,
  height: DEFAULT_PRESET.height,
  background: "#ffffff",
  zoom: 1,
  fitMode: true,
  selection: null,
  objectCount: 0,
  canUndo: false,
  canRedo: false,
  saveStatus: "idle",
  designs: [],

  activePanel: "elements",
  uploads: [],
  toast: null,
  newDialogOpen: false,

  setActivePanel: (activePanel) => set({ activePanel }),
  addUploads: (items) => set((s) => ({ uploads: [...items, ...s.uploads] })),
  showToast: (message, kind = "info") => set({ toast: { id: ++toastId, kind, message } }),
  dismissToast: () => set({ toast: null }),
  setNewDialogOpen: (newDialogOpen) => set({ newDialogOpen }),
}));
