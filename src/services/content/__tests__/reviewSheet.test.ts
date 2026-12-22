/// <reference types="jest" />
import { reviewRows, reviewSheet } from '../../../../scripts/review-sheet';
import { ENGLISH } from '../translate';

const row = (over: object) => ({
  where: 'Page 1',
  key: 'p.x#1',
  bn: 'ক {1}',
  en: 'A {1}',
  arabic: [{ ar: 'بَ' }],
  ...over,
});

describe('English review sheet', () => {
  test('has every translated line once: dua meanings, then lessons, then pages', () => {
    const rows = reviewRows();
    expect(rows.map((r) => r.key).sort()).toEqual(Object.keys(ENGLISH.lines).sort());
    const group = rows.map((r) => (r.key.startsWith('p050.') ? 0 : r.key.startsWith('lesson.') ? 1 : 2));
    expect(group).toEqual([...group].sort());
  });

  test('writes one table row per line, with the Arabic in place and right-to-left', () => {
    const html = reviewSheet([row({}), row({ key: 'p.x#2' })]);
    expect(html.match(/<tr data-key=/g)).toHaveLength(2);
    expect(html).toContain('A <span dir="rtl" lang="ar">بَ</span>');
    expect(html).toContain('ক <span dir="rtl" lang="ar">بَ</span>');
    expect(html).not.toContain('{1}');
  });

  test('escapes text', () => {
    const html = reviewSheet([row({ en: '<b> & "x" {1}' })]);
    expect(html).toContain('&lt;b&gt; &amp; &quot;x&quot; ');
    expect(html).not.toContain('<b>');
  });
});
