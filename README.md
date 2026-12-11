# Folio — a mini Canva-style design editor

A frontend-only graphic design editor: add text, shapes, lines and your own images to a canvas,
style and arrange them, then export a PNG. Everything runs in the browser; designs autosave to `localStorage`.

**Stack:** Next.js (App Router) · React · TypeScript · Tailwind CSS · Zustand · Fabric.js 6 · Lucide

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Features
- **Canvas** — select, drag, resize (handles), rotate, delete, zoom (buttons, slider, Ctrl+scroll, fit).
- **Add** — text boxes (heading/subheading/body/combos), rectangles, rounded shapes, circles, ellipses, lines, local images (button or drag-and-drop).
- **Customise** — text content, font, size, weight, italic/underline, alignment, colours, borders, corner radius, opacity, W/H/X/Y, rotation, layer order, duplicate.
- **Designs** — new blank design (size presets or custom), rename, multiple saved designs, undo/redo (100 steps), autosave + restore on refresh, PNG export at 1× or 2×.
- **Shortcuts** — Del, Ctrl+Z / Ctrl+Shift+Z, Ctrl+D, Ctrl+A, arrows (Shift = ×10), Esc, Ctrl +/−/0.

## Architecture
```
src/
  store/editorStore.ts          Zustand: UI + mirrored editor state (selection snapshot, zoom, history flags…)
  lib/editor/controller.ts      EditorController: ALL Fabric logic — elements, edits, history, zoom, save, export
  lib/editor/importFiles.ts     image import pipeline        lib/images.ts   local downscaling
  lib/storage.ts                localStorage persistence     lib/constants.ts presets, palettes, fonts
  components/editor/            EditorLayout, TopToolbar, LeftSidebar, DesignCanvas, PropertiesPanel,
                                TextToolbar, ElementsPanel, UploadsPanel, ZoomControls, ExportButton, …
  components/ui/                ColorField, NumberField, IconButton, Toast
```
Components never touch Fabric objects: the controller publishes a plain `SelectionInfo` snapshot to the store and
exposes methods (`editor.addShape()`, `editor.updateSelected()`, `editor.undo()` …).

## Notes
- History is snapshot-based (canvas JSON); rapid changes such as slider drags coalesce into one undo step.
- Text boxes bake scaling into width / font size, and rectangles into width / height, so strokes and radii never distort.
- Uploaded rasters are downscaled to ≤1600 px so designs fit in the ~5 MB localStorage quota; a toast appears if storage is full.
- Fonts are the system fonts listed in `constants.ts`, so exports match what you see on your machine.
