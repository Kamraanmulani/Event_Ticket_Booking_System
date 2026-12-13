/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  // Connects to the separate test database, builds indexes, clears data between tests.
  setupFiles: ['<rootDir>/tests/setup/env.ts'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/database.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts', '!src/seed/seed.ts'],
  coverageDirectory: 'coverage',
};
