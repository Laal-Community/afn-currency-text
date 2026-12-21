import { numberToWords } from "./numberToWords.js";

export { numberToWords, toWords } from "./numberToWords.js";
export { wordsToNumber } from "./wordsToNumber.js";
export { formatAFN } from "./format.js";
export { toOrdinal } from "./ordinal.js";
export type { ToOrdinalOptions } from "./ordinal.js";
export { resolveLanguage, SUPPORTED_LANGUAGES } from "./language.js";
export { MAX_AMOUNT_TEXT as MAX_AMOUNT } from "./amount.js";
export type {
  Amount,
  Dictionary,
  FormatAFNOptions,
  Language,
  LanguageInput,
  NumberToWordsOptions,
  ParsedAmount,
  PulsStyle,
  RoundingMode,
  ToWordsOptions,
} from "./types.js";

/**
 * Default export for convenience.
 * Allows importing the function as: import numberToWords from 'afn-currency-text';
 */
export default numberToWords;
