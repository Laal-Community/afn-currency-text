import type { Dictionary } from "./types.js";

/**
 * Converts a chunk of 3 digits (0-999) into words.
 *
 * @param num - The number to convert (must be between 0 and 999).
 * @param dict - The language dictionary to use for word mapping.
 * @returns The word representation of the 3-digit chunk. Returns empty string if num is 0.
 */
export function convertChunk(num: number, dict: Dictionary): string {
  if (num === 0) {
    return "";
  }

  let result = "";
  const h = Math.floor(num / 100);
  const remainder = num % 100;
  const t = Math.floor(remainder / 10);
  const o = remainder % 10;

  if (h > 0) {
    result += dict.hundreds[h];
  }

  if (remainder > 0) {
    if (result) {
      result += dict.conjunction;
    }

    if (remainder < 10) {
      result += dict.ones[o];
    } else if (remainder < 20) {
      result += dict.teens[remainder - 10];
    } else {
      result += dict.tens[t];
      if (o > 0) {
        result += dict.conjunction + dict.ones[o];
      }
    }
  }

  return result;
}

/**
 * Converts a non-negative integer, given as a string of ASCII digits, into words.
 * Works on the digit string directly so it never loses precision. Callers
 * validate the length (at most 15 digits) first.
 *
 * @param digits - ASCII digits without leading zeros (or "0").
 * @param dict - The language dictionary to use for word mapping.
 * @param omitOneBeforeThousand - Write "هزار" instead of "یک هزار".
 */
export function convertIntegerDigits(
  digits: string,
  dict: Dictionary,
  omitOneBeforeThousand?: boolean
): string {
  if (/^0*$/.test(digits)) {
    return dict.zero;
  }

  // Split into chunks of 3 digits from the right: chunks[0] is the ones group.
  const chunks: number[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    const start = Math.max(0, end - 3);
    chunks.push(parseInt(digits.slice(start, end), 10));
  }

  let result = "";

  // Process chunks from largest to smallest
  for (let i = chunks.length - 1; i >= 0; i--) {
    if (chunks[i] === 0) {
      continue;
    }

    const scale = dict.scales[i];
    const chunkText =
      omitOneBeforeThousand && i === 1 && chunks[i] === 1
        ? ""
        : convertChunk(chunks[i], dict);

    if (result) {
      result += dict.conjunction;
    }

    result += chunkText;
    if (scale) {
      result += (chunkText ? " " : "") + scale;
    }
  }

  return result;
}
