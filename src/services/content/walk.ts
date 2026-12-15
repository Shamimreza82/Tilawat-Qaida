import type { BookPage, Element, Run, Section } from '@/types/content';

function fromRuns(runs: Run[], out: Element[]) {
  for (const r of runs) if ('ar' in r && r.el) out.push(r.el);
}

function fromSection(s: Section, out: Element[]) {
  switch (s.kind) {
    case 'grid':
      out.push(...s.cells);
      break;
    case 'groups':
      for (const row of s.rows) out.push(...row.cells);
      break;
    case 'verse':
      for (const line of s.lines) out.push(...line);
      break;
    case 'heading':
    case 'paragraph':
      fromRuns(s.runs, out);
      break;
    case 'table':
      for (const h of s.header ?? []) fromRuns(h, out);
      for (const row of s.rows) for (const c of row.cells) fromRuns(c, out);
      break;
    case 'exercise':
      fromRuns(s.prompt, out);
      for (const b of s.body ?? []) fromSection(b, out);
      break;
    case 'banner':
      break;
  }
}

/** Every tappable element on a page, in reading order. */
export function collectElements(page: BookPage): Element[] {
  const out: Element[] = [];
  for (const s of page.sections) fromSection(s, out);
  return out;
}

/** Every piece of printed text on a page (for validation against the extraction). */
export function collectTexts(page: BookPage): { script: 'ar' | 'bn'; text: string; where: string }[] {
  const out: { script: 'ar' | 'bn'; text: string; where: string }[] = [];
  const runs = (rs: Run[], where: string) => {
    for (const r of rs) {
      if ('bn' in r) out.push({ script: 'bn', text: r.bn, where });
      else out.push({ script: 'ar', text: r.ar, where });
    }
  };
  const sec = (s: Section) => {
    switch (s.kind) {
      case 'banner':
        if (s.bn) out.push({ script: 'bn', text: s.bn, where: s.id });
        if (s.ar) out.push({ script: 'ar', text: s.ar, where: s.id });
        break;
      case 'heading':
      case 'paragraph':
        runs(s.runs, s.id);
        break;
      case 'grid':
        for (const c of s.cells) out.push({ script: 'ar', text: c.ar, where: c.id });
        if (s.caption) out.push({ script: 'bn', text: s.caption, where: s.id });
        break;
      case 'groups':
        for (const r of s.rows) {
          out.push({ script: 'bn', text: r.label, where: r.id });
          for (const c of r.cells) out.push({ script: 'ar', text: c.ar, where: c.id });
        }
        break;
      case 'verse':
        for (const l of s.lines) for (const e of l) out.push({ script: 'ar', text: e.ar, where: e.id });
        break;
      case 'table':
        for (const h of s.header ?? []) runs(h, s.id);
        for (const r of s.rows) for (const c of r.cells) runs(c, r.id);
        break;
      case 'exercise':
        runs(s.prompt, s.id);
        for (const b of s.body ?? []) sec(b);
        break;
    }
  };
  for (const s of page.sections) sec(s);
  return out;
}
