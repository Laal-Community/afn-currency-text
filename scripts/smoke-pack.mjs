#!/usr/bin/env node
// Packs the library, installs the tarball into a throw-away project and checks
// that it works the way consumers use it:
//   - the tarball holds both builds and no sources/tests
//   - require() (CJS) and import (ESM) of the package
//   - TypeScript types resolve for both module systems (node16 resolution)
//
// Run after `npm run build`:  npm run smoke
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const work = mkdtempSync(join(tmpdir(), "afn-currency-text-smoke-"));
let failures = 0;

function step(name, fn) {
  try {
    fn();
    console.log("  ✓ " + name);
  } catch (e) {
    failures++;
    console.error(
      "  ✗ " +
        name +
        "\n" +
        String((e && (e.stderr || e.stdout || e.message)) || e)
    );
  }
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    cwd: work,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    shell: process.platform === "win32",
    ...opts,
  });
}

console.log(`Smoke-testing ${pkg.name}@${pkg.version} in ${work}`);

// 1. Pack & install
const packOut = execFileSync(
  npm,
  ["pack", "--json", "--ignore-scripts", "--pack-destination", work],
  { cwd: root, encoding: "utf8", shell: process.platform === "win32" }
);
const packInfo = JSON.parse(packOut)[0];
const tarball = join(work, packInfo.filename);
const files = packInfo.files.map((f) => f.path);

step("tarball contains both builds and no sources/tests", () => {
  for (const f of [
    "dist/esm/index.js",
    "dist/esm/index.d.ts",
    "dist/esm/package.json",
    "dist/cjs/index.js",
    "dist/cjs/index.d.ts",
    "dist/cjs/package.json",
    "README.md",
    "README.fa.md",
    "README.ps.md",
    "CHANGELOG.md",
    "LICENSE",
  ]) {
    if (!files.includes(f)) throw new Error("missing " + f);
  }
  const bad = files.filter(
    (f) =>
      f.startsWith("src/") ||
      f.startsWith("__test__/") ||
      f.startsWith("scripts/") ||
      f.startsWith("coverage/")
  );
  if (bad.length) throw new Error("unexpected files: " + bad.join(", "));
});

writeFileSync(
  join(work, "package.json"),
  JSON.stringify({ name: "smoke", private: true, version: "0.0.0" })
);
run(npm, ["install", tarball, "--no-audit", "--no-fund", "--loglevel=error"]);

// 2. CommonJS
writeFileSync(
  join(work, "test.cjs"),
  `
const assert = require("node:assert");
const lib = require("afn-currency-text");
assert.strictEqual(typeof lib.numberToWords, "function");
assert.strictEqual(lib.default, lib.numberToWords);
assert.strictEqual(lib.numberToWords(15500, "da"), "پانزده هزار و پانصد افغانی");
assert.strictEqual(lib.default(BigInt("1000000000000"), "pa"), "یو ټریلیون افغانۍ");
assert.strictEqual(lib.numberToWords("1,234.5", "fa-AF", { only: true }), "فقط یک هزار و دویست و سی و چهار افغانی و پنجاه پول");
assert.strictEqual(lib.wordsToNumber("پنځلس هزار افغانۍ").amount, "15000");
assert.strictEqual(lib.formatAFN(15500), "۱۵٬۵۰۰ ؋");
assert.strictEqual(lib.toOrdinal(3, "ps"), "درېیم");
assert.strictEqual(lib.toWords(21, "da"), "بیست و یک");
assert.strictEqual(require("afn-currency-text/package.json").version, ${JSON.stringify(pkg.version)});
console.log("cjs ok");
`
);
step("require('afn-currency-text') (CJS)", () => {
  const out = run(process.execPath, ["test.cjs"]).trim();
  if (out !== "cjs ok") throw new Error("unexpected output: " + out);
});

// 3. ES modules
writeFileSync(
  join(work, "test.mjs"),
  `
import assert from "node:assert";
import numberToWords, { wordsToNumber, formatAFN, toOrdinal, toWords } from "afn-currency-text";
assert.strictEqual(numberToWords(15500.5, "pa"), "پنځلس هزار او پنځه\\u200cسوه افغانۍ او پنځوس پول");
assert.strictEqual(wordsToNumber("فقط پانزده هزار افغانی تمام").value, 15000);
assert.strictEqual(formatAFN(15500.5, { digits: "latin", symbol: "AFN" }), "15,500.50 AFN");
assert.strictEqual(toOrdinal(1, "da"), "اول");
assert.strictEqual(toWords(-5, "pashto"), "منفي پنځه");
console.log("esm ok");
`
);
step("import 'afn-currency-text' (ESM)", () => {
  const out = run(process.execPath, ["test.mjs"]).trim();
  if (out !== "esm ok") throw new Error("unexpected output: " + out);
});

// 4. TypeScript types for both module systems
const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
if (existsSync(tsc)) {
  writeFileSync(
    join(work, "types.cts"),
    `
import lib = require("afn-currency-text");
const a: string = lib.numberToWords(1, "ps-AF", { complete: true, puls: "digits" });
const p: lib.ParsedAmount = lib.wordsToNumber("یک افغانی");
const l: lib.Language = p.language;
export { a, l };
`
  );
  writeFileSync(
    join(work, "types.mts"),
    `
import numberToWords, { formatAFN, type NumberToWordsOptions, type LanguageInput } from "afn-currency-text";
const o: NumberToWordsOptions = { only: true, rounding: "truncate" };
const lang: LanguageInput = "prs";
const s: string = numberToWords(1, lang, o) + formatAFN(1n, { symbol: "AFN", decimals: 2 });
export { s };
`
  );
  writeFileSync(
    join(work, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        module: "node16",
        moduleResolution: "node16",
        target: "es2020",
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        types: [],
      },
      files: ["types.cts", "types.mts"],
    })
  );
  step("TypeScript resolves types for require and import (node16)", () =>
    run(process.execPath, [tsc, "-p", "tsconfig.json"])
  );
} else {
  console.log("  - skipped TypeScript check (typescript not installed)");
}

rmSync(work, { recursive: true, force: true });
if (failures) {
  console.error(`\n${failures} smoke check(s) failed`);
  process.exit(1);
}
console.log("\nAll smoke checks passed");
