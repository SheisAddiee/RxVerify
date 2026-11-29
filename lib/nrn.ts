/**
 * NAFDAC Registration Numbers (NRNs).
 *
 * Examples from the NAFDAC Greenbook: 04-0758, A4-1234, A11-0459, A11-101363.
 * Shape: a prefix (two digits, or a letter and one or two digits), a hyphen,
 * then four to six digits.
 */

const PREFIX = /^(?:[A-Z]\d{1,2}|\d{2})$/;
const SERIAL = /^\d{4,6}$/;

/** Letters OCR commonly reads in place of digits. */
const DIGIT_FIXES: Record<string, string> = {
  O: '0',
  Q: '0',
  D: '0',
  I: '1',
  L: '1',
  '|': '1',
  Z: '2',
  S: '5',
};

/** Words that mark a nearby number as a date or batch code, not an NRN. */
const NOT_AN_NRN_CONTEXT =
  /(EXP|EXPIRY|MFG|MFD|MANUF|DATE|BATCH|LOT|B\.?\s?NO)([^A-Z0-9]*(NO|NUMBER|DATE|DT))?[^A-Z0-9]*$/;

/** Words that mark a nearby number as the NRN. */
const NRN_CONTEXT = /(NAFDAC|NRN|REG)/;

function fixDigits(value: string): string {
  return value.replace(/[A-Z|]/g, (ch) => DIGIT_FIXES[ch] ?? ch);
}

function fixPrefix(raw: string): string {
  if (raw.length === 3) {
    // Letter + two digits, e.g. A11. Only the digits get corrected.
    return raw[0] + fixDigits(raw.slice(1));
  }
  // Two characters: A4 (letter + digit) or 04 (two digits).
  // A leading O is almost always a misread zero (O4 -> 04).
  const first = raw[0] === 'O' || raw[0] === 'Q' ? '0' : raw[0];
  return first + fixDigits(raw[1]);
}

/**
 * Turns user input or an OCR fragment into a canonical NRN such as "A11-0459",
 * or returns null if it cannot be an NRN.
 */
export function normalizeNrn(input: string): string | null {
  const cleaned = input
    .toUpperCase()
    .replace(/^(?:[^A-Z0-9]*(?:NAFDAC|NRN|REGISTRATION|REG|NUMBER|NO)\b)+[^A-Z0-9]*/, '')
    .replace(/[‐-―−]/g, '-')
    .replace(/\s+/g, '');

  const match = /^([A-Z0-9]{2,3})-?([0-9A-Z|]{4,6})$/.exec(cleaned);
  if (!match) return null;

  const prefix = fixPrefix(match[1]);
  const serial = fixDigits(match[2]);

  // Without a hyphen, a two-digit prefix is ambiguous with a plain number,
  // so require the hyphen unless the prefix starts with a letter.
  if (!cleaned.includes('-') && !/^[A-Z]/.test(prefix)) return null;

  if (!PREFIX.test(prefix) || !SERIAL.test(serial)) return null;
  return `${prefix}-${serial}`;
}

export function isValidNrn(input: string): boolean {
  return normalizeNrn(input) !== null;
}

/**
 * Finds every likely NRN in a block of text (for example, OCR output from a
 * photo of a pack). Numbers next to "NAFDAC", "NRN" or "REG" come first;
 * numbers next to "EXP", "MFG", "BATCH" and similar are skipped.
 */
export function extractNrns(text: string): string[] {
  const upper = text.toUpperCase().replace(/[‐-―−]/g, '-');
  const pattern = /(?<![A-Z0-9])([A-Z0-9]{2,3})\s?-\s?([0-9OQDILSZ|]{4,6})(?![0-9])/g;

  const preferred: string[] = [];
  const others: string[] = [];

  for (const match of upper.matchAll(pattern)) {
    const start = match.index ?? 0;
    const before = upper.slice(Math.max(0, start - 30), start);
    if (NOT_AN_NRN_CONTEXT.test(before)) continue;

    const nrn = normalizeNrn(`${match[1]}-${match[2]}`);
    if (!nrn) continue;

    const bucket = NRN_CONTEXT.test(before) ? preferred : others;
    if (!preferred.includes(nrn) && !others.includes(nrn)) bucket.push(nrn);
  }

  return [...preferred, ...others];
}
