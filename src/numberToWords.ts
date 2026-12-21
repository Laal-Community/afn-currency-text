import { checkRounding, roundAmount } from "./amount.js";
import { dictionaries, extraWords } from "./dictionaries.js";
import { resolveLanguage } from "./language.js";
import type {
  Amount,
  LanguageInput,
  NumberToWordsOptions,
  PulsStyle,
  ToWordsOptions,
} from "./types.js";
import { convertIntegerDigits } from "./words.js";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Writes ASCII digits with Persian digits. */
export function toPersianDigits(digits: string): string {
  return digits.replace(/[0-9]/g, function (d) {
    return PERSIAN_DIGITS.charAt(+d);
  });
}

function checkPuls(style: unknown): PulsStyle {
  if (style === undefined) {
    return "words";
  }
  if (style === "words" || style === "digits" || style === "none") {
    return style;
  }
  throw new Error(
    'Invalid puls style "' +
      String(style) +
      "\". Expected 'words', 'digits' or 'none'."
  );
}

function checkText(name: string, value: unknown): string | undefined {
  if (value === undefined || typeof value === "string") {
    return value;
  }
  throw new TypeError('Option "' + name + '" must be a string.');
}

/**
 * Converts a monetary amount to legal words in Dari or Pashto.
 *
 * Accepted amounts:
 * - `number`: finite and not greater than `Number.MAX_SAFE_INTEGER`.
 * - `string`: digits with an optional decimal part; thousands separators
 *   (`,` / `٬`), Persian/Arabic-Indic digits and `٫` are accepted.
 * - `bigint`: integers.
 *
 * Negative amounts throw unless `options.allowNegative` is set.
 *
 * Amounts are rounded to 2 decimal places (puls) using round-half-up on the
 * decimal text of the amount (or `options.rounding`). The maximum supported
 * amount is 999,999,999,999,999.99 (the largest scale word is "trillion").
 *
 * @param amount - The amount to convert (e.g., 15500.50, "15,500.50", 15500n).
 * @param lang - Language code or alias ('da' / 'fa-AF' / 'prs' … for Dari,
 *   'pa' / 'ps' / 'pus' … for Pashto).
 * @param options - Optional wording options, see {@link NumberToWordsOptions}.
 * @returns The formatted legal string including currency and decimals (puls).
 * @throws {Error} If the amount is negative (without `allowNegative`), NaN, or an invalid string, if `lang` is not supported, or if an option is invalid.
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
 *
 * @example
 * // Returns "فقط پانزده هزار و پانصد افغانی"
 * numberToWords(15500, 'da', { only: true });
 */
export function numberToWords(
  amount: Amount,
  lang: LanguageInput,
  options?: NumberToWordsOptions
): string {
  const language = resolveLanguage(lang);
  const opts: NumberToWordsOptions = options || {};
  if (typeof opts !== "object") {
    throw new TypeError("Options must be an object.");
  }
  const dict = dictionaries[language];
  const extra = extraWords[language];
  const pulsStyle = checkPuls(opts.puls);
  const withCurrency = opts.currency !== false;
  const prefix = checkText("prefix", opts.prefix);
  const suffix = checkText("suffix", opts.suffix);

  const rounded = roundAmount(amount, {
    allowNegative: opts.allowNegative === true,
    rounding: checkRounding(opts.rounding),
    places: pulsStyle === "none" ? 0 : 2,
    limit: true,
  });

  const omitOne = opts.omitOneBeforeThousand === true;
  let words = convertIntegerDigits(rounded.integer, dict, omitOne);
  if (withCurrency) {
    words += " " + dict.currency;
  }

  // Handle decimals (puls)
  if (rounded.puls > 0) {
    const pulsText =
      pulsStyle === "digits"
        ? toPersianDigits(String(rounded.puls))
        : convertIntegerDigits(String(rounded.puls), dict);
    words +=
      dict.conjunction +
      pulsText +
      " " +
      (withCurrency ? dict.decimal : extra.hundredths);
  }

  if (rounded.negative) {
    words = extra.negative + " " + words;
  }

  const before = prefix !== undefined ? prefix : opts.only ? extra.only : "";
  const after =
    suffix !== undefined ? suffix : opts.complete ? extra.complete : "";
  if (before.trim()) {
    words = before.trim() + " " + words;
  }
  if (after.trim()) {
    words = words + " " + after.trim();
  }

  return words;
}

/**
 * Converts a plain number (no currency) to words in Dari or Pashto.
 * Integers are written as words («پانزده هزار و پانصد»); a fractional part is
 * rounded to 2 decimals and written as hundredths («یک و بیست و پنج صدم»).
 * Negative numbers are accepted by default («منفی ده»).
 *
 * Same as `numberToWords(n, lang, { currency: false, allowNegative: true })`.
 *
 * @example
 * toWords(1500, 'da'); // "یک هزار و پانصد"
 * toWords(1500, 'pa'); // "یو هزار او پنځه‌سوه"
 */
export function toWords(
  n: Amount,
  lang: LanguageInput,
  options?: ToWordsOptions
): string {
  const opts: ToWordsOptions = options || {};
  return numberToWords(n, lang, {
    currency: false,
    allowNegative: opts.allowNegative !== false,
    omitOneBeforeThousand: opts.omitOneBeforeThousand,
    rounding: opts.rounding,
  });
}
