<div dir="rtl">

# afn-currency-text

[English](README.md) · **دری** · [پښتو](README.ps.md)

> 🇦🇫 تبدیل اعداد به حروف افغانی (AFN) به زبان‌های دری و پښتو، برای بل‌ها، بانک‌داری و اسناد رسمی — و برعکس.

[![npm version](https://img.shields.io/npm/v/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![CI / Testing](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml/badge.svg)](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml)

## 🚀 چرا این بسته؟

در اسناد بانکی، بل‌ها و اسناد حقوقی افغانستان، مبالغ معمولاً به حروف نوشته می‌شوند (مثلاً `15,500 AFN` به شکل «پانزده هزار و پانصد افغانی»). بسته‌های عمومی معمولاً بر اساس ریال و تومان ایران ساخته شده‌اند، واژه‌های افغانی و پول را نمی‌شناسند و از پښتو پشتیبانی درست ندارند. این بسته مخصوص همین کار ساخته شده است. مانند هر ابزاری که برای اسناد مالی یا حقوقی به کار می‌رود، لطفاً خروجی را برای نیاز خود بازبینی کنید.

## ✨ ویژگی‌ها

- دری و پښتو، با نام‌های جایگزین زبان (`fa-AF`، `prs`، `ps`، `pus` و …)
- گزینه‌های عبارت حقوقی: «فقط … افغانی»، «… افغانی تمام»، پیشوند و پسوند دلخواه، مبالغ منفی
- تبدیل حروف به عدد با `wordsToNumber()`
- قالب‌بندی مبلغ با `formatAFN()` ← `۱۵٬۵۰۰ ؋`
- اعداد ترتیبی با `toOrdinal()` («بیست و یکم») و اعداد ساده با `toWords()`
- ورودی `number`، `string` (با رقم‌های فارسی و جداکنندهٔ هزارگان) و `bigint`
- تا `999,999,999,999,999.99` بدون از دست رفتن دقت
- بدون وابستگی، ESM و CommonJS، همراه با تایپ‌های TypeScript

## 📦 نصب

<div dir="ltr">

```bash
npm install afn-currency-text
```

</div>

## 💻 استفاده

<div dir="ltr">

```js
import numberToWords, {
  wordsToNumber,
  formatAFN,
  toOrdinal,
  toWords,
} from "afn-currency-text";

numberToWords(15500, "da"); // "پانزده هزار و پانصد افغانی"
numberToWords(1250.75, "da"); // "یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول"
numberToWords(15500, "da", { only: true }); // "فقط پانزده هزار و پانصد افغانی"
numberToWords(15500, "da", { complete: true }); // "پانزده هزار و پانصد افغانی تمام"
numberToWords(1500, "da", { omitOneBeforeThousand: true }); // "هزار و پانصد افغانی"
numberToWords(10.5, "da", { puls: "digits" }); // "ده افغانی و ۵۰ پول"
numberToWords(-100, "da", { allowNegative: true }); // "منفی صد افغانی"

wordsToNumber("پانزده هزار و پانصد افغانی و پنجاه پول").amount; // "15500.50"
formatAFN(15500); // "۱۵٬۵۰۰ ؋"
formatAFN(15500.5, { digits: "latin", symbol: "AFN" }); // "15,500.50 AFN"
toOrdinal(3, "da"); // "سوم"
toWords(1500, "da"); // "یک هزار و پانصد"
```

</div>

## 📖 راهنمای API

### `numberToWords(amount, lang, options?)`

مبلغ را با نام پول (افغانی) و پول (یک صدم افغانی) به حروف می‌نویسد. بدون گزینه‌ها خروجی دقیقاً همانند نسخهٔ 1.0 است.

| گزینه                   | پیش‌فرض     | کار                                                                                    |
| :---------------------- | :---------- | :------------------------------------------------------------------------------------- |
| `only`                  | `false`     | افزودن «فقط» در آغاز                                                                   |
| `complete`              | `false`     | افزودن «تمام» در پایان                                                                 |
| `prefix` / `suffix`     | —           | متن دلخواه در آغاز / پایان (به جای `only` / `complete`)                                |
| `currency`              | `true`      | با `false` بدون «افغانی» و «پول»؛ کسر به شکل «صدم» نوشته می‌شود: «یک و بیست و پنج صدم» |
| `omitOneBeforeThousand` | `false`     | «هزار» به جای «یک هزار»                                                                |
| `puls`                  | `'words'`   | `'digits'` ← «۵۰ پول»؛ `'none'` ← بدون پول (مبلغ به افغانی کامل گرد می‌شود)            |
| `rounding`              | `'half-up'` | `'truncate'` رقم‌های اضافی را حذف می‌کند                                               |
| `allowNegative`         | `false`     | پذیرفتن مبالغ منفی با واژهٔ «منفی»                                                      |

### `wordsToNumber(text, lang?)`

حروف را به عدد برمی‌گرداند و نتیجه را به شکل `{ amount, afghani, puls, negative, value, language }` می‌دهد. `amount` یک رشتهٔ دقیق اعشاری است (مثلاً `"15500.50"`). شکل‌های گوناگون را می‌شناسد: با یا بدون «یک» پیش از «هزار»، «فقط» و «تمام»، «دوصد» / «دو صد» / «یکصد»، و پول به رقم. اگر زبان داده نشود، خودکار تشخیص داده می‌شود.

### `formatAFN(amount, options?)`

گزینه‌ها: `digits` (`'persian'` یا `'latin'`)، `symbol` (`'؋'`، `'AFN'`، `'افغانی'`، `'افغانۍ'`)، `decimals` (`'auto'`، `0`، `2`)، `position` (`'before'` یا `'after'`)، `grouping` و `rounding`.

### `toOrdinal(n, lang)` و `toWords(n, lang)`

`toOrdinal`: اول، دوم، سوم، چهارم، … بیست و یکم، سی‌ام، صدم، یک هزارم (با `{ first: "یکم" }` برای ۱ «یکم» برمی‌گرداند). `toWords`: عدد ساده بدون واحد پول.

### زبان‌ها

دری: `da`، `fa-AF`، `prs`، `fa`، `dari` — پښتو: `pa`، `ps`، `ps-AF`، `pus`، `pashto` (بدون حساسیت به حروف بزرگ و کوچک).

### گرد کردن، بیشترین مبلغ و خطاها

- گرد کردن به دو رقم اعشار (پول) به روش «نیم به بالا» روی متن اعشاری عدد انجام می‌شود؛ بنابراین `0.995` می‌شود یک افغانی.
- بیشترین مبلغ `999,999,999,999,999.99` است (بزرگ‌ترین واحد: تریلیون). مبالغ بزرگ‌تر خطای `RangeError` می‌دهند. برای مبالغ بزرگ از `string` یا `bigint` استفاده کنید.
- مبلغ منفی (بدون `allowNegative`)، `NaN`، رشتهٔ نادرست، زبان پشتیبانی‌نشده و گزینهٔ نادرست خطای `Error` می‌دهند؛ نوع نادرست ورودی خطای `TypeError` می‌دهد.

جزئیات کامل در [README انگلیسی](README.md) آمده است.

## 🤝 مشارکت

از مشارکت شما استقبال می‌کنیم؛ به‌ویژه بازبینی واژه‌های دری و پښتو توسط گویشوران بومی. [CONTRIBUTING.md](CONTRIBUTING.md) را ببینید.

## 📄 مجوز

MIT © Laal Community

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/Laal-Community">Laal Community</a>
</div>

</div>
