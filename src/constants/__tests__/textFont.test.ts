import { fonts, textFont } from '../theme';

const BENGALI = '\u09AC\u09BE\u0982\u09B2\u09BE';

describe('textFont', () => {
  it('uses Nunito for English mode only', () => {
    expect(textFont('en', false, 'Lesson 1')).toBe(fonts.english);
    expect(textFont('en', true, ['Lesson ', 1])).toBe(fonts.englishBold);
    expect(textFont('bn', false, 'Lesson 1')).toBe(fonts.bengali);
    expect(textFont('bn', true)).toBe(fonts.bengaliBold);
  });

  it('keeps the Bengali font for Bengali text in English mode', () => {
    expect(textFont('en', false, BENGALI)).toBe(fonts.bengali);
    expect(textFont('en', true, ['Language: ', [BENGALI]])).toBe(fonts.bengaliBold);
  });
});
