module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__test__/**/*.test.ts"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
  },
  moduleNameMapper: {
    // Sources import "./x.js" (needed by the ESM build); map to ./x.ts in tests.
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  collectCoverageFrom: ["src/**/*.ts"],
  coverageReporters: ["text", "text-summary", "json-summary", "lcov"],
  coverageThreshold: {
    global: { lines: 95, statements: 95, functions: 95, branches: 90 },
  },
};
