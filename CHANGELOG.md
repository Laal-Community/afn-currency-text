# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - Unreleased

### Added
- Trillion scale: Dari `تریلیون`, Pashto `ټریلیون`. Maximum supported amount is now `999,999,999,999,999.99`.
- `string` input: plain digits with optional decimal part, thousands separators (`,`, `٬`), Persian and Arabic-Indic digits, and the Persian decimal separator (`٫`).
- `bigint` input for integer amounts.
- TypeScript signature is now `numberToWords(amount: number | string | bigint, lang: Language)`; `Amount` type is exported.
- `engines.node: ">=18"`.
- CHANGELOG.

### Fixed
- Amounts above the largest scale no longer drop scale words (e.g. `1234567890123` was read as "یک و دویست و سی و چهار میلیارد…"); they are now converted correctly up to the trillion scale and a `RangeError` is thrown above the maximum.
- `Infinity` and numbers above `Number.MAX_SAFE_INTEGER` now throw a `RangeError` (previously `1e21` returned "یک افغانی" and `MAX_SAFE_INTEGER + 2` was silently wrong).
- Decimal rounding: puls are computed from the decimal text with round half-up instead of `toFixed`, so `0.995` → `1` afghani (was 99 puls) and `1.005` → 1 afghani and 1 pul (puls were dropped).
- Unknown `lang` values now throw a clear `Error` listing the supported languages.
- Pashto: 13 is `دیارلس` (was `دیارس`); 500 is `پنځه‌سوه` (was `پنځوسوه`); all hundreds 200–900 consistently use `<digit> + ZWNJ + سوه`.
- README: corrected Pashto examples, removed inaccurate ES3/IE8 legacy-compatibility claims, updated repository links.

### Changed
- Non-`number`/`string`/`bigint` amounts (e.g. `null`, `undefined`, objects) now throw a `TypeError`.
- Package author is now Laal Community; repository, bugs and homepage URLs point to `Laal-Community/afn-currency-text`.
- LICENSE copyright holder is now Laal Community (still MIT).
- `dist/` is no longer committed; it is built on publish (`prepublishOnly: npm test && npm run build`) instead of on every install (`prepare`).
- CI runs on Node 18, 20, 22 and 24 and smoke-tests the compiled output.
- Removed `legacy`, `ie-compatible` and `es5` keywords.

## [1.0.0]

### Added
- Initial release: `numberToWords(amount, lang)` converting numbers to AFN words in Dari (`da`) and Pashto (`pa`), with puls (decimal) support up to the billion (`میلیارد`) scale.
