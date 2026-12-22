import { stopTable, verse } from '../authoring';
import { splitArabic } from '../audioId';

describe('verse', () => {
  it('splits like splitArabic and keeps no marks when one separator is used between segments', () => {
    const line = 'مَا فِى الْقُبُوْرِ • مَا الْقَارِعَةُ • عِلْمَ الْيَقِيْنِ';
    const v = verse('p000.lines', [line], '•');
    expect(v.lines[0].map((e) => e.ar)).toEqual(splitArabic(line));
    expect(v.marks).toBeUndefined();
  });

  it('keeps a mark printed at the end of a line', () => {
    const v = verse('p000.lines', ['مَا الْقَارِعَةُ • عِلْمَ الْيَقِيْنِ •'], '•');
    expect(v.marks).toEqual([['•', '•']]);
  });

  it('records the printed mark after each segment when a line mixes them', () => {
    const v = verse('p000.lines', ['اِلَّآ اِبْلِيْسَ ○ قٓ • وَالْقُرْاٰنِ الْمَجِيْدِ ○'], '•');
    expect(v.lines[0].map((e) => e.ar)).toEqual(['اِلَّآ اِبْلِيْسَ', 'قٓ', 'وَالْقُرْاٰنِ الْمَجِيْدِ']);
    expect(v.marks).toEqual([['○', '•', '○']]);
  });

  it('keeps ayah numbers, pause and ruku signs in the mark, and joins lines with flow', () => {
    const v = verse(
      'p000.surah',
      ['تَبَّتْ يَدَا اَبِيْ لَهَبٍ وَّتَبَّ ۝١ؕ مَآ اَغْنٰى عَنْهُ مَالُهٗ', 'وَمَا كَسَبَ ۝٢ع'],
      '۝',
      { flow: true },
    );
    expect(v.lines).toHaveLength(1);
    expect(v.lines[0].map((e) => e.ar)).toEqual(['تَبَّتْ يَدَا اَبِيْ لَهَبٍ وَّتَبَّ', 'مَآ اَغْنٰى عَنْهُ مَالُهٗ وَمَا كَسَبَ']);
    expect(v.marks).toEqual([['۝١ؕ', '۝٢ع']]);
  });
});

describe('ownClips', () => {
  const line = 'مَلِكِ النَّاسِ ○ اِلٰهِ النَّاسِ';

  it('gives only the listed item a clip for its page and keeps its element ID', () => {
    const shared = verse('p000.surah', [line]).lines[0];
    const own = verse('p000.surah', [line], '○', { ownClips: ['اِلٰهِ النَّاسِ'] }).lines[0];
    expect(own.map((e) => e.id)).toEqual(shared.map((e) => e.id));
    expect(own[0].audioId).toBe(shared[0].audioId);
    expect(own[1].audioId).toBe(`${shared[1].audioId}.p000`);
  });

  it('rejects text that is not an item of the section', () => {
    expect(() => verse('p000.surah', [line], '○', { ownClips: ['مَلِكِ'] })).toThrow('ownClips');
  });
});

describe('stopTable', () => {
  const t = stopTable('p000.words', 3, ['نَوْمُ ○', 'خَوْفِ ○', 'بَيْتِ ○', 'صَيْفِ ○']);

  it('makes the word tappable without the stop circle and shows the circle beside it', () => {
    const first = t.rows[0].cells[2]; // reading order is right to left
    expect(first).toEqual([{ ar: 'نَوْمُ', el: expect.objectContaining({ ar: 'نَوْمُ' }) }, { ar: '○' }]);
  });

  it('lays rows out left to right and pads the last row on the left', () => {
    expect(t.rows).toHaveLength(2);
    expect(t.rows[0].cells.map((c) => (c[0] as { ar: string }).ar)).toEqual(['بَيْتِ', 'خَوْفِ', 'نَوْمُ']);
    expect(t.rows[1].cells.map((c) => c.length)).toEqual([0, 0, 2]);
  });
});
