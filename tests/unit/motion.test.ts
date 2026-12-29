import { describe, it, expect } from 'vitest';
import { readProgress, splitPercentDigits } from '@lib/motion';

describe('readProgress', () => {
  it('maps top and bottom of a scrollable page to 0 and 100', () => {
    expect(readProgress(0, 2000, 1000)).toBe(0);
    expect(readProgress(500, 2000, 1000)).toBe(50);
    expect(readProgress(1000, 2000, 1000)).toBe(100);
  });

  it('clamps out-of-range scroll positions', () => {
    expect(readProgress(-200, 2000, 1000)).toBe(0);
    expect(readProgress(3000, 2000, 1000)).toBe(100);
  });

  it('returns 100 when the page does not scroll', () => {
    expect(readProgress(0, 800, 1000)).toBe(100);
    expect(readProgress(0, 1000, 1000)).toBe(100);
  });
});

describe('splitPercentDigits', () => {
  it('splits rounded percentages consistently with aria-valuenow', () => {
    const cases: Array<[number, number, string, string, string]> = [
      [0, 0, '', '0', '0'],
      [5, 5, '', '0', '5'],
      [42, 42, '', '4', '2'],
      [99.4, 99, '', '9', '9'],
      [99.6, 100, '1', '0', '0'],
      [100, 100, '1', '0', '0'],
    ];
    for (const [input, value, hundreds, tens, ones] of cases) {
      expect(splitPercentDigits(input)).toEqual({ value, hundreds, tens, ones });
    }
  });

  it('clamps out-of-range values to 0 / 100', () => {
    expect(splitPercentDigits(-10)).toEqual({ value: 0, hundreds: '', tens: '0', ones: '0' });
    expect(splitPercentDigits(150)).toEqual({ value: 100, hundreds: '1', tens: '0', ones: '0' });
  });
});
