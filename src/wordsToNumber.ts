import { toAsciiDigits } from "./amount.js";
import { dictionaries } from "./dictionaries.js";
import { resolveLanguage } from "./language.js";
import type { Language, LanguageInput, ParsedAmount } from "./types.js";

type TokenKind = "unit" | "multiplier" | "scale" | "zero";

interface TokenInfo {
  kind: TokenKind;
  value: number;
}

const VOCAB: Record<string, TokenInfo> = {};
const DARI_WORDS: Record<string, true> = {};
const PASHTO_WORDS: Record<string, true> = {};

function add(word: string, kind: TokenKind, value: number): void {
  VOCAB[word] = { kind: kind, value: value };
}

// Words produced by the dictionaries.
(["da", "pa"] as Language[]).forEach(function (lang) {
  const d = dictionaries[lang];
  const own = lang === "da" ? DARI_WORDS : PASHTO_WORDS;
  const mark = function (w: string): void {
    w.split(/[\s\u200c]+/).forEach(function (part) {
      own[part] = true;
    });
  };
  d.ones.forEach(function (w, i) {
    if (w) {
      add(w, "unit", i);
      mark(w);
    }
  });
  d.teens.forEach(function (w, i) {
    add(w, "unit", 10 + i);
    mark(w);
  });
  d.tens.forEach(function (w, i) {
    if (w) {
      add(w, "unit", i * 10);
      mark(w);
    }
  });
  d.scales.forEach(function (w, i) {
    if (w) {
      add(w, "scale", i);
      mark(w);
    }
  });
  mark(d.conjunction.trim());
  mark(d.currency);
});
// Dari hundreds are single words; Pashto hundreds are "<digit> سوه" (split
// on the ZWNJ) and 100 is "سل".
dictionaries.da.hundreds.forEach(function (w, i) {
  if (i > 1) {
    add(w, "unit", i * 100);
    DARI_WORDS[w] = true;
  }
});
add("صد", "multiplier", 100);
add("سوه", "multiplier", 100);
add("سل", "unit", 100);
PASHTO_WORDS["سوه"] = true;
PASHTO_WORDS["سل"] = true;
add("صفر", "zero", 0);

// Common variants and alternative spellings.
const VARIANTS: Array<[string, TokenKind, number]> = [
  ["یکصد", "unit", 100],
  ["یوسل", "unit", 100],
  ["دوصد", "unit", 200],
  ["دری", "unit", 3],
  ["دري", "unit", 3],
  ["اوه", "unit", 7],
  ["دیارس", "unit", 13],
  ["دوولس", "unit", 12],
  ["هیجده", "unit", 18],
  ["هژده", "unit", 18],
  ["څلویښت", "unit", 40],
  ["شپیته", "unit", 60],
  ["نوی", "unit", 90],
  ["زر", "scale", 1],
  ["ملیون", "scale", 2],
  ["ملیارد", "scale", 3],
  ["بلیون", "scale", 3],
  ["تریلیون", "scale", 4],
  ["ټریلیون", "scale", 4],
];
VARIANTS.forEach(function (v) {
  add(v[0], v[1], v[2]);
});

const CONJUNCTIONS: Record<string, true> = { و: true, او: true };
const FILLERS: Record<string, true> = {
  فقط: true,
  تمام: true,
  یوازې: true,
  بس: true,
  صرف: true,
};
const NEGATIVE: Record<string, true> = { منفی: true, منفي: true };
const CURRENCY: Record<string, true> = {
  افغانی: true,
  افغانۍ: true,
  افغانئ: true,
};
const PULS: Record<string, true> = { پول: true };
const HUNDREDTHS: Record<string, true> = { صدم: true, سلمه: true };

/** Normalises letters, digits, joiners and punctuation, then splits on spaces. */
function tokenize(text: string): string[] {
  return toAsciiDigits(text)
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u0640/g, "") // tatweel
    .replace(/[\u064B-\u0652]/g, "") // harakat
    .replace(/(?:\u200c|\u200d|\u00a0|\s)+/g, " ")
    .replace(/[،,.:;؛!?؟()«»"'\-–—]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function fail(text: string, reason: string): never {
  throw new Error('Cannot parse "' + text + '": ' + reason + ".");
}

/** Parses tokens of one number (no currency words) into a BigInt. */
function parseIntegerTokens(tokens: string[], text: string): bigint {
  let total = BigInt(0);
  let current = 0;
  let lastScale = Infinity;
  let sawNumber = false;
  let sawZero = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (CONJUNCTIONS[token]) {
      continue;
    }
    if (/^\d+$/.test(token)) {
      const v = parseInt(token, 10);
      if (current !== 0 || v > 999) {
        fail(text, 'unexpected number "' + token + '"');
      }
      current = v;
      sawNumber = true;
      continue;
    }
    const info = Object.prototype.hasOwnProperty.call(VOCAB, token)
      ? VOCAB[token]
      : undefined;
    if (!info) {
      fail(text, 'unrecognized word "' + token + '"');
    }
    if (info.kind === "zero") {
      sawZero = true;
      continue;
    }
    sawNumber = true;
    if (info.kind === "unit") {
      const v = info.value;
      const room = v < 10 ? 10 : v < 100 ? 100 : 1000;
      if (current % room !== 0) {
        fail(text, 'misplaced word "' + token + '"');
      }
      current += v;
    } else if (info.kind === "multiplier") {
      if (current === 0) {
        current = 100;
      } else if (current < 10) {
        current *= 100;
      } else {
        fail(text, 'misplaced word "' + token + '"');
      }
    } else {
      // scale
      if (info.value >= lastScale) {
        fail(text, 'scale word "' + token + '" out of order');
      }
      lastScale = info.value;
      const chunk = current === 0 ? 1 : current;
      total += BigInt(chunk) * BigInt(10) ** BigInt(3 * info.value);
      current = 0;
    }
  }

  if (sawZero && sawNumber) {
    fail(text, '"صفر" cannot be combined with other number words');
  }
  return total + BigInt(current);
}

function detectLanguage(tokens: string[], raw: string): Language {
  if (/[ټځڅډړږښګڼۍې]/.test(raw)) {
    return "pa";
  }
  let da = 0;
  let pa = 0;
  tokens.forEach(function (t) {
    const inDa = DARI_WORDS[t] === true;
    const inPa = PASHTO_WORDS[t] === true;
    if (inDa && !inPa) {
      da++;
    } else if (inPa && !inDa) {
      pa++;
    }
  });
  return pa > da ? "pa" : "da";
}

function indexWhere(tokens: string[], set: Record<string, true>): number {
  for (let i = 0; i < tokens.length; i++) {
    if (set[tokens[i]]) {
      return i;
    }
  }
  return -1;
}

/** Splits "<integer> و <fraction>" where the fraction is the last 1–99 group. */
function splitFraction(tokens: string[]): { int: string[]; frac: string[] } {
  const n = tokens.length;
  const val = function (t: string): number {
    const info = VOCAB[t];
    return info && info.kind === "unit" ? info.value : -1;
  };
  let size = 1;
  if (
    n >= 3 &&
    CONJUNCTIONS[tokens[n - 2]] &&
    val(tokens[n - 1]) >= 1 &&
    val(tokens[n - 1]) <= 9 &&
    val(tokens[n - 3]) >= 20 &&
    val(tokens[n - 3]) <= 90 &&
    val(tokens[n - 3]) % 10 === 0
  ) {
    size = 3;
  }
  const int = tokens.slice(0, n - size);
  if (int.length && CONJUNCTIONS[int[int.length - 1]]) {
    int.pop();
  }
  return { int: int, frac: tokens.slice(n - size) };
}

/**
 * Parses Dari or Pashto amount words back into a number. Reads the output of
 * `numberToWords` (with any of its options except custom `prefix`/`suffix`)
 * and `toWords`, plus common variants:
 *
 * - with or without «یک»/«یو» before «هزار», «فقط» / «تمام» around the words;
 * - with or without the currency («افغانی»/«افغانۍ») and puls («پول») words,
 *   and puls written as digits («۵۰ پول»);
 * - hundreds joined, split by a space or a ZWNJ («دوصد»، «دو صد»، «دوه‌سوه»، «دوه سوه»);
 * - «منفی» / «منفي» for negative amounts;
 * - Arabic «ي»/«ك» instead of «ی»/«ک».
 *
 * @param text - The words to parse.
 * @param lang - Optional language code or alias. When omitted, the language
 *   is detected. Words of both languages are understood either way; `lang`
 *   only sets `result.language`.
 * @returns See {@link ParsedAmount}.
 * @throws {Error} If the text contains unknown words or is not a well-formed amount.
 *
 * @example
 * wordsToNumber('پانزده هزار و پانصد افغانی و پنجاه پول');
 * // { amount: '15500.50', afghani: '15500', puls: 50, negative: false, value: 15500.5, language: 'da' }
 */
export function wordsToNumber(
  text: string,
  lang?: LanguageInput
): ParsedAmount {
  if (typeof text !== "string") {
    throw new TypeError("Text must be a string.");
  }
  const tokens = tokenize(text).filter(function (t) {
    return !FILLERS[t];
  });
  const language =
    lang === undefined ? detectLanguage(tokens, text) : resolveLanguage(lang);

  let negative = false;
  if (tokens.length && NEGATIVE[tokens[0]]) {
    negative = true;
    tokens.shift();
  }
  if (!tokens.length) {
    fail(text, "no number words found");
  }

  const ci = indexWhere(tokens, CURRENCY);
  const pi = indexWhere(tokens, PULS);
  const hi = indexWhere(tokens, HUNDREDTHS);
  let intTokens: string[];
  let pulsTokens: string[] = [];

  if (ci !== -1) {
    intTokens = tokens.slice(0, ci);
    const rest = tokens.slice(ci + 1);
    if (pi !== -1) {
      if (pi !== tokens.length - 1 || pi < ci) {
        fail(text, '"پول" must come last');
      }
      pulsTokens = tokens.slice(ci + 1, pi);
    } else if (
      rest.some(function (t) {
        return !CONJUNCTIONS[t];
      })
    ) {
      fail(text, "unexpected words after the currency name");
    }
    if (!intTokens.length) {
      fail(text, "missing amount before the currency name");
    }
  } else if (pi !== -1 || hi !== -1) {
    const end = pi !== -1 ? pi : hi;
    if (end !== tokens.length - 1) {
      fail(text, '"' + tokens[end] + '" must come last');
    }
    if (pi !== -1) {
      intTokens = [];
      pulsTokens = tokens.slice(0, end);
    } else {
      const split = splitFraction(tokens.slice(0, end));
      intTokens = split.int;
      pulsTokens = split.frac;
    }
  } else {
    intTokens = tokens;
  }

  const afghani = parseIntegerTokens(intTokens, text).toString();
  const pulsBig = pulsTokens.length
    ? parseIntegerTokens(pulsTokens, text)
    : BigInt(0);
  if (pulsBig > BigInt(99)) {
    fail(text, "puls must be between 0 and 99");
  }
  const puls = Number(pulsBig);
  const isZero = afghani === "0" && puls === 0;
  negative = negative && !isZero;
  const amount =
    (negative ? "-" : "") +
    afghani +
    (puls > 0 ? "." + (puls < 10 ? "0" : "") + puls : "");

  return {
    amount: amount,
    afghani: afghani,
    puls: puls,
    negative: negative,
    value: Number(amount),
    language: language,
  };
}
