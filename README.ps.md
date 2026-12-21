<div dir="rtl">

# afn-currency-text

[English](README.md) · [دری](README.fa.md) · **پښتو**

> 🇦🇫 د افغانۍ (AFN) مبلغونه په دري او پښتو ژبو په تورو اړول، د بلونو، بانکدارۍ او رسمي اسنادو لپاره — او برعکس.

[![npm version](https://img.shields.io/npm/v/afn-currency-text.svg)](https://www.npmjs.com/package/afn-currency-text)
[![CI / Testing](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml/badge.svg)](https://github.com/Laal-Community/afn-currency-text/actions/workflows/ci.yml)

## 🚀 ولې دا کڅوړه؟

د افغانستان په بانکي، مالي او حقوقي اسنادو کې مبلغونه معمولاً په تورو لیکل کېږي (لکه «پنځلس هزار او پنځه‌سوه افغانۍ»). عمومي کڅوړې د ایران ریال او تومان ته جوړې شوې دي، د افغانۍ او پول کلمې نه پېژني او پښتو ته سم ملاتړ نه لري. دا کڅوړه همدې کار ته جوړه شوې ده. لکه د هر هغه وسیلې په څېر چې په مالي یا حقوقي اسنادو کې کارېږي، مهرباني وکړئ پایله د خپلې اړتیا لپاره وګورئ.

## ✨ ځانګړتیاوې

- دري او پښتو، د ژبې له بدیلو نومونو سره (`ps`، `ps-AF`، `pus`، `fa-AF`، …)
- د حقوقي عبارت انتخابونه: «فقط … افغانۍ»، «… افغانۍ تمام»، دلخواه مختاړی او وروستاړی، منفي مبلغونه
- له تورو څخه عدد ته اړول: `wordsToNumber()`
- د مبلغ بڼه: `formatAFN()` ← `۱۵٬۵۰۰ ؋`
- ترتیبي عددونه: `toOrdinal()` («لومړی»، «دوهم»، «درېیم») او ساده عددونه: `toWords()`
- `number`، `string` (له فارسي عددونو او د زرګونو له بېلوونکي سره) او `bigint` ننوتنه
- تر `999,999,999,999,999.99` پورې، پرته له دې چې دقت له منځه لاړ شي
- هېڅ تړاو نه لري، ESM او CommonJS، د TypeScript ډولونه لري

## 📦 نصب

<div dir="ltr">

```bash
npm install afn-currency-text
```

</div>

## 💻 کارول

<div dir="ltr">

```js
import numberToWords, {
  wordsToNumber,
  formatAFN,
  toOrdinal,
  toWords,
} from "afn-currency-text";

numberToWords(15500, "ps"); // "پنځلس هزار او پنځه‌سوه افغانۍ"
numberToWords(15500.5, "pa"); // "پنځلس هزار او پنځه‌سوه افغانۍ او پنځوس پول"
numberToWords(10, "pa", { only: true, complete: true }); // "فقط لس افغانۍ تمام"
numberToWords(-12.5, "pa", { allowNegative: true }); // "منفي دولس افغانۍ او پنځوس پول"

wordsToNumber("پنځلس هزار او پنځه‌سوه افغانۍ او پنځه پول").amount; // "15500.05"
formatAFN(15500, { symbol: "افغانۍ" }); // "۱۵٬۵۰۰ افغانۍ"
toOrdinal(3, "ps"); // "درېیم"
toWords(1500, "pashto"); // "یو هزار او پنځه‌سوه"
```

</div>

## 📖 د API لارښود

### `numberToWords(amount, lang, options?)`

مبلغ د افغانۍ او پول له نومونو سره په تورو لیکي. پرته له انتخابونو، پایله بالکل د 1.0 نسخې په څېر ده.

| انتخاب                  | ډیفالټ      | کار                                                                         |
| :---------------------- | :---------- | :-------------------------------------------------------------------------- |
| `only`                  | `false`     | په پیل کې «فقط»                                                             |
| `complete`              | `false`     | په پای کې «تمام»                                                            |
| `prefix` / `suffix`     | —           | دلخواه متن په پیل / پای کې                                                  |
| `currency`              | `true`      | `false` ← پرته له «افغانۍ» او «پول»؛ کسر د «سلمه» په بڼه                    |
| `omitOneBeforeThousand` | `false`     | د «یو هزار» پر ځای «هزار»                                                   |
| `puls`                  | `'words'`   | `'digits'` ← «۵۰ پول»؛ `'none'` ← پرته له پول (مبلغ بشپړې افغانۍ ته ګردېږي) |
| `rounding`              | `'half-up'` | `'truncate'` اضافي عددونه لرې کوي                                           |
| `allowNegative`         | `false`     | منفي مبلغونه د «منفي» له کلمې سره منل                                       |

### `wordsToNumber(text, lang?)`

توري بېرته عدد ته اړوي او پایله داسې ورکوي: `{ amount, afghani, puls, negative, value, language }`. `amount` دقیق اعشاري متن دی (لکه `"15500.50"`). «دوه‌سوه» او «دوه سوه»، «زر»، «فقط» او «تمام» پېژني. که ژبه ورنه کړل شي، پخپله پېژندل کېږي.

### `formatAFN(amount, options?)`

انتخابونه: `digits` (`'persian'` یا `'latin'`)، `symbol` (`'؋'`، `'AFN'`، `'افغانۍ'`)، `decimals` (`'auto'`، `0`، `2`)، `position`، `grouping` او `rounding`.

### `toOrdinal(n, lang)` او `toWords(n, lang)`

`toOrdinal`: لومړی، دوهم، درېیم، څلورم، پنځم، شپږم، اووم، اتم، نهم، لسم، … شل او یوم، سلم. `toWords`: ساده عدد پرته له پیسو.

### ژبې

پښتو: `pa`، `ps`، `ps-AF`، `pus`، `pashto` — دري: `da`، `fa-AF`، `prs`، `fa`، `dari`.

### ګردول، تر ټولو لوی مبلغ او تېروتنې

- مبلغ دوو اعشاري ځایونو (پول) ته د «نیمایي پورته» په طریقه ګردېږي؛ نو `0.995` یوه افغانۍ کېږي.
- تر ټولو لوی مبلغ `999,999,999,999,999.99` دی (تر ټولو لوی واحد: ټریلیون). له دې لوی مبلغونه `RangeError` ورکوي.
- منفي مبلغ (پرته له `allowNegative`)، `NaN`، ناسم متن، ناملاتړې ژبه او ناسم انتخاب `Error` ورکوي.

بشپړ جزئیات په [انګلیسي README](README.md) کې دي.

## 🤝 ونډه اخیستل

ستاسو ونډه ښه راغلاست ده، په ځانګړې توګه د پښتو او دري کلمو بیاکتنه د اصلي ویونکو له خوا. [CONTRIBUTING.md](CONTRIBUTING.md) وګورئ.

## 📄 جواز

MIT © Laal Community

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/Laal-Community">Laal Community</a>
</div>

</div>
