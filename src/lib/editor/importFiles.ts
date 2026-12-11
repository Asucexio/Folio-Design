import { processImageFile } from "../images";
import type { UploadedImage } from "./types";
import { editor } from "./controller";
import { useEditorStore } from "@/store/editorStore";

/** Reads local image files, remembers them in the Uploads panel and places them on the canvas. */
export async function importImageFiles(files: Iterable<File>): Promise<void> {
  const { addUploads, showToast } = useEditorStore.getState();
  const list = [...files].filter((f) => f.type.startsWith("image/"));
  if (!list.length) {
    showToast("Only image files (PNG, JPG, WebP, SVG) can be added.", "error");
    return;
  }
  const added: UploadedImage[] = [];
  for (const file of list) {
    try {
      const img = await processImageFile(file);
      await editor.addImage(img.src);
      added.push(img);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "That image could not be added.", "error");
    }
  }
  if (added.length) addUploads(added);
}
