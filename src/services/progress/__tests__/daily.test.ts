/// <reference types="jest" />
import { computeStreak, dayKey } from '../daily';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 10, 30);

describe('dayKey', () => {
  it('uses the local calendar day, zero-padded', () => {
    expect(dayKey(at(2026, 3, 7))).toBe('2026-03-07');
  });
});

describe('computeStreak', () => {
  const today = at(2026, 12, 19);

  it('is 0 with no activity', () => {
    expect(computeStreak([], today)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2026-12-17', '2026-12-18', '2026-12-19'], today)).toBe(3);
  });

  it('stays alive when today has no activity yet', () => {
    expect(computeStreak(['2026-12-17', '2026-12-18'], today)).toBe(2);
  });

  it('is broken by a missed day', () => {
    expect(computeStreak(['2026-12-15', '2026-12-16', '2026-12-19'], today)).toBe(1);
    expect(computeStreak(['2026-12-16', '2026-12-17'], today)).toBe(0);
  });

  it('crosses month and year boundaries', () => {
    expect(computeStreak(['2025-12-31', '2026-01-01'], at(2026, 1, 1))).toBe(2);
    expect(computeStreak(['2026-02-28', '2026-03-01'], at(2026, 3, 1))).toBe(2);
  });
});
