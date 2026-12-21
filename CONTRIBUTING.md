# Contributing to afn-currency-text

Thank you for helping improve `afn-currency-text`! Bug reports, wording reviews by native Dari and Pashto speakers, documentation fixes and pull requests are all welcome.

By participating you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Reporting bugs and wording issues

Open an [issue](https://github.com/Laal-Community/afn-currency-text/issues/new/choose) and include:

- the exact call (`numberToWords(15500, 'pa', { only: true })`), the output you got and the output you expected;
- for wording issues, a source if you have one (an official form, a bank document, a style guide).

Please report security issues privately, as described in [SECURITY.md](SECURITY.md).

## Development setup

Requires Node.js 18+ (lint and size checks need Node 20+).

```bash
git clone https://github.com/Laal-Community/afn-currency-text.git
cd afn-currency-text
npm ci
```

| Command                 | What it does                                            |
| :---------------------- | :------------------------------------------------------ |
| `npm test`              | Run the Jest test suite                                 |
| `npm run test:coverage` | Tests with coverage thresholds (≥95% lines)             |
| `npm run typecheck`     | Type-check sources and tests                            |
| `npm run lint`          | ESLint (flat config, typescript-eslint)                 |
| `npm run format`        | Format with Prettier (`format:check` to only check)     |
| `npm run build`         | Build `dist/esm` and `dist/cjs`                         |
| `npm run smoke`         | Pack, install the tarball and test require/import/types |
| `npm run size`          | Check the bundle size budget (size-limit)               |

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Add or update tests for every change. Default `numberToWords(amount, lang)` output must not change: existing users rely on it in legal documents.
3. Run `npm run lint && npm run format:check && npm run typecheck && npm run test:coverage && npm run build && npm run smoke`.
4. Add an entry under "Unreleased" in [CHANGELOG.md](CHANGELOG.md).
5. Open a pull request against `main` and fill in the template.

## Releases

Maintainers release by bumping `version` in `package.json`, updating the CHANGELOG, and publishing a GitHub release with a `vX.Y.Z` tag. The Release workflow publishes to npm with Trusted Publishing (OIDC) and provenance; no npm token is stored in the repository.
