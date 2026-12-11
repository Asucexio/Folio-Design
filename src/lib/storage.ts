import type { DesignMeta, DesignRecord } from "./editor/types";

const INDEX_KEY = "folio:index";
const CURRENT_KEY = "folio:current";
const designKey = (id: string) => `folio:design:${id}`;

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function listDesigns(): DesignMeta[] {
  const index = read<DesignMeta[]>(INDEX_KEY) ?? [];
  return index.filter((m) => m && typeof m.id === "string").sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadDesign(id: string): DesignRecord | null {
  const rec = read<DesignRecord>(designKey(id));
  if (!rec || typeof rec.width !== "number" || typeof rec.canvas !== "object") return null;
  return rec;
}

export function getCurrentId(): string | null {
  try {
    return window.localStorage.getItem(CURRENT_KEY);
  } catch {
    return null;
  }
}

export function setCurrentId(id: string): void {
  try {
    window.localStorage.setItem(CURRENT_KEY, id);
  } catch {
    /* ignore */
  }
}

/** Returns false when the browser refused the write (quota exceeded, private mode, ...). */
export function saveDesign(rec: DesignRecord): boolean {
  try {
    window.localStorage.setItem(designKey(rec.id), JSON.stringify(rec));
    const meta: DesignMeta = {
      id: rec.id,
      name: rec.name,
      width: rec.width,
      height: rec.height,
      updatedAt: rec.updatedAt,
    };
    const index = (read<DesignMeta[]>(INDEX_KEY) ?? []).filter((m) => m.id !== rec.id);
    index.push(meta);
    window.localStorage.setItem(INDEX_KEY, JSON.stringify(index));
    window.localStorage.setItem(CURRENT_KEY, rec.id);
    return true;
  } catch {
    return false;
  }
}

export function deleteDesign(id: string): void {
  try {
    window.localStorage.removeItem(designKey(id));
    const index = (read<DesignMeta[]>(INDEX_KEY) ?? []).filter((m) => m.id !== id);
    window.localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  } catch {
    /* ignore */
  }
}
