import type { Amount, RoundingMode } from "./types.js";

/**
 * Largest number of integer digits supported by the word functions. The
 * largest scale word is trillion (10^12), so the maximum integer part is
 * 999,999,999,999,999.
 */
export const MAX_INTEGER_DIGITS = 15;

/** Human-readable maximum, used in error messages and docs. */
export const MAX_AMOUNT_TEXT = "999,999,999,999,999.99";

export const INVALID_AMOUNT_MESSAGE = "Amount must be a valid positive number.";

/** A parsed amount: sign plus an unsigned ASCII decimal ("123" / "123.45"). */
export interface DecimalAmount {
  negative: boolean;
  decimal: string;
}

/** A rounded amount: sign, integer digits (no leading zeros) and puls. */
export interface RoundedAmount {
  negative: boolean;
  integer: string;
  puls: number;
}

/**
 * Expands a decimal string that may use exponent notation ("1e-7", "1.5e+3")
 * into plain positional notation ("0.0000001", "1500").
 */
export function expandExponent(str: string): string {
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

/** Converts Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII digits. */
export function toAsciiDigits(str: string): string {
  return str
    .replace(/[\u06F0-\u06F9]/g, function (d) {
      return String(d.charCodeAt(0) - 0x06f0);
    })
    .replace(/[\u0660-\u0669]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
}

/**
 * Normalises a user-supplied amount string into a sign and ASCII
 * "digits[.digits]". Accepts Persian (۰-۹) and Arabic-Indic (٠-٩) digits, the
 * Persian decimal separator (٫) and thousands separators (`,` and `٬`) in
 * groups of three. A leading `-` (or `−`) is accepted only when
 * `allowNegative` is set.
 */
function normaliseAmountString(
  input: string,
  allowNegative: boolean
): DecimalAmount {
  let str = toAsciiDigits(input.trim());
  // Persian/Arabic decimal separator -> "."
  str = str.replace(/\u066B/g, ".");
  // Arabic thousands separator -> ","
  str = str.replace(/\u066C/g, ",");

  let negative = false;
  if (allowNegative && /^[-\u2212]/.test(str)) {
    negative = true;
    str = str.slice(1);
  }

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
  return {
    negative: negative,
    decimal: match[2] !== undefined ? intPart + "." + match[2] : intPart,
  };
}

/**
 * Converts any supported amount into a sign and a plain ASCII decimal string
 * ("digits" or "digits.digits"), validating type, sign and finiteness.
 */
export function parseAmount(
  amount: Amount,
  allowNegative: boolean
): DecimalAmount {
  if (typeof amount === "bigint") {
    if (amount < BigInt(0)) {
      if (!allowNegative) {
        throw new Error(INVALID_AMOUNT_MESSAGE);
      }
      return { negative: true, decimal: (-amount).toString() };
    }
    return { negative: false, decimal: amount.toString() };
  }

  if (typeof amount === "string") {
    return normaliseAmountString(amount, allowNegative);
  }

  if (typeof amount === "number") {
    if (isNaN(amount) || (amount < 0 && !allowNegative)) {
      throw new Error(INVALID_AMOUNT_MESSAGE);
    }
    if (!isFinite(amount)) {
      throw new RangeError(
        "Amount must be a finite number; received Infinity."
      );
    }
    const abs = Math.abs(amount);
    if (abs > Number.MAX_SAFE_INTEGER) {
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
    return { negative: amount < 0, decimal: expandExponent(String(abs)) };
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
 * Rounds a plain unsigned decimal string to `places` (0 or 2) decimal places.
 * `'half-up'` rounds halves away from zero ("0.995" -> 1.00, "1.005" -> 1.01);
 * `'truncate'` drops the extra digits ("2.999" -> 2.99).
 *
 * @returns The integer digits (no leading zeros) and the 2-digit puls value.
 */
export function roundDecimal(
  decimal: string,
  places: 0 | 2,
  mode: RoundingMode
): { integer: string; puls: number } {
  const dot = decimal.indexOf(".");
  let intPart = dot === -1 ? decimal : decimal.slice(0, dot);
  const frac = ((dot === -1 ? "" : decimal.slice(dot + 1)) + "000").slice(
    0,
    places + 1
  );

  // Work on the scaled value intPart + `places` fraction digits as one string.
  let scaled = intPart + frac.slice(0, places);
  if (mode === "half-up" && frac.charAt(places) >= "5") {
    scaled = incrementDigits(scaled);
  }

  intPart = scaled.slice(0, scaled.length - places).replace(/^0+/, "") || "0";
  const puls = places === 0 ? 0 : parseInt(scaled.slice(scaled.length - 2), 10);
  return { integer: intPart, puls: puls };
}

/** Validates a rounding mode option. */
export function checkRounding(mode: unknown): RoundingMode {
  if (mode === undefined) {
    return "half-up";
  }
  if (mode === "half-up" || mode === "truncate") {
    return mode;
  }
  throw new Error(
    'Invalid rounding mode "' +
      String(mode) +
      "\". Expected 'half-up' or 'truncate'."
  );
}

/**
 * Parses, validates and rounds an amount.
 *
 * @param places - 2 to keep puls, 0 to round to whole afghani.
 * @param limit - When true, throws a RangeError above {@link MAX_AMOUNT_TEXT}.
 */
export function roundAmount(
  amount: Amount,
  options: {
    allowNegative: boolean;
    rounding: RoundingMode;
    places: 0 | 2;
    limit: boolean;
  }
): RoundedAmount {
  const parsed = parseAmount(amount, options.allowNegative);
  const rounded = roundDecimal(
    parsed.decimal,
    options.places,
    options.rounding
  );
  if (options.limit && rounded.integer.length > MAX_INTEGER_DIGITS) {
    throw new RangeError(
      "Amount exceeds the supported maximum of " + MAX_AMOUNT_TEXT + "."
    );
  }
  const isZero = rounded.integer === "0" && rounded.puls === 0;
  return {
    negative: parsed.negative && !isZero,
    integer: rounded.integer,
    puls: rounded.puls,
  };
}
