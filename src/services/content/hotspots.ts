/** Tap areas on the original scan (generated from the DOCX text boxes by content:build). Pure data. */
import { HOTSPOTS } from '../../../content/generated/hotspots';
import type { PageId } from '@/types/content';

export interface Hotspot {
  elementId: string;
  /** 0–1 fractions of the scan image. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const cache = new Map<PageId, Hotspot[]>();

export function hotspotsFor(id: PageId): Hotspot[] {
  let list = cache.get(id);
  if (!list) {
    list = (HOTSPOTS[id] ?? []).map(([elementId, x, y, w, h]) => ({ elementId, x, y, w, h }));
    cache.set(id, list);
  }
  return list;
}
