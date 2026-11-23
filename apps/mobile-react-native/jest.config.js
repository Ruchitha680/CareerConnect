/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testMatch: ["<rootDir>/test/**/*.test.ts", "<rootDir>/test/**/*.test.tsx"],
  moduleNameMapper: {
    "^@careerconnect/shared-types$": "<rootDir>/../../packages/shared-types/src/index.ts",
  },
  clearMocks: true,
};
