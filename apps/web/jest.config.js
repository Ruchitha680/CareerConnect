export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/test/**/*.test.ts", "<rootDir>/test/**/*.test.tsx"],
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "<rootDir>/tsconfig.jest.json" }],
  },
  moduleNameMapper: {
    "^@careerconnect/shared-types$": "<rootDir>/../../packages/shared-types/src/index.ts",
    "\\.css$": "<rootDir>/test/style-mock.ts",
  },
  clearMocks: true,
};
