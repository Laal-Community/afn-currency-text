# afn-currency-text

> 🇦🇫 Convert numbers to Afghan Afghani (AFN) wording in Dari and Pashto, for invoices, banking, and official documents.

[![npm version](https://img.shields.io/npm/v/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![license](https://img.shields.io/npm/l/afn-currency-text.svg)](https://github.com/Laal-Community/afn-currency-text/blob/main/LICENSE)
[![npm downloads](https://img.shields.io/npm/dt/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![CI / Testing](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml/badge.svg)](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml)

## 🚀 Why this package?

In Afghan banking, invoicing, and legal documents, monetary amounts are commonly written out in words (e.g., `15,500 AFN` as *"پانزده هزار و پانصد افغانی"*).

While generic number-to-words packages exist, they fall short for the Afghan context because:
1. They default to Iranian Rial/Toman logic.
2. They don't handle the specific wording for **Afghan Afghani (AFN)**.
3. They lack proper support for **Pashto** numbers and conjunctions (like using "او" instead of "و").
4. They don't format the decimal subunit (**Puls / پول**).

`afn-currency-text` is built specifically for this, following the formal wording used in Afghan financial and official documents. As with any tool used for legal or financial paperwork, please review the output for your specific requirements.

## ✨ Features

- 🇦🇫 **Tailored for AFN:** Designed for Afghan Afghani and its decimal subunit, Puls.
- 🗣️ **Dual Language Support:** **Dari (`da`)** and **Pashto (`pa`)**.
- 🏛️ **Formal Terminology:** Uses formal wording (e.g., "هزار" instead of spoken "زر" in Pashto).
- 🔢 **Flexible Input:** Accepts `number`, `string` (including Persian/Arabic-Indic digits and thousands separators) and `bigint`.
- 📏 **Up to trillions:** Supports amounts up to `999,999,999,999,999.99`.
- 📦 **Zero Dependencies:** Pure TypeScript, resulting in a tiny bundle.
- 🛡️ **Fully Typed:** Ships with built-in TypeScript definitions.

## 📦 Installation

```bash
npm install afn-currency-text
# or
yarn add afn-currency-text
```

## 💻 Usage

### Basic Usage (Dari)
```javascript
const { numberToWords } = require('afn-currency-text');
// or import { numberToWords } from 'afn-currency-text';
// or import numberToWords from 'afn-currency-text';

console.log(numberToWords(15500, 'da'));
// Output: "پانزده هزار و پانصد افغانی"

console.log(numberToWords(1250.75, 'da'));
// Output: "یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول"

console.log(numberToWords(1234567890123, 'da'));
// Output: "یک تریلیون و دویست و سی و چهار میلیارد و پانصد و شصت و هفت میلیون و هشتصد و نود هزار و صد و بیست و سه افغانی"
```

### Basic Usage (Pashto)
```javascript
const { numberToWords } = require('afn-currency-text');

console.log(numberToWords(15500, 'pa'));
// Output: "پنځلس هزار او پنځه‌سوه افغانۍ"

console.log(numberToWords(2000000, 'pa'));
// Output: "دوه میلیون افغانۍ"
```

### String and BigInt input
```javascript
numberToWords('15,500.50', 'da');
// "پانزده هزار و پانصد افغانی و پنجاه پول"

numberToWords('۱۵٬۵۰۰٫۷۵', 'da'); // Persian digits, Arabic thousands separator and Persian decimal separator
// "پانزده هزار و پانصد افغانی و هفتاد و پنج پول"

numberToWords(1000000000000n, 'pa');
// "یو ټریلیون افغانۍ"
```

## 📖 API Reference

### `numberToWords(amount, lang)`

Converts an amount into its word representation, including the currency name and puls.

#### Parameters:
| Name | Type | Description |
| :--- | :--- | :--- |
| `amount` | `number \| string \| bigint` | The amount to convert (e.g., `15500.50`, `"15,500.50"`, `15500n`). Must not be negative. |
| `lang` | `'da' \| 'pa'` | The target language code. Use `'da'` for Dari and `'pa'` for Pashto. |

#### Accepted input
- **`number`**: non-negative, finite, and not greater than `Number.MAX_SAFE_INTEGER`.
- **`string`**: digits with an optional decimal part, e.g. `"15500"`, `"15500.50"`. Also accepted:
  - thousands separators `,` or `٬` (U+066C), in correct groups of three (`"1,234,567"`);
  - Persian (`۰`–`۹`) and Arabic-Indic (`٠`–`٩`) digits;
  - the Persian/Arabic decimal separator `٫` (U+066B);
  - surrounding whitespace.

  Signs, exponents (`"1e5"`), `".5"`, `"5."` and other formats are rejected.
- **`bigint`**: non-negative integers.

#### Maximum amount
The largest scale word is trillion (Dari `تریلیون`, Pashto `ټریلیون`), so the maximum supported amount is **`999,999,999,999,999.99`**. Larger amounts throw a `RangeError` instead of producing incorrect words. Note that `number` values with a fractional part close to this maximum cannot be represented exactly by JavaScript; pass large amounts as a `string` or `bigint`.

#### Rounding
Amounts are rounded to **2 decimal places (puls)** using **round half-up**. Rounding is done on the decimal text of the amount, not on binary floating-point values, so `0.995` becomes `1` afghani and `1.005` becomes `1` afghani and `1` pul. For `number` input, the decimal text is JavaScript's shortest representation of the number (`String(amount)`).

#### Returns:
`string` - The formatted string including the currency name and decimals (puls).

#### Throws:
| Error | When |
| :--- | :--- |
| `Error` | The amount is negative or `NaN` (message: `Amount must be a valid positive number.`). |
| `Error` | A string amount is not in an accepted format. |
| `Error` | `lang` is not a supported language (`'da'`, `'pa'`). |
| `RangeError` | A `number` is `Infinity` or greater than `Number.MAX_SAFE_INTEGER`. |
| `RangeError` | The amount (after rounding) exceeds `999,999,999,999,999.99`. |
| `TypeError` | The amount is not a `number`, `string` or `bigint`. |

## 🔤 Spelling notes (Pashto)

- Hundreds from 200 to 900 are written as the digit word + Zero Width Non-Joiner (U+200C) + `سوه` (e.g. `دوه‌سوه`, `پنځه‌سوه`); 100 is `سل`.
- Thousands use the formal `هزار` rather than the spoken `زر`.
- Trillion is written `ټریلیون`.

## 🌐 Compatibility

The package is compiled to ES2020 JavaScript (CommonJS). It works in **Node.js 18+** and modern browsers (via your bundler). It is not intended for legacy engines such as Internet Explorer. `bigint` input requires an engine with BigInt support, which all supported environments have.

## 🧪 Testing

The package is tested using Jest. To run the test suite locally:

```bash
npm test
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/Laal-Community/afn-currency-text/issues). Native speakers' reviews of Dari and Pashto wording are especially appreciated.

## 📄 License

MIT © Laal Community. See [LICENSE](https://github.com/Laal-Community/afn-currency-text/blob/main/LICENSE).

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/Laal-Community">Laal Community</a>
</div>
