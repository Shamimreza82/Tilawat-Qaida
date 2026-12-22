/// <reference types="jest" />
import { bn, en, formatNumber } from '..';

type Leaf = { path: string; text: string };

/** Every string in a dictionary; entries that take values are called with 1. */
function leaves(node: unknown, path = ''): Leaf[] {
  if (typeof node === 'string') return [{ path, text: node }];
  if (typeof node === 'function') return [{ path, text: node(...Array.from({ length: node.length }, () => 1)) }];
  return Object.entries(node as object).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

describe('interface dictionaries', () => {
  it('formats numbers and plurals', () => {
    expect(formatNumber('0.75', 'bn')).toBe('০.৭৫');
    expect(bn.common.num(17)).toBe('১৭');
    expect(en.common.num(17)).toBe('17');
    expect(en.common.pages(1)).toBe('1 page');
    expect(en.common.pages(2)).toBe('2 pages');
  });

  it('names one page or a range', () => {
    expect(en.common.pageRange(5, 5)).toBe('Page 5');
    expect(en.common.pageRange(5, 6)).toBe('Pages 5–6');
    expect(bn.common.pageRange(5, 6)).toBe('পৃষ্ঠা ৫–৬');
  });

  it('has the same entries in both languages, lists included', () => {
    expect(leaves(en).map((l) => l.path)).toEqual(leaves(bn).map((l) => l.path));
  });

  it('has English text without Bengali letters or digits everywhere', () => {
    expect(leaves(en).filter((l) => !l.text.trim() || /[\u0980-\u09FF]/.test(l.text))).toEqual([]);
  });
});
