/** Tap areas on the original scan (generated from the DOCX text boxes by content:build). Pure data. */
import { HOTSPOTS } from '../../../content/generated/hotspots';

export interface Hotspot {
  elementId: string;
  /** 0–1 fractions of the scan image. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const cache = new Map<number, Hotspot[]>();

export function hotspotsFor(printed: number): Hotspot[] {
  let list = cache.get(printed);
  if (!list) {
    list = (HOTSPOTS[printed] ?? []).map(([elementId, x, y, w, h]) => ({ elementId, x, y, w, h }));
    cache.set(printed, list);
  }
  return list;
}
