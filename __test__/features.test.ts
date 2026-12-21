import numberToWordsDefault, {
  formatAFN,
  MAX_AMOUNT,
  numberToWords,
  resolveLanguage,
  SUPPORTED_LANGUAGES,
  toOrdinal,
  toWords,
  wordsToNumber,
} from "../src/index";
import type { Language, LanguageInput } from "../src/index";

const ZWNJ = "\u200c";

describe("backward compatibility", () => {
  it("default output and default export are unchanged", () => {
    expect(numberToWordsDefault).toBe(numberToWords);
    expect(numberToWords(15500, "da")).toBe("پانزده هزار و پانصد افغانی");
    expect(numberToWords(15500.5, "pa")).toBe(
      "پنځلس هزار او پنځه" + ZWNJ + "سوه افغانۍ او پنځوس پول"
    );
    expect(numberToWords(1000, "da", {})).toBe("یک هزار افغانی");
    expect(numberToWords(1000, "da", undefined)).toBe("یک هزار افغانی");
  });

  it("exports constants", () => {
    expect(MAX_AMOUNT).toBe("999,999,999,999,999.99");
    expect(SUPPORTED_LANGUAGES).toEqual(["da", "pa"]);
  });
});

describe("language aliases", () => {
  const dari: LanguageInput[] = ["da", "fa-AF", "prs", "fa", "dari"];
  const pashto: LanguageInput[] = ["pa", "ps", "ps-AF", "pus", "pashto"];

  it("resolves Dari aliases", () => {
    dari.forEach((l) => {
      expect(resolveLanguage(l)).toBe("da");
      expect(numberToWords(5, l)).toBe("پنج افغانی");
    });
  });

  it("resolves Pashto aliases", () => {
    pashto.forEach((l) => {
      expect(resolveLanguage(l)).toBe("pa");
      expect(numberToWords(5, l)).toBe("پنځه افغانۍ");
    });
  });

  it("is case-insensitive and accepts underscores", () => {
    expect(resolveLanguage("FA_af")).toBe("da");
    expect(resolveLanguage(" PS-af ")).toBe("pa");
    expect(resolveLanguage("Pashto")).toBe("pa");
  });

  it("rejects unknown languages", () => {
    expect(() => resolveLanguage("en")).toThrow(/Unsupported language "en"/);
    expect(() => resolveLanguage(5 as unknown as string)).toThrow(
      /Unsupported language "5"/
    );
  });
});

describe("numberToWords options", () => {
  it("only / complete presets", () => {
    expect(numberToWords(15500, "da", { only: true })).toBe(
      "فقط پانزده هزار و پانصد افغانی"
    );
    expect(numberToWords(15500, "da", { complete: true })).toBe(
      "پانزده هزار و پانصد افغانی تمام"
    );
    expect(numberToWords(10, "pa", { only: true, complete: true })).toBe(
      "فقط لس افغانۍ تمام"
    );
  });

  it("custom prefix / suffix override presets", () => {
    expect(
      numberToWords(10, "da", {
        prefix: "مبلغ",
        suffix: "صرف",
        only: true,
        complete: true,
      })
    ).toBe("مبلغ ده افغانی صرف");
    expect(numberToWords(10, "da", { prefix: "  ", only: true })).toBe(
      "ده افغانی"
    );
    expect(() =>
      numberToWords(10, "da", { prefix: 1 as unknown as string })
    ).toThrow(TypeError);
  });

  it("currency: false writes plain numbers with hundredths", () => {
    expect(numberToWords(15500, "da", { currency: false })).toBe(
      "پانزده هزار و پانصد"
    );
    expect(numberToWords(1.25, "da", { currency: false })).toBe(
      "یک و بیست و پنج صدم"
    );
    expect(numberToWords(1.25, "pa", { currency: false })).toBe(
      "یو او شل او پنځه سلمه"
    );
  });

  it("omitOneBeforeThousand", () => {
    expect(numberToWords(1500, "da", { omitOneBeforeThousand: true })).toBe(
      "هزار و پانصد افغانی"
    );
    expect(numberToWords(1000, "pa", { omitOneBeforeThousand: true })).toBe(
      "هزار افغانۍ"
    );
    // Only the thousands group, not millions or 1,001,000's million group
    expect(numberToWords(1001000, "da", { omitOneBeforeThousand: true })).toBe(
      "یک میلیون و هزار افغانی"
    );
    expect(numberToWords(21000, "da", { omitOneBeforeThousand: true })).toBe(
      "بیست و یک هزار افغانی"
    );
  });

  it("puls styles", () => {
    expect(numberToWords(10.5, "da", { puls: "digits" })).toBe(
      "ده افغانی و ۵۰ پول"
    );
    expect(numberToWords(10.05, "pa", { puls: "digits" })).toBe(
      "لس افغانۍ او ۵ پول"
    );
    expect(numberToWords(10.5, "da", { puls: "none" })).toBe("یازده افغانی");
    expect(numberToWords(10.49, "da", { puls: "none" })).toBe("ده افغانی");
    expect(
      numberToWords(10.5, "da", { puls: "none", rounding: "truncate" })
    ).toBe("ده افغانی");
    expect(numberToWords(10.5, "da", { puls: "words" })).toBe(
      "ده افغانی و پنجاه پول"
    );
    expect(() =>
      numberToWords(1, "da", { puls: "x" as unknown as "words" })
    ).toThrow(/Invalid puls style/);
  });

  it("rounding modes", () => {
    expect(numberToWords(2.999, "da", { rounding: "truncate" })).toBe(
      "دو افغانی و نود و نه پول"
    );
    expect(numberToWords(2.999, "da", { rounding: "half-up" })).toBe(
      "سه افغانی"
    );
    expect(() =>
      numberToWords(1, "da", { rounding: "up" as unknown as "truncate" })
    ).toThrow(/Invalid rounding mode/);
  });

  it("allowNegative", () => {
    expect(numberToWords(-100, "da", { allowNegative: true })).toBe(
      "منفی صد افغانی"
    );
    expect(numberToWords("-12.5", "pa", { allowNegative: true })).toBe(
      "منفي دولس افغانۍ او پنځوس پول"
    );
    expect(numberToWords("−3", "da", { allowNegative: true })).toBe(
      "منفی سه افغانی"
    );
    expect(numberToWords(BigInt(-7), "da", { allowNegative: true })).toBe(
      "منفی هفت افغانی"
    );
    expect(numberToWords(-0.001, "da", { allowNegative: true })).toBe(
      "صفر افغانی"
    );
    expect(numberToWords(-5, "da", { allowNegative: true, only: true })).toBe(
      "فقط منفی پنج افغانی"
    );
    expect(() => numberToWords(-1, "da")).toThrow(
      "Amount must be a valid positive number."
    );
    expect(() => numberToWords("-1", "da")).toThrow(/Invalid amount string/);
    expect(() =>
      numberToWords(-Infinity, "da", { allowNegative: true })
    ).toThrow(RangeError);
    expect(() => numberToWords(-1e16, "da", { allowNegative: true })).toThrow(
      RangeError
    );
  });

  it("rejects non-object options", () => {
    expect(() =>
      numberToWords(1, "da", "x" as unknown as Record<string, never>)
    ).toThrow(TypeError);
  });
});

describe("toWords", () => {
  it("writes plain numbers", () => {
    expect(toWords(0, "da")).toBe("صفر");
    expect(toWords(1500, "da")).toBe("یک هزار و پانصد");
    expect(toWords(1500, "pa")).toBe("یو هزار او پنځه" + ZWNJ + "سوه");
    expect(toWords(1500, "da", { omitOneBeforeThousand: true })).toBe(
      "هزار و پانصد"
    );
    expect(toWords(-10, "da")).toBe("منفی ده");
    expect(toWords(0.5, "da")).toBe("صفر و پنجاه صدم");
    expect(toWords(0.509, "da", { rounding: "truncate" })).toBe(
      "صفر و پنجاه صدم"
    );
    expect(() => toWords(-1, "da", { allowNegative: false })).toThrow();
  });
});

describe("formatAFN", () => {
  it("defaults to Persian digits and ؋ after", () => {
    expect(formatAFN(15500)).toBe("۱۵٬۵۰۰ ؋");
    expect(formatAFN(15500.5)).toBe("۱۵٬۵۰۰٫۵۰ ؋");
    expect(formatAFN(0)).toBe("۰ ؋");
  });

  it("latin digits, symbols and position", () => {
    expect(formatAFN(15500, { digits: "latin", symbol: "AFN" })).toBe(
      "15,500 AFN"
    );
    expect(formatAFN(15500, { symbol: "افغانی" })).toBe("۱۵٬۵۰۰ افغانی");
    expect(formatAFN(15500, { symbol: "افغانۍ" })).toBe("۱۵٬۵۰۰ افغانۍ");
    expect(formatAFN(99, { digits: "latin", position: "before" })).toBe("؋ 99");
    expect(formatAFN(99, { digits: "latin", symbol: "" })).toBe("99");
  });

  it("decimals and grouping", () => {
    expect(formatAFN(1234567.891, { digits: "latin", decimals: 2 })).toBe(
      "1,234,567.89 ؋"
    );
    expect(formatAFN(5, { digits: "latin", decimals: 2 })).toBe("5.00 ؋");
    expect(formatAFN(5.05, { digits: "latin" })).toBe("5.05 ؋");
    expect(formatAFN(5.5, { digits: "latin", decimals: 0 })).toBe("6 ؋");
    expect(
      formatAFN(5.5, { digits: "latin", decimals: 0, rounding: "truncate" })
    ).toBe("5 ؋");
    expect(formatAFN(1234567, { digits: "latin", grouping: false })).toBe(
      "1234567 ؋"
    );
  });

  it("accepts strings, Persian digits, bigint and negatives", () => {
    expect(formatAFN("۱۲۵۰")).toBe("۱٬۲۵۰ ؋");
    expect(formatAFN("1,234.5", { digits: "latin" })).toBe("1,234.50 ؋");
    expect(formatAFN(BigInt("12345678901234567890"), { digits: "latin" })).toBe(
      "12,345,678,901,234,567,890 ؋"
    );
    expect(formatAFN(-1500, { digits: "latin", symbol: "AFN" })).toBe(
      "-1,500 AFN"
    );
    expect(formatAFN(-1500)).toBe("-۱٬۵۰۰ ؋");
  });

  it("validates options", () => {
    expect(() =>
      formatAFN(1, { digits: "arabic" as unknown as "latin" })
    ).toThrow(/digits/);
    expect(() => formatAFN(1, { decimals: 3 as unknown as 2 })).toThrow(
      /decimals/
    );
    expect(() =>
      formatAFN(1, { position: "left" as unknown as "before" })
    ).toThrow(/position/);
    expect(() => formatAFN(1, { symbol: 1 as unknown as string })).toThrow(
      TypeError
    );
    expect(() => formatAFN("abc")).toThrow(/Invalid amount string/);
  });
});

describe("toOrdinal", () => {
  it("Dari ordinals", () => {
    const expected: Array<[number, string]> = [
      [1, "اول"],
      [2, "دوم"],
      [3, "سوم"],
      [4, "چهارم"],
      [10, "دهم"],
      [11, "یازدهم"],
      [20, "بیستم"],
      [21, "بیست و یکم"],
      [23, "بیست و سوم"],
      [30, "سی" + ZWNJ + "ام"],
      [100, "صدم"],
      [200, "دویستم"],
      [1000, "یک هزارم"],
      [1000000, "یک میلیونم"],
    ];
    expected.forEach(([n, w]) => expect(toOrdinal(n, "da")).toBe(w));
    expect(toOrdinal(1, "da", { first: "یکم" })).toBe("یکم");
    expect(toOrdinal("۲", "dari")).toBe("دوم");
    expect(toOrdinal(BigInt(101), "da")).toBe("صد و یکم");
    expect(toOrdinal("5.00", "da")).toBe("پنجم");
  });

  it("Pashto ordinals", () => {
    const expected: Array<[number, string]> = [
      [1, "لومړی"],
      [2, "دوهم"],
      [3, "درېیم"],
      [4, "څلورم"],
      [5, "پنځم"],
      [6, "شپږم"],
      [7, "اووم"],
      [8, "اتم"],
      [9, "نهم"],
      [10, "لسم"],
      [11, "یوولسم"],
      [20, "شلم"],
      [21, "شل او یوم"],
      [60, "شپېتم"],
      [70, "اوویایم"],
      [90, "نویم"],
      [100, "سلم"],
      [500, "پنځه" + ZWNJ + "سوم"],
      [1000, "یو هزارم"],
    ];
    expected.forEach(([n, w]) => expect(toOrdinal(n, "pa")).toBe(w));
  });

  it("rejects invalid input", () => {
    expect(() => toOrdinal(0, "da")).toThrow(/positive/);
    expect(() => toOrdinal(1.5, "da")).toThrow(/whole number/);
    expect(() => toOrdinal(-1, "da")).toThrow();
    expect(() => toOrdinal("1000000000000000", "da")).toThrow(RangeError);
    expect(() => toOrdinal(1, "en" as Language)).toThrow(/Unsupported/);
  });
});

describe("wordsToNumber", () => {
  it("parses the package's own output", () => {
    expect(wordsToNumber("پانزده هزار و پانصد افغانی و پنجاه پول")).toEqual({
      amount: "15500.50",
      afghani: "15500",
      puls: 50,
      negative: false,
      value: 15500.5,
      language: "da",
    });
    expect(
      wordsToNumber("پنځلس هزار او پنځه" + ZWNJ + "سوه افغانۍ او پنځه پول")
    ).toEqual({
      amount: "15500.05",
      afghani: "15500",
      puls: 5,
      negative: false,
      value: 15500.05,
      language: "pa",
    });
  });

  it("accepts variants", () => {
    expect(wordsToNumber("هزار و پانصد افغانی").amount).toBe("1500");
    expect(wordsToNumber("فقط یک هزار افغانی تمام").amount).toBe("1000");
    expect(wordsToNumber("دو صد افغانی").amount).toBe("200");
    expect(wordsToNumber("دوصد افغانی").amount).toBe("200");
    expect(wordsToNumber("یکصد افغانی").amount).toBe("100");
    expect(wordsToNumber("دوه سوه افغانۍ").amount).toBe("200");
    expect(wordsToNumber("درې‌سوه").amount).toBe("300");
    expect(wordsToNumber("يک هزار افغاني").amount).toBe("1000");
    expect(wordsToNumber("ده افغانی و ۵۰ پول").amount).toBe("10.50");
    expect(wordsToNumber("ده افغانی و 5 پول").amount).toBe("10.05");
    expect(wordsToNumber("پنجاه پول").amount).toBe("0.50");
    expect(wordsToNumber("بیست و یک").amount).toBe("21");
    expect(wordsToNumber("زر").amount).toBe("1000");
    expect(wordsToNumber("یک ملیون").amount).toBe("1000000");
    expect(wordsToNumber("صفر").amount).toBe("0");
    expect(wordsToNumber("  پنج،  افغانی. ").amount).toBe("5");
  });

  it("parses plain-number hundredths", () => {
    expect(wordsToNumber("یک و بیست و پنج صدم").amount).toBe("1.25");
    expect(wordsToNumber("صفر و پنجاه صدم").amount).toBe("0.50");
    expect(wordsToNumber("یو او شل او پنځه سلمه").amount).toBe("1.25");
    expect(wordsToNumber("پنج صدم").amount).toBe("0.05");
  });

  it("negative amounts", () => {
    const r = wordsToNumber("منفی صد افغانی و پنج پول");
    expect(r.negative).toBe(true);
    expect(r.amount).toBe("-100.05");
    expect(r.value).toBe(-100.05);
    expect(wordsToNumber("منفي لس").amount).toBe("-10");
    expect(wordsToNumber("منفی صفر").negative).toBe(false);
  });

  it("language detection and explicit language", () => {
    expect(wordsToNumber("بیست و یک").language).toBe("da");
    expect(wordsToNumber("شل او یو").language).toBe("pa");
    expect(wordsToNumber("نه").language).toBe("da");
    expect(wordsToNumber("نه", "ps").language).toBe("pa");
    expect(() => wordsToNumber("نه", "en" as Language)).toThrow(/Unsupported/);
  });

  it("keeps precision for large amounts", () => {
    const r = wordsToNumber(numberToWords("999999999999999.99", "da"));
    expect(r.amount).toBe("999999999999999.99");
    expect(r.afghani).toBe("999999999999999");
  });

  it("rejects malformed text", () => {
    const bad = [
      "",
      "   ",
      "فقط",
      "سلام",
      "افغانی",
      "پنج افغانی شش",
      "پنج پول افغانی",
      "پنج پول شش",
      "صفر و پنج",
      "پنج شش",
      "بیست سی",
      "هزار میلیون",
      "صد صد",
      "بیست صد",
      "5 6",
      "1000",
      "صد پول",
      "پنج صدم شش",
    ];
    bad.forEach((t) => expect(() => wordsToNumber(t)).toThrow(Error));
    expect(() => wordsToNumber(5 as unknown as string)).toThrow(TypeError);
  });

  it("round-trips numberToWords in both languages (sampled 0–999,999)", () => {
    const langs: Language[] = ["da", "pa"];
    langs.forEach((lang) => {
      for (let n = 0; n <= 999999; n += n < 2000 ? 1 : 997) {
        const words = numberToWords(n, lang);
        const parsed = wordsToNumber(words);
        expect(parsed.afghani).toBe(String(n));
        expect(parsed.language).toBe(lang);
      }
    });
  });

  it("round-trips puls, options and large scales", () => {
    const amounts = [
      "0.01",
      "0.99",
      "1.10",
      "12.34",
      "1000.5",
      "1001.01",
      "999999.99",
      "1000000",
      "1234567890123.45",
      "100000000000001",
      "999999999999999.99",
    ];
    const optionSets = [
      {},
      { only: true, complete: true },
      { omitOneBeforeThousand: true },
      { puls: "digits" as const },
    ];
    (["da", "pa"] as Language[]).forEach((lang) => {
      amounts.forEach((a) => {
        optionSets.forEach((o) => {
          const parsed = wordsToNumber(numberToWords(a, lang, o), lang);
          const [i, f = ""] = a.split(".");
          const puls = parseInt((f + "00").slice(0, 2), 10);
          expect(parsed.afghani).toBe(i);
          expect(parsed.puls).toBe(puls);
        });
        const neg = wordsToNumber(
          numberToWords("-" + a, lang, { allowNegative: true })
        );
        expect(neg.negative).toBe(true);
      });
    });
  });
});
