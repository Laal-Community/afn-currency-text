# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-21

All additions are backward compatible: `numberToWords(amount, lang)` without options returns exactly the same text as 1.0.1, and the default export is unchanged.

### Added
- `numberToWords(amount, lang, options?)` options:
  - `only` («فقط …») and `complete` («… تمام») legal presets, and custom `prefix` / `suffix`;
  - `currency: false` for words without «افغانی»/«پول» (fractions as hundredths: «یک و بیست و پنج صدم», Pashto «سلمه»);
  - `omitOneBeforeThousand` («هزار و پانصد» instead of «یک هزار و پانصد»);
  - `puls: 'words' | 'digits' | 'none'`;
  - `rounding: 'half-up' | 'truncate'` (default `'half-up'`);
  - `allowNegative` («منفی» in Dari, «منفي» in Pashto).
- Language aliases (case-insensitive): `fa-AF`, `prs`, `fa`, `dari` → Dari; `ps`, `ps-AF`, `pus`, `pashto` → Pashto. `resolveLanguage()` and `SUPPORTED_LANGUAGES` are exported.
- `wordsToNumber(text, lang?)`: parses amount words back to `{ amount, afghani, puls, negative, value, language }` with an exact decimal `amount` string. Understands the package's own output and common variants, and detects the language when `lang` is omitted.
- `formatAFN(amount, options?)`: «۱۵٬۵۰۰ ؋» / «15,500 AFN», with `digits`, `symbol`, `decimals`, `position`, `grouping` and `rounding` options.
- `toOrdinal(n, lang, options?)`: Dari («اول/یکم، دوم، سوم … بیست و یکم، سی‌ام، صدم») and Pashto («لومړی، دوهم، درېیم … شل او یوم، سلم») ordinals.
- `toWords(n, lang, options?)`: plain-number words without currency.
- `MAX_AMOUNT` constant and new types: `LanguageInput`, `NumberToWordsOptions`, `ToWordsOptions`, `FormatAFNOptions`, `ParsedAmount`, `RoundingMode`, `PulsStyle`, `ToOrdinalOptions`.
- Dual **ESM + CommonJS** build (`dist/esm`, `dist/cjs`) with an `exports` map and types for `import` and `require`, `module` field and `sideEffects: false`.
- Tooling: ESLint (flat config, typescript-eslint), Prettier, Jest coverage thresholds (≥95% lines), size-limit budget, `npm run smoke` pack test (CJS, ESM, TypeScript `node16`), `npm run typecheck`.
- CI: type-check and pack smoke test on Node 18–24; lint, format, coverage summary and size budget job.
- Docs: rewritten README, Dari (`README.fa.md`) and Pashto (`README.ps.md`) READMEs, CONTRIBUTING, SECURITY, Code of Conduct (Contributor Covenant), issue and pull request templates.

### Changed
- The package now has an `exports` map. Only the package root (`afn-currency-text`) and `afn-currency-text/package.json` can be imported; deep imports such as `afn-currency-text/dist/index.js` (never documented) no longer resolve. The CommonJS entry moved from `dist/index.js` to `dist/cjs/index.js`.
- The unsupported-language error message now also lists the aliases.

## [1.0.1] - 2026-12-21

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
