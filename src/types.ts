/**
 * Supported language codes for the conversion.
 * 'da' represents Dari (Persian as spoken in Afghanistan).
 * 'pa' represents Pashto.
 */
export type Language = "da" | "pa";

/**
 * Language codes and aliases accepted wherever a language is expected.
 * Matching is case-insensitive and `_` is treated like `-`.
 *
 * - Dari: `'da'`, `'fa-AF'`, `'prs'`, `'fa'`, `'dari'`
 * - Pashto: `'pa'`, `'ps'`, `'ps-AF'`, `'pus'`, `'pashto'`
 */
export type LanguageInput =
  | Language
  | "fa-AF"
  | "prs"
  | "fa"
  | "dari"
  | "ps"
  | "ps-AF"
  | "pus"
  | "pashto";

/**
 * Amount accepted by the conversion and formatting functions.
 * - number: finite, at most Number.MAX_SAFE_INTEGER in magnitude.
 * - string: digits with optional decimal part (see README for accepted formats).
 * - bigint: integer.
 *
 * Negative amounts are rejected unless the function or option allows them.
 */
export type Amount = number | string | bigint;

/** How amounts are rounded to 2 decimal places (puls). */
export type RoundingMode = "half-up" | "truncate";

/**
 * How the puls (1/100 afghani) part is written by {@link NumberToWordsOptions}.
 * - `'words'` (default): "… و پنجاه پول"
 * - `'digits'`: "… و ۵۰ پول"
 * - `'none'`: no puls; the amount is rounded to whole afghani first.
 */
export type PulsStyle = "words" | "digits" | "none";

/** Options for `numberToWords` (all optional). */
export interface NumberToWordsOptions {
  /**
   * Text placed before the words, e.g. `"مبلغ"`. Overrides `only`.
   */
  prefix?: string;
  /**
   * Text placed after the words, e.g. `"صرف"`. Overrides `complete`.
   */
  suffix?: string;
  /**
   * Legal preset: prefix the words with "فقط" ("only"), as in
   * «فقط پانزده هزار افغانی». Default `false`.
   */
  only?: boolean;
  /**
   * Legal preset: end the words with "تمام" ("in full"), as in
   * «پانزده هزار افغانی تمام». Default `false`.
   */
  complete?: boolean;
  /**
   * Write the currency name (افغانی / افغانۍ) and the puls name (پول).
   * With `false` the amount is written as a plain number; a fractional part is
   * written as hundredths («یک و بیست و پنج صدم»). Default `true`.
   */
  currency?: boolean;
  /**
   * Write «هزار» instead of «یک هزار» when the thousands group is exactly one
   * (e.g. 1,500 → «هزار و پانصد»). Default `false` (keeps «یک هزار»).
   */
  omitOneBeforeThousand?: boolean;
  /** How the puls part is written. Default `'words'`. */
  puls?: PulsStyle;
  /** How amounts are rounded to puls. Default `'half-up'`. */
  rounding?: RoundingMode;
  /**
   * Accept negative amounts and prefix the words with «منفی» (Dari) or
   * «منفي» (Pashto). Default `false` (negative amounts throw).
   */
  allowNegative?: boolean;
}

/** Options for `toWords` (plain numbers). */
export interface ToWordsOptions {
  /** See {@link NumberToWordsOptions.omitOneBeforeThousand}. Default `false`. */
  omitOneBeforeThousand?: boolean;
  /** How fractions are rounded to 2 decimal places. Default `'half-up'`. */
  rounding?: RoundingMode;
  /** Accept negative numbers («منفی …»). Default `true`. */
  allowNegative?: boolean;
}

/** Options for `formatAFN`. */
export interface FormatAFNOptions {
  /** Digits used: `'persian'` (۱۵٬۵۰۰) or `'latin'` (15,500). Default `'persian'`. */
  digits?: "persian" | "latin";
  /**
   * Currency symbol or name. Common values: `'؋'` (default), `'AFN'`,
   * `'افغانی'`, `'افغانۍ'`. Any string is accepted; `''` omits it.
   */
  symbol?: string;
  /**
   * Number of decimals: `'auto'` (default) shows 2 decimals only when the
   * amount has puls, `2` always shows 2, `0` rounds to whole afghani.
   */
  decimals?: "auto" | 0 | 2;
  /** Symbol position. Default `'after'` («۱۵٬۵۰۰ ؋»). */
  position?: "before" | "after";
  /** Use thousands separators. Default `true`. */
  grouping?: boolean;
  /** Rounding mode. Default `'half-up'`. */
  rounding?: RoundingMode;
}

/**
 * Result of `wordsToNumber`.
 */
export interface ParsedAmount {
  /**
   * Exact amount as a plain decimal string: `"15500"`, `"15500.50"`,
   * `"-12.05"`. Has 2 decimals when there are puls, none otherwise.
   * Safe for any supported amount (no floating point loss).
   */
  amount: string;
  /** Whole afghani as a string of digits (no sign), e.g. `"15500"`. */
  afghani: string;
  /** Puls (0–99). */
  puls: number;
  /** `true` when the text starts with «منفی» / «منفي». */
  negative: boolean;
  /**
   * Convenience `Number(amount)`. May lose precision above
   * `Number.MAX_SAFE_INTEGER` (use `amount` or `afghani` for exact values).
   */
  value: number;
  /** Detected (or given) language of the text. */
  language: Language;
}

/**
 * Interface defining the structure of a language dictionary.
 * Contains all the necessary words and grammar rules for number conversion.
 */
export interface Dictionary {
  /** Words for digits 0-9. Index 0 is an empty string. */
  ones: string[];
  /** Words for numbers 10-19. */
  teens: string[];
  /** Words for tens (20, 30... 90). Indices 0 and 1 are empty strings. */
  tens: string[];
  /** Words for hundreds (100, 200... 900). Index 0 is an empty string. */
  hundreds: string[];
  /** Scale words (thousands, millions, etc.). Index 0 is an empty string. */
  scales: string[];
  /** The conjunction word used to connect parts (e.g., " و " or " او "). */
  conjunction: string;
  /** The name of the main currency (e.g., "افغانی" or "افغانۍ"). */
  currency: string;
  /** The name of the decimal subunit (e.g., "پول"). */
  decimal: string;
  /** The word for zero. */
  zero: string;
}

/** Extra words used by the options, ordinals and plain-number output. */
export interface ExtraWords {
  /** Word for a negative amount ("منفی" / "منفي"). */
  negative: string;
  /** Legal "only" prefix ("فقط"). */
  only: string;
  /** Legal "in full" suffix ("تمام"). */
  complete: string;
  /** Word for hundredths in plain numbers ("صدم" / "سلمه"). */
  hundredths: string;
}
