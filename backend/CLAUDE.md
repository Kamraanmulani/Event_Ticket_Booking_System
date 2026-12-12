# Backend

Read the root `CLAUDE.md` first: the commit rules and business rules there apply here too. Work only inside `backend/`.

## Stack

Node.js + TypeScript + Express, MongoDB via Mongoose, Jest + ts-jest + Supertest, bcrypt, jsonwebtoken, zod for validation, eslint + prettier.

## Architecture

`routes -> controllers -> services -> repositories`

- Routes only map URLs to controllers and attach middleware.
- Controllers translate HTTP to service calls and back. No business logic.
- Services hold the business rules. They must not import Express. Repositories are passed in through the constructor so services can be tested without the database.
- Repositories are the only layer that touches Mongoose models.
- One central error-handling middleware. Services throw custom error classes (validation, unauthorised, forbidden, not found, conflict) and the middleware maps them to `{ code, message }` responses.

## Database and tests

- A real MongoDB is needed: `docker compose up -d` from the repo root. `.env` holds `MONGODB_URI`.
- Tests use a separate database (`event_booking_test`) and clear the collections between tests. Make sure the unique indexes are built before the tests run.
- No multi-document transactions (they need a replica set). Seats are protected with one atomic `findOneAndUpdate` using `seatsAvailable: { $gte: tickets }` and `$inc`. The booking is created only if that matched, and the seats are given back if the booking insert fails.
- Write a concurrency test with `Promise.all` for booking the last seats.

## Commands

Fill these in once `package.json` exists:

- `npm run dev` – start with reload
- `npm test` – all tests
- `npm run test:coverage` – tests with the coverage report
- `npm run seed` – create the admin, a demo user and sample events
- `npm run build` / `npm start`

## Done means

All tests green, coverage report saved to `backend/docs/test-report.txt`, endpoints documented in `backend/README.md` with request and response examples.
