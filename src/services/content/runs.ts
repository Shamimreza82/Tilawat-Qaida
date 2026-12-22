/** Right-to-left grouping of mixed lines. Pure, so it is unit-tested apart from the reader. */
import type { Run } from '@/types/content';

/** A forced line break (`br`). */
export const isBreak = (r: Run) => 'bn' in r && r.bn === '\n';
export const arabicOnly = (runs: Run[]) => runs.length > 0 && runs.every((r) => 'ar' in r);

/** Has words that read left to right: Bengali, or English in a translated line. */
const hasWords = (r: Run) => 'bn' in r && /[\u0980-\u09FFA-Za-z]/.test(r.bn);

export type RunItem = { run: Run; i: number } | { rtl: { run: Run; i: number }[] };

/**
 * Arabic inside a Bengali or English line must still read right-to-left. Consecutive Arabic runs ("ق ط ب ج د")
 * become one right-to-left group; a whole line without such words ("ء - اَ اِ اُ اْ", or a table
 * cell "اَقْ ↑") is one right-to-left group, punctuation included.
 */
export function groupRtl(runs: Run[]): RunItem[] {
  const items: RunItem[] = [];
  let line: { run: Run; i: number }[] = [];
  const flushLine = () => {
    if (line.length > 0 && line.some((x) => 'ar' in x.run) && !line.some((x) => hasWords(x.run))) {
      items.push({ rtl: line });
    } else {
      let open = false; // the last item is a right-to-left group that may still grow
      line.forEach((x, k) => {
        const last = items[items.length - 1];
        const group = open && last && 'rtl' in last ? last : null;
        const next = line[k + 1];
        if ('ar' in x.run) {
          if (group) group.rtl.push(x);
          else items.push({ rtl: [x] });
          open = true;
        } else if (group && !hasWords(x.run) && next && 'ar' in next.run) {
          // Punctuation between Arabic runs ("ي ر م ل و ن = يَرْمَلُونَ") reads with them.
          group.rtl.push(x);
        } else {
          items.push(x);
          open = false;
        }
      });
    }
    line = [];
  };
  runs.forEach((run, i) => {
    if (isBreak(run)) {
      flushLine();
      items.push({ run, i });
    } else line.push({ run, i });
  });
  flushLine();
  return items;
}
