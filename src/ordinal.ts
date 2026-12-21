import { MAX_AMOUNT_TEXT, MAX_INTEGER_DIGITS, parseAmount } from "./amount.js";
import { dictionaries } from "./dictionaries.js";
import { resolveLanguage } from "./language.js";
import type { Amount, Language, LanguageInput } from "./types.js";
import { convertIntegerDigits } from "./words.js";

/** Options for {@link toOrdinal}. */
export interface ToOrdinalOptions {
  /**
   * Dari word for "first" when the number is exactly 1: `'اول'` (default) or
   * `'یکم'`. Compound numbers always end in «یکم» (e.g. «بیست و یکم»).
   */
  first?: "اول" | "یکم";
}

const PASHTO_DIGIT_ORDINALS: Readonly<Record<string, string>> = {
  یو: "یوم",
  دوه: "دوهم",
  درې: "درېیم",
  نه: "نهم",
};

function dariOrdinalWord(word: string): string {
  if (word === "سه") {
    return "سوم";
  }
  if (/ی$/.test(word)) {
    // سی → سی‌ام
    return word + "\u200cام";
  }
  return word + "م";
}

function pashtoOrdinalWord(word: string): string {
  if (Object.prototype.hasOwnProperty.call(PASHTO_DIGIT_ORDINALS, word)) {
    return PASHTO_DIGIT_ORDINALS[word];
  }
  if (/ه$/.test(word)) {
    // پنځه → پنځم، شپېته → شپېتم، دوه‌سوه → دوه‌سوم
    return word.slice(0, -1) + "م";
  }
  if (/ي$/.test(word)) {
    // نوي → نویم
    return word.slice(0, -1) + "یم";
  }
  if (/ا$/.test(word)) {
    // اوویا → اوویایم
    return word + "یم";
  }
  return word + "م";
}

/**
 * Writes a positive integer as an ordinal word in Dari or Pashto.
 *
 * Dari: «اول» (or «یکم»), «دوم», «سوم», «چهارم», … «بیست و یکم», «سی‌ام», «صدم».
 * Pashto: «لومړی», «دوهم», «درېیم», «څلورم», «پنځم», … «شل او یوم», «سلم».
 *
 * @param n - A positive integer (number, string or bigint), at most 999,999,999,999,999.
 * @param lang - Language code or alias.
 * @throws {Error} If `n` is not a positive integer or `lang` is not supported.
 * @throws {RangeError} If `n` is above the supported maximum.
 */
export function toOrdinal(
  n: Amount,
  lang: LanguageInput,
  options?: ToOrdinalOptions
): string {
  const language: Language = resolveLanguage(lang);
  const parsed = parseAmount(n, false);
  const dot = parsed.decimal.indexOf(".");
  if (dot !== -1 && /[1-9]/.test(parsed.decimal.slice(dot + 1))) {
    throw new Error("Ordinals require a whole number.");
  }
  const digits =
    (dot === -1 ? parsed.decimal : parsed.decimal.slice(0, dot)).replace(
      /^0+/,
      ""
    ) || "0";
  if (digits === "0") {
    throw new Error("Ordinals require a positive whole number (1 or more).");
  }
  if (digits.length > MAX_INTEGER_DIGITS) {
    throw new RangeError(
      "Number exceeds the supported maximum of " +
        MAX_AMOUNT_TEXT.slice(0, -3) +
        "."
    );
  }

  if (digits === "1") {
    if (language === "pa") {
      return "لومړی";
    }
    return options && options.first === "یکم" ? "یکم" : "اول";
  }

  const cardinal = convertIntegerDigits(digits, dictionaries[language]);
  const cut = cardinal.lastIndexOf(" ") + 1;
  const last = cardinal.slice(cut);
  const ordinalLast =
    language === "pa" ? pashtoOrdinalWord(last) : dariOrdinalWord(last);
  return cardinal.slice(0, cut) + ordinalLast;
}
