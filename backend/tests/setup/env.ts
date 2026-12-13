// Defaults so `npm test` works on a fresh clone without a .env file.
process.env.JWT_SECRET ??= 'test-only-secret';
process.env.JWT_EXPIRES_IN ??= '1d';
