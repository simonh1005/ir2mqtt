module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ["<rootDir>/dist/"],
  //setupFiles: ["./.jest/setEnv.js"] //https://stackoverflow.com/questions/48033841/test-process-env-with-jest
};