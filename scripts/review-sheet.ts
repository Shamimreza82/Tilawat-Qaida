/** The printable sheet on which the Qari or proofreader checks the English against the Bengali. */
import { LESSONS, PAGE_NUMBERS, getPage } from '../src/services/content/pages';
import { ENGLISH, lessonLines, pageLines, type SourceLine } from '../src/services/content/translate';

export interface ReviewRow extends SourceLine {
  where: string;
  en: string;
}

/** Dua meanings carry the most weight, so their page comes first. */
const FIRST = 'p050';

const toRow =
  (where: string) =>
  (l: SourceLine): ReviewRow => ({ ...l, where, en: ENGLISH.lines[l.key]?.en ?? '' });

export function reviewRows(): ReviewRow[] {
  const pages = PAGE_NUMBERS.map((n) => ({ page: getPage(n), where: `Page ${n}` }));
  const rows = (ps: typeof pages) => ps.flatMap((p) => pageLines(p.page).map(toRow(p.where)));
  return [
    ...rows(pages.filter((p) => p.page.id === FIRST)),
    ...LESSONS.flatMap((l) => lessonLines(l).map(toRow('Lesson list'))),
    ...rows(pages.filter((p) => p.page.id !== FIRST)),
  ];
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const withArabic = (text: string, row: ReviewRow) =>
  escape(text).replace(/\{(\d+)\}/g, (_, n) => {
    const run = row.arabic[Number(n) - 1];
    return run && 'ar' in run ? `<span dir="rtl" lang="ar">${escape(run.ar)}</span>` : '';
  });

export function reviewSheet(rows: ReviewRow[]): string {
  const body = rows
    .map(
      (r) =>
        `<tr data-key="${escape(r.key)}"><td>${escape(r.where)}<br><small>${escape(r.key)}</small></td>` +
        `<td lang="bn">${withArabic(r.bn, r)}</td><td lang="en">${withArabic(r.en, r)}</td><td></td></tr>`,
    )
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>English translation review: As Sirat Tilawat Qaida</title>
<style>
body { font: 15px/1.6 'Noto Serif Bengali', 'Nirmala UI', serif; margin: 24px; color: #111; background: #fff; }
table { border-collapse: collapse; width: 100%; table-layout: fixed; }
th, td { border: 1px solid #888; padding: 6px 8px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
td { white-space: pre-wrap; }
th:first-child { width: 15%; }
[lang=ar] { font: 22px/1.7 'Noto Naskh Arabic', 'Traditional Arabic', serif; margin: 0 3px; }
small { color: #555; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
</style>
</head>
<body>
<h1>English translation review</h1>
<p>This English is a draft. Please compare each line with the Bengali and write any change in the last column. ${rows.length} lines.</p>
<table>
<thead><tr><th>Where</th><th>Bengali (printed)</th><th>English (draft)</th><th>Correction</th></tr></thead>
<tbody>
${body}
</tbody>
</table>
</body>
</html>
`;
}
