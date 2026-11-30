import { describe, expect, it } from 'vitest';

import { extractNrns, isValidNrn, normalizeNrn } from '../nrn';

describe('normalizeNrn', () => {
  it.each([
    ['04-0758', '04-0758'],
    ['A11-0459', 'A11-0459'],
    ['a11-101363', 'A11-101363'],
    ['A4 - 1234', 'A4-1234'],
    ['A4–1234', 'A4-1234'],
    ['NAFDAC Reg. No: 04-2372', '04-2372'],
    ['NRN: A11-0460', 'A11-0460'],
    ['O4-O758', '04-0758'],
    ['A1l-0459', 'A11-0459'],
    ['A40123', 'A4-0123'],
  ])('reads %p as %p', (input, expected) => {
    expect(normalizeNrn(input)).toBe(expected);
  });

  it.each(['', 'hello', '1234', '040758', '04-12', '04-1234567', 'AB-1234', 'A123-4567'])(
    'rejects %p',
    (input) => {
      expect(normalizeNrn(input)).toBeNull();
      expect(isValidNrn(input)).toBe(false);
    },
  );
});

describe('extractNrns', () => {
  it('finds the number printed after the NAFDAC label', () => {
    const text = `Paracetamol Tablets BP 500mg
      NAFDAC REG. NO.: A4-1234
      Manufactured by Example Pharma Ltd`;
    expect(extractNrns(text)).toEqual(['A4-1234']);
  });

  it('skips expiry dates and batch numbers', () => {
    const text = `EXP: 12-2027
      MFG DATE 03-2025
      Batch No: 24-0091
      NAFDAC No 04-0758`;
    expect(extractNrns(text)).toEqual(['04-0758']);
  });

  it('puts labelled numbers before unlabelled ones and removes duplicates', () => {
    const text = 'A11-0459 something NRN A11-0460 again A11-0459';
    expect(extractNrns(text)).toEqual(['A11-0460', 'A11-0459']);
  });

  it('fixes common OCR misreads', () => {
    expect(extractNrns('NAFDAC REG NO O4-O758')).toEqual(['04-0758']);
  });

  it('returns an empty list when there is no number', () => {
    expect(extractNrns('Take two tablets daily')).toEqual([]);
  });
});
