/// <reference types="jest" />
import { groupRtl } from '../runs';

it('keeps an English line left to right around Arabic', () => {
  const runs = [{ ar: 'و' }, { bn: ' joins 22 letters' }];
  expect(groupRtl(runs)).toEqual([{ rtl: [{ run: runs[0], i: 0 }] }, { run: runs[1], i: 1 }]);
});

it('still reads a line of Arabic and punctuation right to left', () => {
  const runs = [{ ar: 'ء' }, { bn: ' - ' }, { ar: 'اَ' }];
  expect(groupRtl(runs)).toEqual([{ rtl: runs.map((run, i) => ({ run, i })) }]);
});
