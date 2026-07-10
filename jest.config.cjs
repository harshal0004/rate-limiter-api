const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset({
  tsconfig: {
    module: "commonjs",
    moduleResolution: "node",
  },
}).transform;

/** @type {import("jest").Config} **/
module.exports = {
  testEnvironment: "node",
  transform: {
    ...tsJestTransformCfg,
  },
  // Source files use NodeNext-style ".js" import specifiers; strip them so
  // Jest's CommonJS resolver can find the .ts sources instead.
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  roots: ["<rootDir>/src", "<rootDir>/tests"],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/server.ts"
  ],

  clearMocks: true,
};