/** Letters NFD cannot decompose, mapped to their ASCII spelling. */
const SPECIAL_LETTERS: Record<string, string> = {
  "ß": "ss", "ø": "o", "Ø": "O", "æ": "ae", "Æ": "AE",
  "œ": "oe", "Œ": "OE", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D"
};

/**
 * Printed cards, labels and DYMO labels show plain ASCII: accents are dropped
 * (ö -> o, é -> e) and special letters are spelled out (ß -> ss, æ -> ae).
 * Only the output changes; stored values are never rewritten.
 */
export function toAsciiText(value: string | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/[ßøØæÆœŒłŁđĐ]/g, (c) => SPECIAL_LETTERS[c] ?? c)
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}
