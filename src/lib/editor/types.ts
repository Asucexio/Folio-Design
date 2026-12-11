export type ElementKind = "text" | "rect" | "circle" | "line" | "image" | "multi";

export interface SelectionInfo {
  kind: ElementKind;
  count: number;
  left: number;
  top: number;
  width: number;
  height: number;
  angle: number;
  opacity: number;
  /** Primary colour: text/shape fill, or line stroke. Null for images and mixed selections. */
  color: string | null;
  stroke: string;
  strokeWidth: number;
  radius: number;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  underline: boolean;
  textAlign: "left" | "center" | "right";
  canReorder: boolean;
}

export type SelectionPatch = Partial<
  Pick<
    SelectionInfo,
    | "left"
    | "top"
    | "width"
    | "height"
    | "angle"
    | "opacity"
    | "color"
    | "stroke"
    | "strokeWidth"
    | "radius"
    | "text"
    | "fontFamily"
    | "fontSize"
    | "fontWeight"
    | "italic"
    | "underline"
    | "textAlign"
  >
>;

export interface DesignMeta {
  id: string;
  name: string;
  width: number;
  height: number;
  updatedAt: number;
}

export interface DesignRecord extends DesignMeta {
  canvas: Record<string, unknown>;
}

export interface UploadedImage {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
}

export type PanelId = "elements" | "text" | "uploads" | "shapes";

export interface ToastMessage {
  id: number;
  kind: "info" | "error" | "success";
  message: string;
}
