import type { Language, LanguageInput } from "./types.js";

/** Canonical language codes. */
export const SUPPORTED_LANGUAGES: readonly Language[] = ["da", "pa"];

/** Alias (lower-case, `-` separated) → canonical language code. */
export const LANGUAGE_ALIASES: Readonly<Record<string, Language>> = {
  da: "da",
  "fa-af": "da",
  prs: "da",
  fa: "da",
  dari: "da",
  pa: "pa",
  ps: "pa",
  "ps-af": "pa",
  pus: "pa",
  pashto: "pa",
};

/**
 * Resolves a language code or alias to `'da'` or `'pa'`.
 * Matching is case-insensitive; `_` is accepted in place of `-`.
 *
 * @throws {Error} If the language is not supported.
 */
export function resolveLanguage(lang: LanguageInput | string): Language {
  if (typeof lang === "string") {
    const key = lang.trim().toLowerCase().replace(/_/g, "-");
    if (Object.prototype.hasOwnProperty.call(LANGUAGE_ALIASES, key)) {
      return LANGUAGE_ALIASES[key];
    }
  }
  throw new Error(
    'Unsupported language "' +
      String(lang) +
      '". Supported languages are: ' +
      SUPPORTED_LANGUAGES.map(function (l) {
        return "'" + l + "'";
      }).join(", ") +
      " (aliases: 'fa-AF', 'prs', 'fa', 'dari' for Dari; 'ps', 'ps-AF', 'pus', 'pashto' for Pashto)."
  );
}
