import { dictionaries } from "./dictionaries";
import { Amount, Dictionary, Language } from "./types";

export type { Amount, Dictionary, Language } from "./types";

/** Language codes accepted by {@link numberToWords}. */
const SUPPORTED_LANGUAGES: Language[] = ["da", "pa"];

/**
 * Largest number of integer digits supported. The largest scale word is
 * trillion (10^12), so the maximum integer part is 999,999,999,999,999.
 */
const MAX_INTEGER_DIGITS = 15;

/** Human-readable maximum, used in error messages and docs. */
const MAX_AMOUNT_TEXT = "999,999,999,999,999.99";

const INVALID_AMOUNT_MESSAGE = "Amount must be a valid positive number.";

/**
 * Converts a chunk of 3 digits (0-999) into words.
 *
 * @param num - The number to convert (must be between 0 and 999).
 * @param dict - The language dictionary to use for word mapping.
 * @returns The word representation of the 3-digit chunk. Returns empty string if num is 0.
 */
function convertChunk(num: number, dict: Dictionary): string {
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
 * Works on the digit string directly so it never loses precision.
 *
 * @param digits - ASCII digits without leading zeros (or "0"), at most MAX_INTEGER_DIGITS long.
 * @param dict - The language dictionary to use for word mapping.
 */
function convertIntegerDigits(digits: string, dict: Dictionary): string {
  if (/^0*$/.test(digits)) {
    return dict.zero;
  }

  // Split into chunks of 3 digits from the right: chunks[0] is the ones group.
  const chunks: number[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    const start = Math.max(0, end - 3);
    chunks.push(parseInt(digits.slice(start, end), 10));
  }

  if (chunks.length > dict.scales.length) {
    // Defensive: callers validate the range first.
    throw new RangeError(
      "Amount exceeds the supported maximum of " + MAX_AMOUNT_TEXT + "."
    );
  }

  let result = "";

  // Process chunks from largest to smallest
  for (let i = chunks.length - 1; i >= 0; i--) {
    if (chunks[i] === 0) {
      continue;
    }

    const chunkText = convertChunk(chunks[i], dict);
    const scale = dict.scales[i];

    if (result) {
      result += dict.conjunction;
    }

    result += chunkText;
    if (scale) {
      result += " " + scale;
    }
  }

  return result;
}

/**
 * Expands a decimal string that may use exponent notation ("1e-7", "1.5e+3")
 * into plain positional notation ("0.0000001", "1500").
 */
function expandExponent(str: string): string {
  const match = /^(\d+)(?:\.(\d*))?e([+-]?\d+)$/i.exec(str);
  if (!match) {
    return str;
  }
  const intPart = match[1];
  const fracPart = match[2] || "";
  const exp = parseInt(match[3], 10);
  const allDigits = intPart + fracPart;
  // Position of the decimal point within allDigits after shifting.
  const point = intPart.length + exp;

  if (point <= 0) {
    return "0." + "0".repeat(-point) + allDigits;
  }
  if (point >= allDigits.length) {
    return allDigits + "0".repeat(point - allDigits.length);
  }
  return allDigits.slice(0, point) + "." + allDigits.slice(point);
}

/**
 * Normalises a user-supplied amount string into ASCII "digits[.digits]".
 * Accepts Persian (۰-۹) and Arabic-Indic (٠-٩) digits, the Persian decimal
 * separator (٫) and thousands separators (`,` and `٬`) in groups of three.
 */
function normaliseAmountString(input: string): string {
  let str = input.trim();

  // Persian / Arabic-Indic digits -> ASCII
  str = str.replace(/[\u06F0-\u06F9]/g, function (d) {
    return String(d.charCodeAt(0) - 0x06f0);
  });
  str = str.replace(/[\u0660-\u0669]/g, function (d) {
    return String(d.charCodeAt(0) - 0x0660);
  });
  // Persian/Arabic decimal separator -> "."
  str = str.replace(/\u066B/g, ".");
  // Arabic thousands separator -> ","
  str = str.replace(/\u066C/g, ",");

  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/.exec(str);
  if (!match) {
    throw new Error(
      'Invalid amount string "' +
        input +
        '". Expected digits with an optional decimal point (e.g. "15500.50"), ' +
        'optionally using thousands separators ("," or "٬") in groups of three, ' +
        "Persian/Arabic-Indic digits and the Persian decimal separator (٫)."
    );
  }

  const intPart = match[1].replace(/,/g, "");
  return match[2] !== undefined ? intPart + "." + match[2] : intPart;
}

/**
 * Converts any supported amount into a plain ASCII decimal string
 * ("digits" or "digits.digits"), validating type, sign and finiteness.
 */
function amountToDecimalString(amount: Amount): string {
  if (typeof amount === "bigint") {
    if (amount < BigInt(0)) {
      throw new Error(INVALID_AMOUNT_MESSAGE);
    }
    return amount.toString();
  }

  if (typeof amount === "string") {
    return normaliseAmountString(amount);
  }

  if (typeof amount === "number") {
    if (isNaN(amount) || amount < 0) {
      throw new Error(INVALID_AMOUNT_MESSAGE);
    }
    if (!isFinite(amount)) {
      throw new RangeError("Amount must be a finite number; received Infinity.");
    }
    if (amount > Number.MAX_SAFE_INTEGER) {
      throw new RangeError(
        "Number amounts must not exceed Number.MAX_SAFE_INTEGER (" +
          Number.MAX_SAFE_INTEGER +
          ") because larger numbers cannot be represented exactly. " +
          "Pass the amount as a string or bigint instead."
      );
    }
    // String(n) gives the shortest decimal that round-trips to n, e.g.
    // String(0.995) === "0.995" and String(1.005) === "1.005". We round that
    // decimal text, which avoids binary floating point surprises of toFixed().
    return expandExponent(String(amount));
  }

  throw new TypeError(
    "Amount must be a number, string or bigint; received " +
      (amount === null ? "null" : typeof amount) +
      "."
  );
}

/** Adds one to a string of ASCII digits ("199" -> "200", "99" -> "100"). */
function incrementDigits(digits: string): string {
  const chars = digits.split("");
  let i = chars.length - 1;
  while (i >= 0) {
    if (chars[i] === "9") {
      chars[i] = "0";
      i--;
    } else {
      chars[i] = String.fromCharCode(chars[i].charCodeAt(0) + 1);
      return chars.join("");
    }
  }
  return "1" + chars.join("");
}

/**
 * Rounds a plain decimal string to 2 decimal places using round-half-up
 * (e.g. "0.995" -> 1.00, "1.005" -> 1.01, "2.004" -> 2.00).
 *
 * @returns The integer digits (no leading zeros) and the 2-digit puls value.
 */
function roundToPuls(decimal: string): { integer: string; puls: number } {
  const dot = decimal.indexOf(".");
  let intPart = dot === -1 ? decimal : decimal.slice(0, dot);
  let frac = dot === -1 ? "" : decimal.slice(dot + 1);
  frac = (frac + "000").slice(0, 3);

  // Work on the scaled value intPart + 2 fraction digits as one digit string.
  let scaled = intPart + frac.slice(0, 2);
  if (frac.charAt(2) >= "5") {
    scaled = incrementDigits(scaled);
  }

  intPart = scaled.slice(0, scaled.length - 2).replace(/^0+/, "") || "0";
  const puls = parseInt(scaled.slice(scaled.length - 2), 10);
  return { integer: intPart, puls: puls };
}

/**
 * Main function: Converts a monetary amount to legal words in Dari or Pashto.
 *
 * Accepted amounts:
 * - `number`: non-negative, finite and not greater than `Number.MAX_SAFE_INTEGER`.
 * - `string`: digits with an optional decimal part; thousands separators
 *   (`,` / `٬`), Persian/Arabic-Indic digits and `٫` are accepted.
 * - `bigint`: non-negative integers.
 *
 * Amounts are rounded to 2 decimal places (puls) using round-half-up on the
 * decimal text of the amount. The maximum supported amount is
 * 999,999,999,999,999.99 (the largest scale word is "trillion").
 *
 * @param amount - The amount to convert (e.g., 15500.50, "15,500.50", 15500n).
 * @param lang - The language code ('da' for Dari, 'pa' for Pashto).
 * @returns The formatted legal string including currency and decimals (puls).
 * @throws {Error} If the amount is negative, NaN, or an invalid string, or if `lang` is not supported.
 * @throws {RangeError} If the amount is Infinity, an unsafe integer number, or above the supported maximum.
 * @throws {TypeError} If the amount is not a number, string or bigint.
 *
 * @example
 * // Returns "پانزده هزار و پانصد افغانی"
 * numberToWords(15500, 'da');
 *
 * @example
 * // Returns "پنځلس هزار او پنځه‌سوه افغانۍ او پنځوس پول"
 * numberToWords(15500.50, 'pa');
 */
export function numberToWords(
  amount: number | string | bigint,
  lang: Language
): string {
  if (
    typeof lang !== "string" ||
    !Object.prototype.hasOwnProperty.call(dictionaries, lang)
  ) {
    throw new Error(
      'Unsupported language "' +
        String(lang) +
        '". Supported languages are: ' +
        SUPPORTED_LANGUAGES.map(function (l) {
          return "'" + l + "'";
        }).join(", ") +
        "."
    );
  }
  const dict = dictionaries[lang];

  const rounded = roundToPuls(amountToDecimalString(amount));

  if (rounded.integer.length > MAX_INTEGER_DIGITS) {
    throw new RangeError(
      "Amount exceeds the supported maximum of " + MAX_AMOUNT_TEXT + "."
    );
  }

  let words = convertIntegerDigits(rounded.integer, dict) + " " + dict.currency;

  // Handle decimals (puls)
  if (rounded.puls > 0) {
    words +=
      dict.conjunction +
      convertIntegerDigits(String(rounded.puls), dict) +
      " " +
      dict.decimal;
  }

  return words;
}

/**
 * Default export for convenience.
 * Allows importing the function as: import numberToWords from 'afn-currency-text';
 */
export default numberToWords;
