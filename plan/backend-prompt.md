# Backend – single prompt for a new session

I'm doing a TDD kata for a job assessment: an Event Ticket Booking System. In this session I want you to build the **backend only**. The frontend is being built separately by another session inside the same repo, so stay inside `backend/` and don't touch `frontend/`.

The repo is reviewed by people who will read the git history, so how we work matters as much as the result. The rules are below, please follow them for the whole session.

## How we work

1. **TDD, strictly.** For every behaviour: write a failing test, run it and show me the failure, commit it (`test: ...`). Write the smallest code that passes, commit (`feat: ...` or `fix: ...`). Clean up, commit (`refactor: ...`). The test and the implementation never go in the same commit. If a new test passes straight away, tell me, because the test is probably wrong.
2. **Commit often**, one rule or behaviour at a time, with clear messages in the form `type: what changed`.
3. **Every commit message** ends with two empty lines and then this trailer:

```
Co-authored-by: Claude <noreply@anthropic.com>
```

4. **Clean code.** Layers: routes -> controllers -> services -> repositories. Services must not import Express. Constructor injection for the repositories so services are easy to test. Small functions, clear names, comments that explain *why*.
5. Stop and ask me if something in the requirements is unclear. Don't silently guess on business rules.
6. Do not start a new step until all tests are green.

## Stack

Node.js + TypeScript + Express, MongoDB with Mongoose (a real MongoDB, not in-memory; the root `docker-compose.yml` starts one), Jest + ts-jest + Supertest, bcrypt, jsonwebtoken, zod (or similar) for validation, eslint + prettier. Tests use their own database (e.g. `event_booking_test`) and clear the collections between tests. Make sure the unique indexes (event code, user email) are built before the tests run.

The repo skeleton already exists (CLAUDE.md files, .gitignore, docker-compose.yml, empty `backend/` and `frontend/`). Read the CLAUDE.md files first.

## Data model

- **User**: id, name, email (unique), passwordHash, role (`USER` | `ADMIN`, default `USER`), createdAt
- **Event**: id, code (unique), name, venue, category (`concert` | `conference` | `sports` | `theatre`), dateTime, price, seatsAvailable, createdAt, updatedAt
- **Booking**: id, userId, eventId, tickets, totalPrice, bookedAt, status (`confirmed` | `cancelled`), cancelledAt (nullable)

Admins can't be created through the API. They come from a seed script (credentials from env).

## Endpoints

Auth:
- `POST /api/auth/register` – name, email, password (min 8). Always creates a USER, even if `role` is sent. Duplicate email -> 409.
- `POST /api/auth/login` – returns `{ token, user }`. Wrong password and unknown email both give the same 401 message.

Events (all need a valid Bearer token):
- `POST /api/events` – admin only
- `GET /api/events` – upcoming events only, sorted by date ascending
- `GET /api/events/search` – query params `q` (name, partial, case-insensitive), `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`; AND-combined, upcoming only, bad params -> 400. Register this route before `/:id`.
- `PUT /api/events/:id` – admin only. Must not change `seatsAvailable`. Can keep its own code, can't take another event's code.
- `DELETE /api/events/:id` – admin only. If the event has confirmed bookings, refuse with 409.
- `POST /api/events/:id/add-seats` – admin only, `{ "seats": 50 }`, whole number >= 1

Bookings (need a valid Bearer token):
- `POST /api/events/:id/book` – `{ "tickets": 2 }`
- `GET /api/bookings/me` – only my bookings, newest first, with event details
- `POST /api/bookings/:id/cancel` – only the owner

Also `GET /api/health` (no auth).

## Business rules (each one needs tests)

- **Unique event code**: create and update with an existing code (of another event) is rejected with 409 and a clear message.
- **Ticket count**: whole number, at least 1, not more than seatsAvailable. Anything else is rejected with a clear error and seatsAvailable stays exactly the same.
- **No past events**: an event whose dateTime has passed can't be booked. Creating an event in the past is also rejected.
- **Booking record**: stores user, event, tickets, totalPrice (price at the time of booking x tickets), bookedAt and status `confirmed`. A later price change must not change old bookings.
- **Cancellation**: only the owner, only before the event starts, status becomes `cancelled`, tickets return to seatsAvailable, can't be cancelled twice.
- **No overselling**: two simultaneous bookings for the last seats, only one may succeed. Use one atomic conditional update (`findOneAndUpdate` with `seatsAvailable: { $gte: tickets }` and `$inc`), create the booking only if it matched, and give the seats back if the booking insert fails. No multi-document transactions, since they need a replica set. Write a Promise.all test for it.

## Error format

Every error looks like `{ "code": "SEATS_EXCEEDED", "message": "Only 3 seats are left" }`, produced by one central error-handling middleware and a few custom error classes. Status codes: 400 validation, 401 not authenticated, 403 not allowed, 404 not found, 409 conflict. Never return `passwordHash`.

## Order of work

1. Setup: TypeScript, Jest, Mongoose + DB connection, health endpoint (as red/green)
2. Register
3. Login + `authenticate` and `requireAdmin` middleware
4. Create event
5. Update and delete event
6. List and search
7. Add seats
8. Book
9. My bookings and cancel
10. Coverage review and refactor for SOLID, consistent errors
11. Seed script (1 admin, 1 user, ~12 future events across all categories, some low on seats, one sold out), npm scripts (dev, build, start, test, test:coverage, seed), `backend/README.md` with setup, env variables, endpoint docs with examples, the decisions above, and the test report saved to `backend/docs/test-report.txt`

## First thing to do

Don't write code yet. Tell me the folder structure you'd use and anything in this plan you disagree with or find unclear. After I say go, start with step 1.
