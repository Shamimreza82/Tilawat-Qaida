/// <reference types="jest" />
import { CELL_PADDING, fitTable } from '../tableFit';

const bn = (s: string) => [{ bn: s }];

describe('fitting English words into table columns', () => {
  test('a table without English words is left as it is', () => {
    expect(fitTable([[bn('মাখরাজ'), bn('২টি')]], 14, 1.5, 300)).toBeNull();
  });

  test('a column is at least as wide as its longest word in any row', () => {
    const fit = fitTable([[bn('Makhraj 1'), bn('a b')], [bn('x'), bn('c')]], 14, 1, 300)!;
    expect(fit.scale).toBe(1);
    expect(fit.minWidths[0]).toBeGreaterThan(7 * 14 * 0.55 + CELL_PADDING);
    expect(fit.minWidths[1]).toBeLessThan(fit.minWidths[0]);
  });

  test('text shrinks only as far as needed for all columns to fit', () => {
    const rows = [[bn('pronunciation'), bn('pronunciation'), bn('pronunciation')]];
    const fit = fitTable(rows, 14, 1.5, 300)!;
    expect(fit.scale).toBeLessThan(1.5);
    expect(fit.minWidths.reduce((a, b) => a + b)).toBeLessThanOrEqual(300);
    expect(fitTable(rows, 14, 1.5, 900)!.scale).toBe(1.5);
  });

  test('a column of Arabic items keeps room for one item', () => {
    const fit = fitTable([[bn('Description'), [{ ar: 'ب' }]]], 14, 1, 300)!;
    expect(fit.minWidths[1]).toBeGreaterThanOrEqual(48 + CELL_PADDING);
  });
});
