import {
  ActiveSelection,
  Canvas,
  Circle,
  FabricImage,
  FabricObject,
  IText,
  Line,
  Rect,
  Textbox,
} from "fabric";
import {
  CANVAS_PRESETS,
  DEFAULT_PRESET,
  MAX_CANVAS,
  MAX_HISTORY,
  MAX_ZOOM,
  MIN_CANVAS,
  MIN_ZOOM,
  PALETTE,
  ZOOM_STEPS,
  type ShapeKind,
  type TextPreset,
} from "../constants";
import { clamp, round, sanitizeFileName, uid } from "../utils";
import * as storage from "../storage";
import { useEditorStore } from "@/store/editorStore";
import type { DesignRecord, SelectionInfo, SelectionPatch } from "./types";

const ACCENT = "#5b4df5";
const VIEW_PADDING = 72;

const store = {
  get: () => useEditorStore.getState(),
  set: (patch: Partial<ReturnType<typeof useEditorStore.getState>>) => useEditorStore.setState(patch),
};

/**
 * Owns the Fabric canvas and everything that touches it: element creation, edits, history,
 * zoom, persistence and export. React components never see Fabric objects — they read the
 * serialisable `selection` snapshot from the Zustand store and call methods on this class.
 */
export class EditorController {
  private canvas: Canvas | null = null;
  private width = DEFAULT_PRESET.width;
  private height = DEFAULT_PRESET.height;
  private zoom = 1;
  private fitMode = true;
  private viewport = { width: 0, height: 0 };

  private history: string[] = [];
  private historyIndex = -1;
  private restoring = false;
  private pendingCommit = false;
  private commitTimer: ReturnType<typeof setTimeout> | undefined;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private selectionFrame = 0;
  private attachToken = 0;

  /* ------------------------------------------------------------------ lifecycle */

  async attach(el: HTMLCanvasElement): Promise<void> {
    const token = ++this.attachToken;
    store.set({ ready: false, designId: "" });
    const canvas = new Canvas(el, {
      width: this.width,
      height: this.height,
      backgroundColor: "#ffffff",
      preserveObjectStacking: true,
      stopContextMenu: true,
      fireRightClick: false,
      selectionColor: "rgba(91, 77, 245, 0.08)",
      selectionBorderColor: ACCENT,
      selectionLineWidth: 1,
    });
    this.canvas = canvas;
    this.bindEvents(canvas);

    const existing = this.loadInitialRecord();
    await this.applyRecord(existing ?? this.blankRecord());
    if (token !== this.attachToken) return; // detached while loading (React strict mode)
    store.set({ ready: true });
    this.refreshDesigns();
    if (!existing) this.saveNow();
  }

  detach(): void {
    this.attachToken++;
    if (store.get().ready) {
      this.flush();
      this.saveNow();
    }
    clearTimeout(this.commitTimer);
    clearTimeout(this.saveTimer);
    cancelAnimationFrame(this.selectionFrame);
    const canvas = this.canvas;
    this.canvas = null;
    store.set({ ready: false });
    void canvas?.dispose();
  }

  private loadInitialRecord(): DesignRecord | null {
    const id = storage.getCurrentId();
    if (id) {
      const rec = storage.loadDesign(id);
      if (rec) return rec;
    }
    const [latest] = storage.listDesigns();
    return latest ? storage.loadDesign(latest.id) : null;
  }

  private blankRecord(width = DEFAULT_PRESET.width, height = DEFAULT_PRESET.height, name = "Untitled design"): DesignRecord {
    return {
      id: uid(),
      name,
      width,
      height,
      updatedAt: Date.now(),
      canvas: { version: "6", objects: [], background: "#ffffff" },
    };
  }

  /** Replace the canvas contents with a stored design and reset history. */
  private async applyRecord(rec: DesignRecord): Promise<void> {
    const canvas = this.canvas;
    if (!canvas) return;
    this.restoring = true;
    clearTimeout(this.commitTimer);
    this.pendingCommit = false;
    try {
      canvas.discardActiveObject();
      this.width = clamp(rec.width, MIN_CANVAS, MAX_CANVAS);
      this.height = clamp(rec.height, MIN_CANVAS, MAX_CANVAS);
      await canvas.loadFromJSON(rec.canvas);
      if (this.canvas !== canvas) return;
      this.decorateAll();
    } catch (err) {
      console.error("Failed to load design", err);
      canvas.clear();
      canvas.backgroundColor = "#ffffff";
      store.get().showToast("That design could not be fully restored.", "error");
    } finally {
      this.restoring = false;
    }
    store.set({
      designId: rec.id,
      name: rec.name,
      width: this.width,
      height: this.height,
      background: this.backgroundColor(),
      selection: null,
    });
    this.fit();
    this.resetHistory();
    this.syncCounts();
  }

  /* ------------------------------------------------------------------ events */

  private bindEvents(canvas: Canvas): void {
    canvas.on("object:added", (e) => {
      if (e.target) this.decorate(e.target);
      this.syncCounts();
      this.commit();
    });
    canvas.on("object:removed", () => {
      this.syncCounts();
      this.commit();
    });
    canvas.on("object:modified", (e) => {
      const t = e.target;
      if (t instanceof Textbox && Math.round(t.fontSize) !== t.fontSize) {
        t.set({ fontSize: Math.round(t.fontSize) });
        t.setCoords();
      }
      this.syncSelectionSoon();
      this.commit();
    });
    canvas.on("object:moving", () => this.syncSelectionSoon());
    canvas.on("object:rotating", () => this.syncSelectionSoon());
    canvas.on("object:scaling", (e) => {
      this.normaliseScaling(e.target, e.transform?.corner);
      this.syncSelectionSoon();
    });
    canvas.on("selection:created", () => this.syncSelection());
    canvas.on("selection:updated", () => this.syncSelection());
    canvas.on("selection:cleared", () => this.syncSelection());
    canvas.on("text:changed", () => this.syncSelectionSoon());
  }

  /**
   * Rectangles and text boxes bake scaling into width/height (and font size for corner drags)
   * so strokes, corner radii and text wrapping never get distorted.
   */
  private normaliseScaling(obj: FabricObject | undefined, corner: string | undefined): void {
    if (!obj || obj instanceof ActiveSelection) return;
    if (obj instanceof Textbox) {
      if (corner === "ml" || corner === "mr") {
        obj.set({ width: Math.max(40, obj.width * obj.scaleX), scaleX: 1, scaleY: 1 });
      } else {
        const s = obj.scaleX;
        obj.set({
          fontSize: Math.max(6, obj.fontSize * s),
          width: Math.max(40, obj.width * s),
          scaleX: 1,
          scaleY: 1,
        });
      }
    } else if (obj instanceof Rect) {
      obj.set({
        width: Math.max(2, obj.width * obj.scaleX),
        height: Math.max(2, obj.height * obj.scaleY),
        scaleX: 1,
        scaleY: 1,
      });
    }
  }

  private decorate(obj: FabricObject): void {
    obj.set({
      cornerColor: "#ffffff",
      cornerStrokeColor: ACCENT,
      cornerStyle: "circle",
      cornerSize: 11,
      touchCornerSize: 28,
      transparentCorners: false,
      borderColor: ACCENT,
      borderScaleFactor: 1.5,
      borderOpacityWhenMoving: 0.5,
      strokeUniform: true,
      lockScalingFlip: true,
      snapAngle: 15,
      snapThreshold: 4,
    });
    if (obj instanceof Textbox || obj instanceof Line) {
      obj.setControlsVisibility({ mt: false, mb: false });
    }
  }

  private decorateAll(): void {
    this.canvas?.getObjects().forEach((o) => this.decorate(o));
  }

  /* ------------------------------------------------------------------ view / zoom */

  setViewportSize(width: number, height: number): void {
    this.viewport = { width, height };
    if (this.fitMode && this.canvas) this.fit();
  }

  private fitZoom(): number {
    const { width, height } = this.viewport;
    if (!width || !height) return 1;
    const z = Math.min((width - VIEW_PADDING * 2) / this.width, (height - VIEW_PADDING * 2) / this.height, 1);
    return clamp(round(z, 3), MIN_ZOOM, MAX_ZOOM);
  }

  fit(): void {
    this.fitMode = true;
    this.zoom = this.fitZoom();
    this.applyView();
  }

  setZoom(z: number, opts: { manual?: boolean } = { manual: true }): void {
    if (opts.manual !== false) this.fitMode = false;
    this.zoom = clamp(round(z, 3), MIN_ZOOM, MAX_ZOOM);
    this.applyView();
  }

  zoomIn(): void {
    const next = ZOOM_STEPS.find((s) => s > this.zoom + 0.001) ?? MAX_ZOOM;
    this.setZoom(next);
  }

  zoomOut(): void {
    const prev = [...ZOOM_STEPS].reverse().find((s) => s < this.zoom - 0.001) ?? MIN_ZOOM;
    this.setZoom(prev);
  }

  private applyView(): void {
    const canvas = this.canvas;
    if (!canvas) return;
    canvas.setDimensions({
      width: Math.round(this.width * this.zoom),
      height: Math.round(this.height * this.zoom),
    });
    canvas.setZoom(this.zoom);
    canvas.requestRenderAll();
    store.set({ zoom: this.zoom, fitMode: this.fitMode, width: this.width, height: this.height });
  }

  /* ------------------------------------------------------------------ adding elements */

  private place(obj: FabricObject): void {
    const canvas = this.canvas!;
    const offset = (canvas.getObjects().length % 6) * 26;
    obj.set({
      left: (this.width - obj.width * obj.scaleX) / 2 + offset,
      top: (this.height - obj.height * obj.scaleY) / 2 + offset,
    });
    obj.setCoords();
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
  }

  addText(preset: TextPreset): void {
    if (!this.canvas) return;
    const u = Math.min(this.width, this.height) / 1080;
    const text = new Textbox(preset.sample, {
      width: Math.max(160, Math.min(this.width * 0.7, 760 * u + 120)),
      fontFamily: preset.fontFamily,
      fontSize: Math.round(preset.fontSize * u),
      fontWeight: preset.fontWeight,
      fontStyle: preset.italic ? "italic" : "normal",
      fill: preset.fill ?? "#16181d",
      strokeWidth: 0,
      textAlign: preset.textAlign ?? "left",
      lineHeight: 1.15,
    });
    this.place(text);
  }

  addShape(kind: ShapeKind, fill: string = ACCENT): void {
    if (!this.canvas) return;
    const u = Math.min(this.width, this.height) / 1080;
    let obj: FabricObject;
    switch (kind) {
      case "rect":
        obj = new Rect({ width: 360 * u, height: 360 * u, fill, strokeWidth: 0 });
        break;
      case "rounded":
        obj = new Rect({ width: 360 * u, height: 360 * u, rx: 40 * u, ry: 40 * u, fill, strokeWidth: 0 });
        break;
      case "pill":
        obj = new Rect({ width: 520 * u, height: 170 * u, rx: 85 * u, ry: 85 * u, fill, strokeWidth: 0 });
        break;
      case "circle":
        obj = new Circle({ radius: 180 * u, fill, strokeWidth: 0 });
        break;
      case "ellipse":
        obj = new Circle({ radius: 120 * u, scaleX: 1.7, fill, strokeWidth: 0 });
        break;
      case "line":
      case "line-thick":
      case "line-dashed": {
        const thick = kind === "line-thick";
        obj = new Line([0, 0, 420 * u, 0], {
          stroke: fill === ACCENT ? "#16181d" : fill,
          strokeWidth: (thick ? 18 : 6) * u,
          strokeLineCap: "round",
          strokeDashArray: kind === "line-dashed" ? [18 * u, 14 * u] : null,
          padding: 8,
        });
        break;
      }
    }
    this.place(obj);
  }

  async addImage(src: string): Promise<void> {
    if (!this.canvas) return;
    const img = await FabricImage.fromURL(src);
    if (!this.canvas) return;
    const scale = Math.min(1, (this.width * 0.7) / img.width, (this.height * 0.7) / img.height);
    img.set({ scaleX: scale, scaleY: scale });
    this.place(img);
  }

  /* ------------------------------------------------------------------ selection */

  private asInfo(obj: FabricObject): SelectionInfo {
    const base = {
      left: round(obj.left, 1),
      top: round(obj.top, 1),
      // width * scale (not getScaledWidth, which also adds the stroke width)
      width: round(obj.width * (obj.scaleX ?? 1), 1),
      height: round(obj.height * (obj.scaleY ?? 1), 1),
      angle: round(((obj.angle % 360) + 360) % 360, 1),
      opacity: obj.opacity ?? 1,
      stroke: typeof obj.stroke === "string" ? obj.stroke : "#16181d",
      strokeWidth: obj.strokeWidth ?? 0,
      radius: 0,
      text: "",
      fontFamily: "Arial",
      fontSize: 48,
      fontWeight: 400,
      italic: false,
      underline: false,
      textAlign: "left" as const,
      count: 1,
      canReorder: true,
    };
    const fillOf = (o: FabricObject) => (typeof o.fill === "string" ? o.fill : null);

    if (obj instanceof ActiveSelection) {
      return { ...base, kind: "multi", count: obj.size(), color: null, canReorder: false };
    }
    if (obj instanceof IText) {
      const w = obj.fontWeight;
      const weight = typeof w === "number" ? w : w === "bold" ? 700 : parseInt(String(w), 10) || 400;
      return {
        ...base,
        kind: "text",
        color: fillOf(obj),
        text: obj.text,
        fontFamily: String(obj.fontFamily),
        fontSize: round(obj.fontSize, 0),
        fontWeight: weight,
        italic: obj.fontStyle === "italic",
        underline: !!obj.underline,
        textAlign: (["left", "center", "right"].includes(obj.textAlign) ? obj.textAlign : "left") as "left",
      };
    }
    if (obj instanceof Line) {
      return { ...base, kind: "line", color: typeof obj.stroke === "string" ? obj.stroke : "#16181d" };
    }
    if (obj instanceof Rect) {
      return { ...base, kind: "rect", color: fillOf(obj), radius: round(obj.rx ?? 0, 0) };
    }
    if (obj instanceof Circle) {
      return { ...base, kind: "circle", color: fillOf(obj) };
    }
    return { ...base, kind: "image", color: null };
  }

  private syncSelection(): void {
    cancelAnimationFrame(this.selectionFrame);
    const obj = this.canvas?.getActiveObject();
    if (obj instanceof ActiveSelection) this.decorate(obj);
    store.set({ selection: obj ? this.asInfo(obj) : null });
  }

  private syncSelectionSoon(): void {
    if (this.selectionFrame) return;
    this.selectionFrame = requestAnimationFrame(() => {
      this.selectionFrame = 0;
      this.syncSelection();
    });
  }

  private syncCounts(): void {
    store.set({ objectCount: this.canvas?.getObjects().length ?? 0 });
  }

  /* ------------------------------------------------------------------ editing */

  updateSelected(patch: SelectionPatch, commitDelay = 350): void {
    const canvas = this.canvas;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    const multi = obj instanceof ActiveSelection;
    const targets: FabricObject[] = multi ? obj.getObjects() : [obj];

    // geometry
    if (patch.left !== undefined) obj.set({ left: patch.left });
    if (patch.top !== undefined) obj.set({ top: patch.top });
    if (patch.angle !== undefined) {
      const centre = obj.getCenterPoint();
      obj.rotate(patch.angle);
      obj.setPositionByOrigin(centre, "center", "center");
    }
    if (!multi) {
      if (patch.width !== undefined) {
        const w = Math.max(1, patch.width);
        if (obj instanceof Rect || obj instanceof Textbox) obj.set({ width: w / (obj.scaleX || 1) });
        else if (obj.width > 0) obj.set({ scaleX: w / obj.width });
      }
      if (patch.height !== undefined && !(obj instanceof Textbox)) {
        const h = Math.max(1, patch.height);
        if (obj instanceof Rect) obj.set({ height: h / (obj.scaleY || 1) });
        else if (obj.height > 0) obj.set({ scaleY: h / obj.height });
      }
    }

    // appearance
    for (const t of targets) {
      if (patch.opacity !== undefined) t.set({ opacity: clamp(patch.opacity, 0, 1) });
      if (patch.color !== undefined) {
        if (t instanceof Line) t.set({ stroke: patch.color });
        else if (t instanceof IText || t instanceof Rect || t instanceof Circle) t.set({ fill: patch.color });
      }
      if (t instanceof Rect || t instanceof Circle) {
        if (patch.stroke !== undefined) t.set({ stroke: patch.stroke });
      }
      if (patch.strokeWidth !== undefined && (t instanceof Rect || t instanceof Circle || t instanceof Line)) {
        t.set({ strokeWidth: Math.max(0, patch.strokeWidth) });
      }
      if (patch.radius !== undefined && t instanceof Rect) {
        const r = Math.max(0, patch.radius);
        t.set({ rx: r, ry: r });
      }
      if (t instanceof IText) {
        if (patch.text !== undefined) t.set({ text: patch.text });
        if (patch.fontFamily !== undefined) t.set({ fontFamily: patch.fontFamily });
        if (patch.fontSize !== undefined) t.set({ fontSize: clamp(patch.fontSize, 4, 800) });
        if (patch.fontWeight !== undefined) t.set({ fontWeight: patch.fontWeight });
        if (patch.italic !== undefined) t.set({ fontStyle: patch.italic ? "italic" : "normal" });
        if (patch.underline !== undefined) t.set({ underline: patch.underline });
        if (patch.textAlign !== undefined) t.set({ textAlign: patch.textAlign });
      }
      t.setCoords();
    }
    obj.setCoords();
    canvas.requestRenderAll();
    this.syncSelection();
    this.commit(commitDelay);
  }

  deleteSelected(): void {
    const canvas = this.canvas;
    if (!canvas) return;
    const active = canvas.getActiveObjects();
    if (!active.length) return;
    canvas.discardActiveObject();
    active.forEach((o) => canvas.remove(o));
    canvas.requestRenderAll();
  }

  async duplicateSelected(): Promise<void> {
    const canvas = this.canvas;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const clone = await active.clone();
    if (!this.canvas) return;
    canvas.discardActiveObject();
    clone.set({ left: clone.left + 28, top: clone.top + 28, evented: true });
    if (clone instanceof ActiveSelection) {
      clone.canvas = canvas;
      clone.forEachObject((o) => canvas.add(o));
    } else {
      canvas.add(clone);
    }
    clone.setCoords();
    canvas.setActiveObject(clone);
    canvas.requestRenderAll();
  }

  reorder(action: "forward" | "backward" | "front" | "back"): void {
    const canvas = this.canvas;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj || obj instanceof ActiveSelection) return;
    if (action === "forward") canvas.bringObjectForward(obj);
    if (action === "backward") canvas.sendObjectBackwards(obj);
    if (action === "front") canvas.bringObjectToFront(obj);
    if (action === "back") canvas.sendObjectToBack(obj);
    canvas.requestRenderAll();
    this.commit();
  }

  nudge(dx: number, dy: number): void {
    const canvas = this.canvas;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    obj.set({ left: obj.left + dx, top: obj.top + dy });
    obj.setCoords();
    canvas.requestRenderAll();
    this.syncSelection();
    this.commit(250);
  }

  selectAll(): void {
    const canvas = this.canvas;
    if (!canvas) return;
    const objs = canvas.getObjects();
    if (!objs.length) return;
    canvas.discardActiveObject();
    canvas.setActiveObject(objs.length === 1 ? objs[0] : new ActiveSelection(objs, { canvas }));
    canvas.requestRenderAll();
  }

  clearSelection(): void {
    this.canvas?.discardActiveObject();
    this.canvas?.requestRenderAll();
  }

  isEditingText(): boolean {
    const a = this.canvas?.getActiveObject();
    return a instanceof IText && !!a.isEditing;
  }

  /* ------------------------------------------------------------------ canvas / design */

  private backgroundColor(): string {
    const bg = this.canvas?.backgroundColor;
    return typeof bg === "string" && bg ? bg : "#ffffff";
  }

  setBackground(color: string, commitDelay = 350): void {
    const canvas = this.canvas;
    if (!canvas) return;
    canvas.backgroundColor = color;
    canvas.requestRenderAll();
    store.set({ background: color });
    this.commit(commitDelay);
  }

  setCanvasSize(width: number, height: number): void {
    if (!this.canvas) return;
    this.width = clamp(Math.round(width) || this.width, MIN_CANVAS, MAX_CANVAS);
    this.height = clamp(Math.round(height) || this.height, MIN_CANVAS, MAX_CANVAS);
    if (this.fitMode) this.zoom = this.fitZoom();
    this.applyView();
    this.commit();
  }

  setName(name: string): void {
    store.set({ name });
    this.scheduleSave(500);
  }

  async newDesign(width: number, height: number): Promise<void> {
    if (!this.canvas) return;
    this.flush();
    this.saveNow();
    await this.applyRecord(this.blankRecord(width, height));
    this.saveNow();
    this.refreshDesigns();
  }

  async openDesign(id: string): Promise<void> {
    if (!this.canvas || id === store.get().designId) return;
    const rec = storage.loadDesign(id);
    if (!rec) {
      store.get().showToast("That design could not be found.", "error");
      this.refreshDesigns();
      return;
    }
    this.flush();
    this.saveNow();
    await this.applyRecord(rec);
    storage.setCurrentId(rec.id);
    this.refreshDesigns();
  }

  async removeDesign(id: string): Promise<void> {
    const wasCurrent = id === store.get().designId;
    storage.deleteDesign(id);
    if (wasCurrent) {
      clearTimeout(this.saveTimer);
      const [next] = storage.listDesigns();
      const rec = next ? storage.loadDesign(next.id) : null;
      await this.applyRecord(rec ?? this.blankRecord());
      this.saveNow();
    }
    this.refreshDesigns();
  }

  private refreshDesigns(): void {
    store.set({ designs: storage.listDesigns() });
  }

  /* ------------------------------------------------------------------ history */

  private snapshot(): string {
    return JSON.stringify({ w: this.width, h: this.height, c: this.canvas!.toObject() });
  }

  private resetHistory(): void {
    if (!this.canvas) return;
    this.history = [this.snapshot()];
    this.historyIndex = 0;
    this.syncHistoryFlags();
  }

  private syncHistoryFlags(): void {
    store.set({
      canUndo: this.historyIndex > 0,
      canRedo: this.historyIndex < this.history.length - 1,
    });
  }

  /** Schedule a history snapshot; rapid changes (slider drags, multi-delete) coalesce into one. */
  private commit(delay = 0): void {
    if (this.restoring || !this.canvas) return;
    this.pendingCommit = true;
    clearTimeout(this.commitTimer);
    this.commitTimer = setTimeout(() => this.flush(), delay);
  }

  private flush(): void {
    clearTimeout(this.commitTimer);
    if (!this.pendingCommit || !this.canvas || this.restoring) return;
    this.pendingCommit = false;
    const snap = this.snapshot();
    if (snap === this.history[this.historyIndex]) return;
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(snap);
    if (this.history.length > MAX_HISTORY) this.history.shift();
    this.historyIndex = this.history.length - 1;
    this.syncHistoryFlags();
    this.scheduleSave();
  }

  async undo(): Promise<void> {
    this.flush();
    if (this.restoring || this.historyIndex <= 0) return;
    this.historyIndex--;
    await this.restore(this.history[this.historyIndex]);
  }

  async redo(): Promise<void> {
    this.flush();
    if (this.restoring || this.historyIndex >= this.history.length - 1) return;
    this.historyIndex++;
    await this.restore(this.history[this.historyIndex]);
  }

  private async restore(snap: string): Promise<void> {
    const canvas = this.canvas;
    if (!canvas) return;
    const data = JSON.parse(snap) as { w: number; h: number; c: Record<string, unknown> };
    this.restoring = true;
    try {
      canvas.discardActiveObject();
      this.width = data.w;
      this.height = data.h;
      await canvas.loadFromJSON(data.c);
      this.decorateAll();
    } finally {
      this.restoring = false;
    }
    if (this.fitMode) this.zoom = this.fitZoom();
    this.applyView();
    store.set({ background: this.backgroundColor(), selection: null });
    this.syncCounts();
    this.syncHistoryFlags();
    this.scheduleSave();
  }

  /* ------------------------------------------------------------------ persistence */

  private scheduleSave(delay = 500): void {
    store.set({ saveStatus: "saving" });
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveNow(), delay);
  }

  private saveNow(): void {
    clearTimeout(this.saveTimer);
    const canvas = this.canvas;
    const { designId, name, ready } = store.get();
    if (!canvas || !designId || !ready) return;
    const ok = storage.saveDesign({
      id: designId,
      name: name.trim() || "Untitled design",
      width: this.width,
      height: this.height,
      updatedAt: Date.now(),
      canvas: canvas.toObject(),
    });
    store.set({ saveStatus: ok ? "saved" : "error" });
    if (ok) this.refreshDesigns();
    else store.get().showToast("Browser storage is full — export your design to keep a copy.", "error");
  }

  /* ------------------------------------------------------------------ export */

  async exportPng(scale = 1): Promise<boolean> {
    const canvas = this.canvas;
    if (!canvas || canvas.getObjects().length === 0) return false;
    this.flush();
    const prevZoom = this.zoom;
    let url: string;
    try {
      // Render at 1:1 regardless of the on-screen zoom, then put the view back.
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      canvas.setDimensions({ width: this.width, height: this.height });
      url = canvas.toDataURL({ format: "png", multiplier: scale, enableRetinaScaling: false });
    } finally {
      canvas.setDimensions({
        width: Math.round(this.width * prevZoom),
        height: Math.round(this.height * prevZoom),
      });
      canvas.setZoom(prevZoom);
      canvas.requestRenderAll();
    }
    const blob = await (await fetch(url)).blob();
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `${sanitizeFileName(store.get().name)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
    return true;
  }

  /* ------------------------------------------------------------------ misc */

  get presets() {
    return CANVAS_PRESETS;
  }

  get palette() {
    return PALETTE;
  }
}

export const editor = new EditorController();
