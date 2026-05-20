import { createDefaultPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
export default {
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.[tj]sx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: {
          module: "esnext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
        },
      },
    ],
    "^.+\\.css$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: {
          module: "esnext",
          moduleResolution: "bundler",
        },
      },
    ],
  },
  moduleNameMapper: {
    "^wasp/client/auth$": "<rootDir>/src/__mocks__/waspClientAuth.ts",
    "^wasp/client/operations$": "<rootDir>/src/__mocks__/waspClientOperations.ts",
    "^wasp/server$": "<rootDir>/src/__mocks__/waspServer.ts",
    "^wasp/server/operations$": "<rootDir>/src/__mocks__/wasp/server/operations.ts",
    "^wasp/entities$": "<rootDir>/src/__mocks__/wasp/entities.ts",
    "^wasp/env$": "<rootDir>/src/__mocks__/waspEnv.ts",
    "^@heroui/react$": "<rootDir>/src/__mocks__/herouiReact.ts",
    "^react-router-dom$": "<rootDir>/src/__mocks__/reactRouterDom.ts",
    "^.+\\.css$": "<rootDir>/src/__mocks__/MainCssMock.ts",
    "^\\.\\/scrape\\.js$": "<rootDir>/src/__mocks__/scrape.ts",
  },
  extensionsToTreatAsEsm: [".ts", ".tsx", ".css"],
  prettierPath: null,
  transformIgnorePatterns: [
    "node_modules/(?!(wasp)/)",
  ],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node", "css"],
};