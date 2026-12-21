import type { Dictionary, ExtraWords, Language } from "./types.js";

/**
 * Dictionaries tailored for Afghan legal and financial documents.
 * Contains the word mappings for Dari ('da') and Pashto ('pa').
 *
 * Notes on Pashto spelling:
 * - Hundreds 200-900 consistently use the form "<digit word> + ZWNJ (U+200C) + سوه"
 *   (e.g. "دوه‌سوه", "پنځه‌سوه"). 100 is "سل".
 * - Scales use the formal 'هزار' (Hazar) instead of spoken 'زر' (Zar).
 * - Trillion uses 'ټریلیون' (with Pashto ټ), the spelling used in standard Pashto writing.
 *
 * The largest supported scale is trillion, so the maximum amount is
 * 999,999,999,999,999.99 (15 integer digits).
 */
export const dictionaries: { [key in Language]: Dictionary } = {
  da: {
    ones: ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"],
    teens: [
      "ده",
      "یازده",
      "دوازده",
      "سیزده",
      "چهارده",
      "پانزده",
      "شانزده",
      "هفده",
      "هجده",
      "نوزده",
    ],
    tens: [
      "",
      "",
      "بیست",
      "سی",
      "چهل",
      "پنجاه",
      "شصت",
      "هفتاد",
      "هشتاد",
      "نود",
    ],
    hundreds: [
      "",
      "صد",
      "دویست",
      "سیصد",
      "چهارصد",
      "پانصد",
      "ششصد",
      "هفتصد",
      "هشتصد",
      "نهصد",
    ],
    scales: ["", "هزار", "میلیون", "میلیارد", "تریلیون"],
    conjunction: " و ",
    currency: "افغانی",
    decimal: "پول",
    zero: "صفر",
  },
  pa: {
    ones: ["", "یو", "دوه", "درې", "څلور", "پنځه", "شپږ", "اووه", "اته", "نه"],
    teens: [
      "لس",
      "یوولس",
      "دولس",
      "دیارلس",
      "څوارلس",
      "پنځلس",
      "شپاړس",
      "اوولس",
      "اتلس",
      "نولس",
    ],
    tens: [
      "",
      "",
      "شل",
      "دیرش",
      "څلوېښت",
      "پنځوس",
      "شپېته",
      "اوویا",
      "اتیا",
      "نوي",
    ],
    hundreds: [
      "",
      "سل",
      "دوه‌سوه",
      "درې‌سوه",
      "څلور‌سوه",
      "پنځه‌سوه",
      "شپږ‌سوه",
      "اووه‌سوه",
      "اته‌سوه",
      "نه‌سوه",
    ],
    scales: ["", "هزار", "میلیون", "میلیارد", "ټریلیون"], // 'هزار' is used in formal/legal Pashto instead of 'زر'
    conjunction: " او ",
    currency: "افغانۍ",
    decimal: "پول",
    zero: "صفر",
  },
};

/**
 * Extra words for options (`only`, `complete`, `allowNegative`), plain-number
 * fractions and ordinals. Pashto wording follows the forms used in Afghan
 * official documents; native-speaker review is welcome.
 */
export const extraWords: { [key in Language]: ExtraWords } = {
  da: {
    negative: "منفی",
    only: "فقط",
    complete: "تمام",
    hundredths: "صدم",
  },
  pa: {
    negative: "منفي",
    only: "فقط",
    complete: "تمام",
    hundredths: "سلمه",
  },
};
