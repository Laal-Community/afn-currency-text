import numberToWordsDefault, { numberToWords } from '../src/index';
import { dictionaries } from '../src/dictionaries';
import { Language } from '../src/types';

const ZWNJ = '\u200c';

describe('numberToWords', function () {
    describe('Dari (da) language', function () {
        it('should convert zero correctly', function () {
            expect(numberToWords(0, 'da')).toBe('صفر افغانی');
        });

        it('should convert single digits', function () {
            expect(numberToWords(1, 'da')).toBe('یک افغانی');
            expect(numberToWords(5, 'da')).toBe('پنج افغانی');
        });

        it('should convert teens (10-19)', function () {
            expect(numberToWords(15, 'da')).toBe('پانزده افغانی');
            expect(numberToWords(19, 'da')).toBe('نوزده افغانی');
        });

        it('should convert hundreds', function () {
            expect(numberToWords(100, 'da')).toBe('صد افغانی');
            expect(numberToWords(500, 'da')).toBe('پانصد افغانی');
        });

        it('should convert thousands with correct Dari conjunctions', function () {
            expect(numberToWords(15500, 'da')).toBe('پانزده هزار و پانصد افغانی');
            expect(numberToWords(1000, 'da')).toBe('یک هزار افغانی');
        });

        it('should handle decimals (puls) correctly', function () {
            expect(numberToWords(1250.75, 'da')).toBe('یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول');
        });

        it('should handle trailing zeros in decimals', function () {
            expect(numberToWords(100.50, 'da')).toBe('صد افغانی و پنجاه پول');
            expect(numberToWords(0.05, 'da')).toBe('صفر افغانی و پنج پول');
        });

        it('should handle millions and billions', function () {
            expect(numberToWords(2000000, 'da')).toBe('دو میلیون افغانی');
            expect(numberToWords(1000000000, 'da')).toBe('یک میلیارد افغانی');
            expect(numberToWords(1001001001, 'da')).toBe('یک میلیارد و یک میلیون و یک هزار و یک افغانی');
        });

        it('should handle trillions', function () {
            expect(numberToWords(1000000000000, 'da')).toBe('یک تریلیون افغانی');
            expect(numberToWords(1234567890123, 'da')).toBe(
                'یک تریلیون و دویست و سی و چهار میلیارد و پانصد و شصت و هفت میلیون و هشتصد و نود هزار و صد و بیست و سه افغانی'
            );
            expect(numberToWords(999999999999999, 'da')).toBe(
                'نهصد و نود و نه تریلیون و نهصد و نود و نه میلیارد و نهصد و نود و نه میلیون و نهصد و نود و نه هزار و نهصد و نود و نه افغانی'
            );
        });
    });

    describe('Pashto (pa) language', function () {
        it('should convert zero correctly', function () {
            expect(numberToWords(0, 'pa')).toBe('صفر افغانۍ');
        });

        it('should convert thousands with Pashto conjunction (او)', function () {
            expect(numberToWords(15500, 'pa')).toBe('پنځلس هزار او پنځه' + ZWNJ + 'سوه افغانۍ');
        });

        it('should handle millions', function () {
            expect(numberToWords(2000000, 'pa')).toBe('دوه میلیون افغانۍ');
        });

        it('should handle decimals (puls) correctly', function () {
            expect(numberToWords(10.50, 'pa')).toBe('لس افغانۍ او پنځوس پول');
        });

        it('should spell 13 as دیارلس', function () {
            expect(numberToWords(13, 'pa')).toBe('دیارلس افغانۍ');
        });

        it('should spell 500 as پنځه‌سوه', function () {
            expect(numberToWords(500, 'pa')).toBe('پنځه' + ZWNJ + 'سوه افغانۍ');
        });

        it('should use "<digit> + ZWNJ + سوه" for every hundred from 200 to 900', function () {
            const digits = ['دوه', 'درې', 'څلور', 'پنځه', 'شپږ', 'اووه', 'اته', 'نه'];
            for (let h = 2; h <= 9; h++) {
                expect(numberToWords(h * 100, 'pa')).toBe(digits[h - 2] + ZWNJ + 'سوه افغانۍ');
            }
            expect(numberToWords(100, 'pa')).toBe('سل افغانۍ');
        });

        it('should handle trillions with ټریلیون', function () {
            expect(numberToWords(1000000000000, 'pa')).toBe('یو ټریلیون افغانۍ');
            expect(numberToWords(1234567890123, 'pa')).toBe(
                'یو ټریلیون او دوه' + ZWNJ + 'سوه او دیرش او څلور میلیارد او پنځه' + ZWNJ +
                'سوه او شپېته او اووه میلیون او اته' + ZWNJ + 'سوه او نوي هزار او سل او شل او درې افغانۍ'
            );
        });
    });

    describe('0-999 table sanity', function () {
        const langs: Language[] = ['da', 'pa'];
        langs.forEach(function (lang) {
            it('produces clean, unique words for 0-999 in ' + lang, function () {
                const seen = new Set<string>();
                for (let n = 0; n <= 999; n++) {
                    const words = numberToWords(n, lang);
                    expect(words).not.toMatch(/undefined|null|NaN/);
                    expect(words).not.toMatch(/ {2}/);
                    expect(words).toBe(words.trim());
                    expect(words.endsWith(' ' + dictionaries[lang].currency)).toBe(true);
                    // integer part must be non-empty
                    expect(words.length).toBeGreaterThan(dictionaries[lang].currency.length + 1);
                    // no dangling or doubled conjunction
                    const conj = dictionaries[lang].conjunction.trim();
                    const tokens = words.split(' ');
                    expect(tokens[0]).not.toBe(conj);
                    for (let i = 1; i < tokens.length; i++) {
                        expect(tokens[i] === conj && tokens[i - 1] === conj).toBe(false);
                    }
                    seen.add(words);
                }
                expect(seen.size).toBe(1000);
            });
        });

        it('dictionaries have no empty words where a word is required', function () {
            (['da', 'pa'] as Language[]).forEach(function (lang) {
                const d = dictionaries[lang];
                d.ones.slice(1).forEach(function (w) { expect(w).toBeTruthy(); });
                d.teens.forEach(function (w) { expect(w).toBeTruthy(); });
                d.tens.slice(2).forEach(function (w) { expect(w).toBeTruthy(); });
                d.hundreds.slice(1).forEach(function (w) { expect(w).toBeTruthy(); });
                d.scales.slice(1).forEach(function (w) { expect(w).toBeTruthy(); });
                expect(d.scales.length).toBe(5);
            });
        });
    });

    describe('Decimal rounding (round half-up to 2 places)', function () {
        it('rounds 0.995 up to one afghani', function () {
            expect(numberToWords(0.995, 'da')).toBe('یک افغانی');
        });

        it('rounds 1.005 up to one afghani and one pul', function () {
            expect(numberToWords(1.005, 'da')).toBe('یک افغانی و یک پول');
        });

        it('rounds down below half', function () {
            expect(numberToWords(2.004, 'da')).toBe('دو افغانی');
            expect(numberToWords(2.994, 'da')).toBe('دو افغانی و نود و نه پول');
        });

        it('handles classic float cases', function () {
            expect(numberToWords(0.1 + 0.2, 'da')).toBe('صفر افغانی و سی پول');
            expect(numberToWords(1.15, 'da')).toBe('یک افغانی و پانزده پول');
            expect(numberToWords(8.675, 'da')).toBe('هشت افغانی و شصت و هشت پول');
            expect(numberToWords(1.255, 'da')).toBe('یک افغانی و بیست و شش پول');
        });

        it('carries into the integer part', function () {
            expect(numberToWords(999.995, 'da')).toBe('یک هزار افغانی');
            expect(numberToWords('9.999', 'da')).toBe('ده افغانی');
        });

        it('handles very small numbers written in exponent form', function () {
            expect(numberToWords(1e-7, 'da')).toBe('صفر افغانی');
            expect(numberToWords(5e-3, 'da')).toBe('صفر افغانی و یک پول');
        });

        it('rounds string input the same way', function () {
            expect(numberToWords('0.995', 'pa')).toBe('یو افغانۍ');
            expect(numberToWords('1.005', 'pa')).toBe('یو افغانۍ او یو پول');
            expect(numberToWords('1.00499999', 'pa')).toBe('یو افغانۍ');
        });
    });

    describe('String input', function () {
        it('accepts plain digit strings', function () {
            expect(numberToWords('15500', 'da')).toBe('پانزده هزار و پانصد افغانی');
            expect(numberToWords('1250.75', 'da')).toBe('یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول');
            expect(numberToWords('0', 'da')).toBe('صفر افغانی');
            expect(numberToWords('007', 'da')).toBe('هفت افغانی');
        });

        it('trims surrounding whitespace', function () {
            expect(numberToWords('  100  ', 'da')).toBe('صد افغانی');
        });

        it('accepts thousands separators', function () {
            expect(numberToWords('15,500', 'da')).toBe('پانزده هزار و پانصد افغانی');
            expect(numberToWords('1,234,567.89', 'da')).toBe(
                'یک میلیون و دویست و سی و چهار هزار و پانصد و شصت و هفت افغانی و هشتاد و نه پول'
            );
            expect(numberToWords('15\u066C500', 'da')).toBe('پانزده هزار و پانصد افغانی');
        });

        it('accepts Persian digits and the Persian decimal separator', function () {
            expect(numberToWords('۱۵۵۰۰', 'da')).toBe('پانزده هزار و پانصد افغانی');
            expect(numberToWords('۱۲۵۰\u066B۷۵', 'da')).toBe('یک هزار و دویست و پنجاه افغانی و هفتاد و پنج پول');
            expect(numberToWords('۱۵\u066C۵۰۰', 'pa')).toBe('پنځلس هزار او پنځه' + ZWNJ + 'سوه افغانۍ');
        });

        it('accepts Arabic-Indic digits', function () {
            expect(numberToWords('١٥٥٠٠', 'da')).toBe('پانزده هزار و پانصد افغانی');
        });

        it('supports amounts up to the trillion scale maximum', function () {
            expect(numberToWords('999,999,999,999,999.99', 'da')).toBe(
                'نهصد و نود و نه تریلیون و نهصد و نود و نه میلیارد و نهصد و نود و نه میلیون و نهصد و نود و نه هزار و نهصد و نود و نه افغانی و نود و نه پول'
            );
            expect(numberToWords('1234567890123', 'da')).toBe(numberToWords(1234567890123, 'da'));
        });

        it('rejects malformed strings', function () {
            const bad = ['', '   ', 'abc', '-5', '+5', '1.2.3', '1,23', '12,34,567', '1e5', '.5', '5.', '1 000', 'Infinity', 'NaN', '0x10'];
            bad.forEach(function (s) {
                expect(function () { numberToWords(s, 'da'); }).toThrow(/Invalid amount string/);
            });
        });

        it('rejects strings beyond the supported maximum', function () {
            expect(function () { numberToWords('1000000000000000', 'da'); }).toThrow(RangeError);
            expect(function () { numberToWords('999999999999999.995', 'da'); }).toThrow(RangeError);
            expect(function () { numberToWords('12345678901234567890', 'pa'); }).toThrow(/supported maximum/);
        });
    });

    describe('BigInt input', function () {
        it('accepts bigint integers', function () {
            expect(numberToWords(BigInt(15500), 'da')).toBe('پانزده هزار و پانصد افغانی');
            expect(numberToWords(BigInt(0), 'pa')).toBe('صفر افغانۍ');
            expect(numberToWords(BigInt('1000000000000'), 'pa')).toBe('یو ټریلیون افغانۍ');
            expect(numberToWords(BigInt('999999999999999'), 'da')).toBe(numberToWords('999999999999999', 'da'));
        });

        it('rejects negative bigint', function () {
            expect(function () { numberToWords(BigInt(-1), 'da'); }).toThrow('Amount must be a valid positive number.');
        });

        it('rejects bigint beyond the supported maximum', function () {
            expect(function () { numberToWords(BigInt('1000000000000000'), 'da'); }).toThrow(RangeError);
        });
    });

    describe('Error handling', function () {
        it('should throw an error for negative numbers', function () {
            expect(function () {
                numberToWords(-100, 'da');
            }).toThrow('Amount must be a valid positive number.');
        });

        it('should throw an error for NaN', function () {
            expect(function () {
                numberToWords(NaN, 'pa');
            }).toThrow('Amount must be a valid positive number.');
        });

        it('throws RangeError for Infinity', function () {
            expect(function () { numberToWords(Infinity, 'da'); }).toThrow(RangeError);
            expect(function () { numberToWords(Infinity, 'da'); }).toThrow(/finite/);
        });

        it('throws RangeError for numbers above MAX_SAFE_INTEGER', function () {
            expect(function () { numberToWords(1e21, 'da'); }).toThrow(RangeError);
            expect(function () { numberToWords(Number.MAX_SAFE_INTEGER + 2, 'da'); }).toThrow(/MAX_SAFE_INTEGER/);
        });

        it('throws RangeError for safe numbers beyond the trillion scale', function () {
            expect(function () { numberToWords(1e15, 'da'); }).toThrow(RangeError);
            expect(function () { numberToWords(Number.MAX_SAFE_INTEGER, 'pa'); }).toThrow(/supported maximum/);
            expect(numberToWords(999999999999999.9, 'da')).toMatch(/ و نود پول$/);
        });

        it('throws for unsupported languages, listing supported ones', function () {
            expect(function () { numberToWords(1, 'en' as Language); }).toThrow(/Unsupported language "en".*'da', 'pa'/);
            expect(function () { numberToWords(1, 'toString' as Language); }).toThrow(/Unsupported language/);
            expect(function () { numberToWords(1, undefined as unknown as Language); }).toThrow(/Unsupported language/);
        });

        it('throws TypeError for unsupported amount types', function () {
            expect(function () { numberToWords(null as unknown as number, 'da'); }).toThrow(TypeError);
            expect(function () { numberToWords({} as unknown as number, 'da'); }).toThrow(TypeError);
            expect(function () { numberToWords(undefined as unknown as number, 'da'); }).toThrow(TypeError);
        });
    });

    describe('Exports', function () {
        it('default export is numberToWords', function () {
            expect(numberToWordsDefault).toBe(numberToWords);
            expect(numberToWordsDefault(15500, 'da')).toBe('پانزده هزار و پانصد افغانی');
        });
    });
});
