# afn-currency-text

**English** · [دری](README.fa.md) · [پښتو](README.ps.md)

> 🇦🇫 Convert numbers to Afghan Afghani (AFN) wording in Dari and Pashto, for invoices, banking, and official documents — and back again.

[![npm version](https://img.shields.io/npm/v/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![license](https://img.shields.io/npm/l/afn-currency-text.svg)](https://github.com/Laal-Community/afn-currency-text/blob/main/LICENSE)
[![npm downloads](https://img.shields.io/npm/dt/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![CI / Testing](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml/badge.svg)](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml)

## 🚀 Why this package?

In Afghan banking, invoicing, and legal documents, monetary amounts are commonly written out in words (e.g., `15,500 AFN` as _"پانزده هزار و پانصد افغانی"_).

Generic number-to-words packages fall short for the Afghan context because:

1. They default to Iranian Rial/Toman logic.
2. They don't handle the specific wording for **Afghan Afghani (AFN)**.
3. They lack proper support for **Pashto** numbers and conjunctions (like using "او" instead of "و").
4. They don't format the decimal subunit (**Puls / پول**).

`afn-currency-text` is built specifically for this, following the formal wording used in Afghan financial and official documents. As with any tool used for legal or financial paperwork, please review the output for your specific requirements.

## ✨ Features

- 🇦🇫 **Tailored for AFN:** Afghani and its subunit, puls.
- 🗣️ **Dari and Pashto**, with common language aliases (`fa-AF`, `prs`, `ps`, `pus`, …).
- 🏛️ **Legal wording options:** «فقط … افغانی», «… افغانی تمام», custom prefix/suffix, negative amounts.
- 🔁 **Words → number:** `wordsToNumber()` parses the package's output and common variants.
- 💱 **Formatting:** `formatAFN()` → `۱۵٬۵۰۰ ؋` or `15,500 AFN`.
- 🔢 **Ordinals and plain numbers:** `toOrdinal()` («بیست و یکم», «درېیم») and `toWords()`.
- 🔣 **Flexible input:** `number`, `string` (Persian/Arabic-Indic digits, thousands separators) and `bigint`.
- 📏 **Up to trillions:** amounts up to `999,999,999,999,999.99`, exact (no floating-point loss).
- 📦 **Zero dependencies**, tiny, tree-shakeable, **ESM + CommonJS**, fully typed.

## 📦 Installation

```bash
npm install afn-currency-text
# or
yarn add afn-currency-text
```

## 💻 Quick start

```js
import numberToWords, {
  wordsToNumber,
  formatAFN,
  toOrdinal,
  toWords,
} from "afn-currency-text";
// CommonJS: const { numberToWords, wordsToNumber } = require("afn-currency-text");

numberToWords(15500, "da");
// "پانزده هزار و پانصد افغانی"

numberToWords(1250.75, "da");
// "یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول"

numberToWords(15500.5, "pa");
// "پنځلس هزار او پنځه‌سوه افغانۍ او پنځوس پول"

numberToWords(15500, "da", { only: true });
// "فقط پانزده هزار و پانصد افغانی"

wordsToNumber("پانزده هزار و پانصد افغانی و پنجاه پول").amount;
// "15500.50"

formatAFN(15500); // "۱۵٬۵۰۰ ؋"
formatAFN(15500.5, { digits: "latin", symbol: "AFN" }); // "15,500.50 AFN"

toOrdinal(21, "da"); // "بیست و یکم"
toOrdinal(3, "pa"); // "درېیم"
toWords(1500, "da"); // "یک هزار و پانصد"
```

## 📖 API

### `numberToWords(amount, lang, options?)`

Converts an amount to words, including the currency name and puls. Also the default export.

| Parameter | Type                         | Description                                                         |
| :-------- | :--------------------------- | :------------------------------------------------------------------ |
| `amount`  | `number \| string \| bigint` | The amount, e.g. `15500.50`, `"15,500.50"`, `"۱۵٬۵۰۰"`, `15500n`.   |
| `lang`    | `LanguageInput`              | `'da'` (Dari) or `'pa'` (Pashto), or an alias (see below).          |
| `options` | `NumberToWordsOptions`       | Optional. Without options the output is exactly the same as in 1.0. |

#### Options

| Option                  | Type                            | Default     | Effect                                                                                                            |
| :---------------------- | :------------------------------ | :---------- | :---------------------------------------------------------------------------------------------------------------- |
| `only`                  | `boolean`                       | `false`     | Prefix «فقط»: «فقط پانزده هزار افغانی».                                                                           |
| `complete`              | `boolean`                       | `false`     | Suffix «تمام»: «پانزده هزار افغانی تمام».                                                                         |
| `prefix`                | `string`                        | —           | Custom text before the words (overrides `only`), e.g. `"مبلغ"`.                                                   |
| `suffix`                | `string`                        | —           | Custom text after the words (overrides `complete`).                                                               |
| `currency`              | `boolean`                       | `true`      | `false` writes a plain number with no «افغانی»/«پول»; a fraction is written as hundredths: «یک و بیست و پنج صدم». |
| `omitOneBeforeThousand` | `boolean`                       | `false`     | «هزار و پانصد» instead of «یک هزار و پانصد». Only affects the thousands group.                                    |
| `puls`                  | `'words' \| 'digits' \| 'none'` | `'words'`   | `'digits'` → «ده افغانی و ۵۰ پول»; `'none'` → no puls, the amount is first rounded to whole afghani.              |
| `rounding`              | `'half-up' \| 'truncate'`       | `'half-up'` | How amounts are rounded to 2 decimals (or to whole afghani with `puls: 'none'`).                                  |
| `allowNegative`         | `boolean`                       | `false`     | Accept negative amounts and prefix «منفی» (Dari) / «منفي» (Pashto). Without it, negative amounts throw.           |

```js
numberToWords(15500, "da", { complete: true });
// "پانزده هزار و پانصد افغانی تمام"
numberToWords(1500, "da", { omitOneBeforeThousand: true });
// "هزار و پانصد افغانی"
numberToWords(10.5, "da", { puls: "digits" });
// "ده افغانی و ۵۰ پول"
numberToWords(2.999, "da", { rounding: "truncate" });
// "دو افغانی و نود و نه پول"
numberToWords(-12.5, "pa", { allowNegative: true });
// "منفي دولس افغانۍ او پنځوس پول"
numberToWords(1500, "pa", { prefix: "مبلغ", currency: false });
// "مبلغ یو هزار او پنځه‌سوه"
```

### `toWords(n, lang, options?)`

Words for a plain number (no currency). Same as `numberToWords(n, lang, { currency: false, allowNegative: true })`. Options: `omitOneBeforeThousand`, `rounding`, `allowNegative` (default `true`).

```js
toWords(1500, "pa"); // "یو هزار او پنځه‌سوه"
toWords(-10, "da"); // "منفی ده"
toWords(1.25, "da"); // "یک و بیست و پنج صدم"
```

### `wordsToNumber(text, lang?)`

Parses amount words back into a number. Returns a `ParsedAmount`:

```ts
interface ParsedAmount {
  amount: string; // exact decimal string: "15500", "15500.50", "-12.05"
  afghani: string; // whole afghani, digits only: "15500"
  puls: number; // 0–99
  negative: boolean;
  value: number; // Number(amount) — convenience, may lose precision above 2^53
  language: "da" | "pa"; // detected, or the `lang` you passed
}
```

```js
wordsToNumber("پنځلس هزار او پنځه‌سوه افغانۍ او پنځه پول");
// { amount: "15500.05", afghani: "15500", puls: 5, negative: false, value: 15500.05, language: "pa" }

wordsToNumber("فقط دو صد و پنجاه هزار افغانی تمام").amount; // "250000"
wordsToNumber("هزار و پانصد").amount; // "1500"
wordsToNumber("ده افغانی و ۵۰ پول").amount; // "10.50"
wordsToNumber("منفی صد افغانی").amount; // "-100"
```

It understands everything `numberToWords` and `toWords` produce (with any option except a custom `prefix`/`suffix`), plus common variants: with or without «یک»/«یو» before «هزار»; «فقط», «تمام», «یوازې», «بس»; hundreds joined, spaced or with a ZWNJ («دوصد», «دو صد», «یکصد», «دوه سوه», «دوه‌سوه»); «ملیون»/«ملیارد», Pashto «زر»; Arabic «ي»/«ك»; puls as digits.

Words of both languages are accepted either way; `lang` only sets `result.language`. When omitted, the language is detected (Pashto letters or Pashto-only words → `'pa'`, otherwise `'da'`). Unknown words or malformed amounts throw an `Error` that names the problem.

> In plain-number text («یک و بیست و پنج صدم») the fraction is read as the last group of 1–99 before «صدم»/«سلمه». Text like «صد و بیست و پنج صدم» is ambiguous by nature; money amounts with «افغانی» and «پول» are never ambiguous.

### `formatAFN(amount, options?)`

Formats an amount with digits, separators and a currency symbol. Accepts the same inputs as `numberToWords`; negative amounts get a leading `-`.

| Option     | Type                      | Default     | Effect                                                                |
| :--------- | :------------------------ | :---------- | :-------------------------------------------------------------------- |
| `digits`   | `'persian' \| 'latin'`    | `'persian'` | `۱۵٬۵۰۰٫۵۰` (Persian digits, `٬` and `٫`) or `15,500.50`.             |
| `symbol`   | `string`                  | `'؋'`       | E.g. `'AFN'`, `'افغانی'`, `'افغانۍ'`; `''` omits it.                  |
| `decimals` | `'auto' \| 0 \| 2`        | `'auto'`    | `'auto'`: 2 decimals only when there are puls; `0` rounds to afghani. |
| `position` | `'before' \| 'after'`     | `'after'`   | Symbol position, separated by a space.                                |
| `grouping` | `boolean`                 | `true`      | Thousands separators.                                                 |
| `rounding` | `'half-up' \| 'truncate'` | `'half-up'` | Rounding mode.                                                        |

```js
formatAFN(15500); // "۱۵٬۵۰۰ ؋"
formatAFN("۱۲۵۰", { symbol: "افغانی" }); // "۱٬۲۵۰ افغانی"
formatAFN(5, { digits: "latin", decimals: 2, symbol: "AFN" }); // "5.00 AFN"
formatAFN(99, { digits: "latin", position: "before" }); // "؋ 99"
```

### `toOrdinal(n, lang, options?)`

Ordinal words for a positive whole number (up to 999,999,999,999,999).

| n    | Dari                                 | Pashto    |
| :--- | :----------------------------------- | :-------- |
| 1    | اول (or یکم with `{ first: "یکم" }`) | لومړی     |
| 2    | دوم                                  | دوهم      |
| 3    | سوم                                  | درېیم     |
| 4    | چهارم                                | څلورم     |
| 5    | پنجم                                 | پنځم      |
| 10   | دهم                                  | لسم       |
| 21   | بیست و یکم                           | شل او یوم |
| 30   | سی‌ام                                | دیرشم     |
| 100  | صدم                                  | سلم       |
| 1000 | یک هزارم                             | یو هزارم  |

Ordinals are the cardinal words with the last word turned into its ordinal form. Throws for `0`, negatives and fractions.

### Languages and aliases

| Language | Codes (case-insensitive, `_` or `-`) |
| :------- | :----------------------------------- |
| Dari     | `da`, `fa-AF`, `prs`, `fa`, `dari`   |
| Pashto   | `pa`, `ps`, `ps-AF`, `pus`, `pashto` |

`resolveLanguage(code)` returns `'da'` or `'pa'` (or throws). `SUPPORTED_LANGUAGES` is `['da', 'pa']`.

> `'pa'` is kept for backward compatibility; note that in ISO 639-1 `pa` is Punjabi and Pashto is `ps`. Both work here.

### Accepted input

- **`number`**: finite, not greater than `Number.MAX_SAFE_INTEGER` in magnitude, non-negative unless allowed.
- **`string`**: digits with an optional decimal part, e.g. `"15500"`, `"15500.50"`. Also accepted: thousands separators `,` or `٬` (U+066C) in correct groups of three; Persian (`۰`–`۹`) and Arabic-Indic (`٠`–`٩`) digits; the decimal separator `٫` (U+066B); surrounding whitespace; a leading `-`/`−` when negatives are allowed. Exponents (`"1e5"`), `".5"`, `"5."` and other formats are rejected.
- **`bigint`**: integers.

### Rounding

Amounts are rounded to **2 decimal places (puls)**. The default is **round half-up**, done on the decimal text of the amount — not on binary floating-point values — so `0.995` becomes `1` afghani and `1.005` becomes `1` afghani and `1` pul. With `rounding: 'truncate'` extra digits are dropped (`2.999` → 2 afghani 99 puls). For `number` input, the decimal text is JavaScript's shortest representation of the number (`String(amount)`).

### Maximum amount

The largest scale word is trillion (Dari `تریلیون`, Pashto `ټریلیون`), so the maximum for the word functions is **`999,999,999,999,999.99`** (exported as `MAX_AMOUNT`). Larger amounts throw a `RangeError` instead of producing incorrect words. `number` values with a fraction close to this maximum cannot be represented exactly by JavaScript; pass large amounts as a `string` or `bigint`. `formatAFN` has no upper limit for strings and bigints.

### Errors

| Error        | When                                                                                                                            |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `Error`      | Negative amount without `allowNegative`, or `NaN` (`Amount must be a valid positive number.`).                                  |
| `Error`      | A string amount is not in an accepted format (`Invalid amount string …`).                                                       |
| `Error`      | Unsupported language (the message lists codes and aliases).                                                                     |
| `Error`      | Invalid option value (`puls`, `rounding`, `digits`, `decimals`, `position`).                                                    |
| `Error`      | `wordsToNumber`: unknown word or malformed amount (`Cannot parse "…": …`).                                                      |
| `Error`      | `toOrdinal`: `0`, negative or fractional number.                                                                                |
| `RangeError` | `Infinity`, a `number` above `Number.MAX_SAFE_INTEGER`, or an amount above the maximum.                                         |
| `TypeError`  | Amount is not a `number`/`string`/`bigint`; a `prefix`/`suffix`/`symbol` is not a string; `wordsToNumber` text is not a string. |

## 🔤 Spelling notes

- Pashto hundreds 200–900 are the digit word + ZWNJ (U+200C) + `سوه` (`دوه‌سوه`, `پنځه‌سوه`); 100 is `سل`.
- Thousands use the formal `هزار` (not the spoken Pashto `زر`, which `wordsToNumber` still understands).
- Trillion is `تریلیون` in Dari and `ټریلیون` in Pashto.
- Pashto legal presets use «فقط» and «تمام», negative is «منفي», and plain-number hundredths are «سلمه». Native-speaker review of Pashto wording is very welcome.

## 🌐 Compatibility

ES2020 JavaScript, shipped as both **ES modules** (`import`) and **CommonJS** (`require`) with an `exports` map and TypeScript types for each. Works in **Node.js 18+** and modern browsers via your bundler. `sideEffects: false`, so unused functions are tree-shaken. Not intended for legacy engines such as Internet Explorer.

## 🧪 Development

```bash
npm ci
npm test               # Jest
npm run test:coverage  # with coverage thresholds
npm run typecheck
npm run lint           # ESLint
npm run format:check   # Prettier
npm run build          # dist/esm + dist/cjs
npm run smoke          # pack, install and test require/import/types
npm run size           # bundle size budget
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Please report security issues as described in [SECURITY.md](SECURITY.md).

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Check the [issues page](https://github.com/Laal-Community/afn-currency-text/issues). Native speakers' reviews of Dari and Pashto wording are especially appreciated. This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

## 📄 License

MIT © Laal Community. See [LICENSE](https://github.com/Laal-Community/afn-currency-text/blob/main/LICENSE).

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/Laal-Community">Laal Community</a>
</div>
