import { checkRounding, roundAmount } from "./amount.js";
import { toPersianDigits } from "./numberToWords.js";
import type { Amount, FormatAFNOptions } from "./types.js";

/**
 * Formats an amount as AFN with digits, thousands separators and a currency
 * symbol, e.g. «۱۵٬۵۰۰ ؋» or «15,500 AFN».
 *
 * Accepts the same inputs as `numberToWords` (number, string with Persian or
 * Latin digits, bigint). Negative amounts are formatted with a leading `-`.
 * There is no upper limit other than `Number.MAX_SAFE_INTEGER` for `number`
 * input.
 *
 * @example
 * formatAFN(15500);                                    // "۱۵٬۵۰۰ ؋"
 * formatAFN(15500.5, { digits: 'latin', symbol: 'AFN' }); // "15,500.50 AFN"
 * formatAFN('۱۲۵۰', { symbol: 'افغانی' });             // "۱٬۲۵۰ افغانی"
 * formatAFN(99, { digits: 'latin', position: 'before' }); // "؋ 99"
 */
export function formatAFN(amount: Amount, options?: FormatAFNOptions): string {
  const opts: FormatAFNOptions = options || {};
  const persian = opts.digits !== "latin";
  if (
    opts.digits !== undefined &&
    opts.digits !== "persian" &&
    opts.digits !== "latin"
  ) {
    throw new Error("Invalid digits option. Expected 'persian' or 'latin'.");
  }
  const decimals = opts.decimals === undefined ? "auto" : opts.decimals;
  if (decimals !== "auto" && decimals !== 0 && decimals !== 2) {
    throw new Error("Invalid decimals option. Expected 'auto', 0 or 2.");
  }
  const position = opts.position === undefined ? "after" : opts.position;
  if (position !== "before" && position !== "after") {
    throw new Error("Invalid position option. Expected 'before' or 'after'.");
  }
  const symbol = opts.symbol === undefined ? "؋" : opts.symbol;
  if (typeof symbol !== "string") {
    throw new TypeError('Option "symbol" must be a string.');
  }

  const rounded = roundAmount(amount, {
    allowNegative: true,
    rounding: checkRounding(opts.rounding),
    places: decimals === 0 ? 0 : 2,
    limit: false,
  });

  let integer = rounded.integer;
  if (opts.grouping !== false) {
    integer = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  let text = integer;
  if (decimals === 2 || (decimals === "auto" && rounded.puls > 0)) {
    text += "." + (rounded.puls < 10 ? "0" : "") + rounded.puls;
  }
  if (persian) {
    text = toPersianDigits(text)
      .replace(/,/g, "\u066C")
      .replace(/\./g, "\u066B");
  }
  if (rounded.negative) {
    text = "-" + text;
  }
  if (!symbol) {
    return text;
  }
  return position === "before" ? symbol + " " + text : text + " " + symbol;
}
