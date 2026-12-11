export interface CanvasPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: "ig-post", label: "Instagram post", width: 1080, height: 1080 },
  { id: "ig-story", label: "Story", width: 1080, height: 1920 },
  { id: "poster", label: "Poster", width: 1200, height: 1800 },
  { id: "presentation", label: "Presentation", width: 1920, height: 1080 },
  { id: "fb-cover", label: "Facebook cover", width: 1640, height: 924 },
  { id: "a4", label: "A4 document", width: 1240, height: 1754 },
];

export const MIN_CANVAS = 100;
export const MAX_CANVAS = 4000;

export const DEFAULT_PRESET = CANVAS_PRESETS[0];

export const PALETTE = [
  "#16181d", "#ffffff", "#6b7280", "#d1d5db",
  "#ef4444", "#f97316", "#facc15", "#22c55e",
  "#14b8a6", "#0ea5e9", "#5b4df5", "#d946ef",
  "#fde68a", "#bbf7d0", "#bfdbfe", "#fbcfe8",
];

export const BACKGROUND_SWATCHES = [
  "#ffffff", "#f5f1e8", "#fde68a", "#fecaca", "#bbf7d0", "#bfdbfe", "#ddd6fe", "#16181d",
];

export const FONT_FAMILIES = [
  "Arial",
  "Helvetica",
  "Verdana",
  "Trebuchet MS",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Impact",
];

export const FONT_WEIGHTS: { value: number; label: string }[] = [
  { value: 300, label: "Light" },
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
  { value: 700, label: "Bold" },
  { value: 800, label: "Extra bold" },
];

export interface TextPreset {
  id: string;
  label: string;
  sample: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic?: boolean;
  textAlign?: "left" | "center" | "right";
  fill?: string;
  /** Preview font size in the sidebar button, px */
  preview: number;
}

export const TEXT_PRESETS: TextPreset[] = [
  { id: "heading", label: "Heading", sample: "Add a heading", fontFamily: "Arial", fontSize: 96, fontWeight: 800, preview: 24 },
  { id: "subheading", label: "Subheading", sample: "Add a subheading", fontFamily: "Arial", fontSize: 60, fontWeight: 600, preview: 17 },
  { id: "body", label: "Body text", sample: "Add a little bit of body text", fontFamily: "Arial", fontSize: 36, fontWeight: 400, preview: 13 },
];

export const TEXT_COMBOS: TextPreset[] = [
  { id: "editorial", label: "Editorial", sample: "Quiet Luxury", fontFamily: "Georgia", fontSize: 110, fontWeight: 400, italic: true, preview: 22 },
  { id: "poster", label: "Poster", sample: "BIG SALE", fontFamily: "Impact", fontSize: 150, fontWeight: 400, fill: "#ef4444", preview: 24 },
  { id: "mono", label: "Label", sample: "NEW / 2026", fontFamily: "Courier New", fontSize: 54, fontWeight: 700, preview: 16 },
  { id: "friendly", label: "Friendly", sample: "Hello there!", fontFamily: "Trebuchet MS", fontSize: 100, fontWeight: 700, fill: "#5b4df5", preview: 21 },
];

export type ShapeKind =
  | "rect"
  | "rounded"
  | "pill"
  | "circle"
  | "ellipse"
  | "line"
  | "line-thick"
  | "line-dashed";

export const MAX_HISTORY = 100;
export const ZOOM_STEPS = [0.1, 0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4];
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;
