import type { UploadedImage } from "./editor/types";
import { uid } from "./utils";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_DIMENSION = 1600;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image could not be read."));
    img.src = src;
  });
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("This file could not be read."));
    reader.readAsDataURL(file);
  });
}

/**
 * Reads a local image file entirely in the browser. Large rasters are downscaled so the
 * design still fits in localStorage.
 */
export async function processImageFile(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) throw new Error(`“${file.name}” is not an image.`);
  if (file.size > MAX_FILE_BYTES) throw new Error(`“${file.name}” is larger than 25 MB.`);

  const base = { id: uid(), name: file.name.replace(/\.[^.]+$/, "") };

  if (file.type === "image/svg+xml") {
    const src = await readAsDataUrl(file);
    const img = await loadImage(src);
    return { ...base, src, width: img.naturalWidth || 512, height: img.naturalHeight || 512 };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser cannot process images.");
    ctx.drawImage(img, 0, 0, width, height);
    const keepAlpha = file.type === "image/png" || file.type === "image/webp" || file.type === "image/gif";
    const src = keepAlpha ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.88);
    return { ...base, src, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
