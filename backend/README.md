# Event Ticket Booking – Backend

REST API for listing events, searching them and booking tickets, with admin tools for managing events. Node.js, TypeScript, Express 5, MongoDB (Mongoose), JWT authentication.

## Setup

Requirements: Node.js (developed on 24) and Docker, or any MongoDB server you already run.

```bash
# from the repository root: start MongoDB
docker compose up -d

cd backend
npm install
cp .env.example .env      # then set JWT_SECRET and the two seed passwords
npm run seed              # admin, demo user and 12 sample events
npm run dev               # http://localhost:4000
```

| Script                            | What it does                                             |
| --------------------------------- | -------------------------------------------------------- |
| `npm run dev`                     | Start with reload                                        |
| `npm run build` / `npm start`     | Compile to `dist/` and run it                            |
| `npm test`                        | All tests (needs MongoDB)                                |
| `npm run test:coverage`           | Tests with a coverage report                             |
| `npm run seed`                    | Create the accounts and sample events. Safe to run again |
| `npm run lint` / `npm run format` | ESLint / Prettier                                        |

## Environment variables

| Name                                    | Required    | Default                                        | Used for                                          |
| --------------------------------------- | ----------- | ---------------------------------------------- | ------------------------------------------------- |
| `MONGODB_URI`                           | yes         |                                                | Database for the server and the seed script       |
| `MONGODB_URI_TEST`                      | no          | `mongodb://localhost:27017/event_booking_test` | Test database. **The tests wipe it**              |
| `JWT_SECRET`                            | yes         |                                                | Signs tokens. The app will not start without it   |
| `JWT_EXPIRES_IN`                        | no          | `1d`                                           | Token lifetime                                    |
| `PORT`                                  | no          | `4000`                                         | HTTP port                                         |
| `CORS_ORIGIN`                           | no          | `http://localhost:5173`                        | Frontend origins allowed by CORS, comma separated |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`         | for seeding |                                                | Admin account (password of 8+ characters)         |
| `ADMIN_NAME`                            | no          | `Admin`                                        |                                                   |
| `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD` | for seeding |                                                | Normal user account                               |
| `DEMO_USER_NAME`                        | no          | `Demo User`                                    |                                                   |

Admins are created only by the seed script. Registration always creates a normal user.

## Endpoints

All bodies are JSON. Protected endpoints need `Authorization: Bearer <token>`. Ids below are shortened.

| Method and path                  | Who                  | Success |
| -------------------------------- | -------------------- | ------- |
| `GET /api/health`                | anyone               | 200     |
| `POST /api/auth/register`        | anyone               | 201     |
| `POST /api/auth/login`           | anyone               | 200     |
| `GET /api/events`                | logged in            | 200     |
| `GET /api/events/search`         | logged in            | 200     |
| `POST /api/events`               | admin                | 201     |
| `PUT /api/events/:id`            | admin                | 200     |
| `DELETE /api/events/:id`         | admin                | 204     |
| `POST /api/events/:id/add-seats` | admin                | 200     |
| `POST /api/events/:id/book`      | logged in            | 201     |
| `GET /api/bookings/me`           | logged in            | 200     |
| `POST /api/bookings/:id/cancel`  | owner of the booking | 200     |

### Register

`POST /api/auth/register` — name, a valid email, and a password of at least 8 characters (at most 72 bytes).

```json
{ "name": "Asha", "email": "asha@example.com", "password": "s3cret-password" }
```

201:

```json
{
  "id": "6b1e…2d",
  "name": "Asha",
  "email": "asha@example.com",
  "role": "USER",
  "createdAt": "2026-12-13T05:46:33.124Z"
}
```

### Log in

`POST /api/auth/login`

```json
{ "email": "asha@example.com", "password": "s3cret-password" }
```

200:

```json
{
  "token": "<jwt>",
  "user": {
    "id": "6b1e…2d",
    "name": "Asha",
    "email": "asha@example.com",
    "role": "USER",
    "createdAt": "2026-12-13T05:46:33.124Z"
  }
}
```

A wrong password and an unknown email give the same 401 `INVALID_CREDENTIALS`.

### Create an event

`POST /api/events` (admin)

```json
{
  "code": "NEW-001",
  "name": "Indie Evening",
  "venue": "City Arena",
  "category": "concert",
  "dateTime": "2027-03-01T18:30:00.000Z",
  "price": 25.5,
  "seatsAvailable": 100
}
```

201: the same fields plus `id`, `createdAt` and `updatedAt`.

`category` is `concert`, `conference`, `sports` or `theatre`. `dateTime` needs a time zone and must be in the future. `price` is 0 or more with at most 2 decimals. `seatsAvailable` is a whole number of 0 or more.

### List upcoming events

`GET /api/events` — 200, earliest first:

```json
[
  {
    "id": "6b1e…23",
    "code": "THR-001",
    "name": "Hamlet",
    "venue": "Royal Theatre",
    "category": "theatre",
    "dateTime": "2026-12-18T05:46:27.664Z",
    "price": 35,
    "seatsAvailable": 90,
    "createdAt": "2026-12-13T05:46:23.430Z",
    "updatedAt": "2026-12-13T05:46:27.806Z"
  }
]
```

### Search

`GET /api/events/search?category=concert&maxPrice=40` — 200 with the same shape as the list.

| Parameter              | Meaning                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| `q`                    | Part of the name, any letter case                                                             |
| `venue`                | Part of the venue, any letter case                                                            |
| `category`             | Exact category                                                                                |
| `from`, `to`           | `2027-01-31` or a full date-time. Both ends are included; a date alone covers that day in UTC |
| `minPrice`, `maxPrice` | Price range, inclusive                                                                        |

Filters combine with AND. Empty values are ignored. Past events are never returned. Unknown or invalid parameters give 400. In a query string, write `+05:30` as `%2B05:30`.

### Update an event

`PUT /api/events/:id` (admin) — same body and rules as create, without `seatsAvailable` (it is ignored if sent).

```json
{
  "code": "NEW-001",
  "name": "Indie Evening",
  "venue": "City Arena",
  "category": "concert",
  "dateTime": "2027-03-01T18:30:00.000Z",
  "price": 30
}
```

200: the updated event.

### Delete an event

`DELETE /api/events/:id` (admin) — 204 with no body, or:

```json
{
  "code": "EVENT_HAS_BOOKINGS",
  "message": "This event has confirmed bookings and cannot be deleted"
}
```

### Add seats

`POST /api/events/:id/add-seats` (admin)

```json
{ "seats": 50 }
```

200: the event, with `seatsAvailable` increased.

### Book tickets

`POST /api/events/:id/book`

```json
{ "tickets": 2 }
```

201:

```json
{
  "id": "6b1e…3d",
  "userId": "6b1e…2d",
  "eventId": "6b1e…33",
  "tickets": 2,
  "totalPrice": 60,
  "status": "confirmed",
  "bookedAt": "2026-12-13T05:46:33.395Z"
}
```

409 when there are not enough seats:

```json
{ "code": "SEATS_EXCEEDED", "message": "Only 148 seats are left" }
```

### My bookings

`GET /api/bookings/me` — 200, newest first:

```json
[
  {
    "id": "6b1e…3d",
    "userId": "6b1e…2d",
    "eventId": "6b1e…33",
    "tickets": 2,
    "totalPrice": 60,
    "status": "confirmed",
    "bookedAt": "2026-12-13T05:46:33.395Z",
    "event": {
      "id": "6b1e…33",
      "code": "NEW-001",
      "name": "Indie Evening",
      "venue": "City Arena",
      "category": "concert",
      "dateTime": "2027-03-01T18:30:00.000Z",
      "price": 30,
      "seatsAvailable": 148
    }
  }
]
```

`event` is `null` if it was deleted after the booking was cancelled.

### Cancel a booking

`POST /api/bookings/:id/cancel` — no body. 200:

```json
{
  "id": "6b1e…3d",
  "userId": "6b1e…2d",
  "eventId": "6b1e…33",
  "tickets": 2,
  "totalPrice": 60,
  "status": "cancelled",
  "bookedAt": "2026-12-13T05:46:33.395Z",
  "cancelledAt": "2026-12-13T05:46:33.447Z"
}
```

## Errors

Every error looks like `{ "code": "SOME_CODE", "message": "Readable message" }`.

| Status | Codes                                                                                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`, `BAD_REQUEST`                                                                                       |
| 401    | `UNAUTHORIZED`, `INVALID_CREDENTIALS`                                                                                   |
| 403    | `FORBIDDEN`                                                                                                             |
| 404    | `NOT_FOUND`, `EVENT_NOT_FOUND`, `BOOKING_NOT_FOUND`                                                                     |
| 409    | `EMAIL_TAKEN`, `EVENT_CODE_TAKEN`, `EVENT_HAS_BOOKINGS`, `EVENT_ALREADY_STARTED`, `SEATS_EXCEEDED`, `ALREADY_CANCELLED` |
| 413    | `PAYLOAD_TOO_LARGE`                                                                                                     |
| 415    | `BAD_REQUEST`                                                                                                           |
| 500    | `INTERNAL_ERROR` (details are logged, not returned)                                                                     |

## Business-rule decisions

- **400 or 409.** 400 means the request itself is wrong (`tickets: 0`, `"abc"`). 409 means it is well formed but conflicts with the current state: too few seats left, event started, already cancelled. The same booking request could succeed a moment later, so too many tickets is 409.
- **Deleting an event.** Refused while it has confirmed bookings, so customers' booking data is not lost. Cancelled bookings do not block it; their records are kept and show `event: null`.
- **Cancelling someone else's booking** is 403, including for admins.
- **Seats** change only through booking, cancelling and add-seats, never through update.
- **Price** is fixed at booking time: `totalPrice` does not change when the event's price does.
- **Event codes** ignore letter case and are stored uppercase. Emails are stored lowercase.
- **Past events** cannot be created, booked or cancelled. Because update uses the create rules, a past event can only be edited by also moving it to a future date. Seats can still be added to one, although nobody can book them.

## How overselling is prevented

One `findOneAndUpdate` checks that the event is in the future and has enough seats, and takes them in the same operation. The booking is saved only if that matched. There are no multi-document transactions, because they need a replica set, so failures are handled by hand:

| Failure                                           | Result                                             |
| ------------------------------------------------- | -------------------------------------------------- |
| Saving the booking fails                          | Seats are given back                               |
| Booking saved but the database reply is lost      | Found by its pre-chosen id and returned as success |
| That lookup fails too, or giving seats back fails | Seats stay held and the case is logged             |
| Server crashes between the two writes             | Seats stay held, with no booking and no log        |

When the outcome is uncertain the system sells too few seats, never too many. Held seats also block deleting the event until corrected.

Known limits: a client that retries after losing the response books twice (there is no idempotency key); the event list is not paginated.

Browsers may call the API only from the origins in `CORS_ORIGIN`.

## Project layout

```
src/
  routes/        URL to controller, plus middleware
  controllers/   HTTP in and out, no business logic
  services/      business rules, no Express imports
  repositories/  the only code that uses the Mongoose models
  models/        schemas and indexes
  domain/        roles, categories, statuses
  errors/        error classes and every business error
  validation/    zod schemas
  middleware/    auth, validation, error handling
  seed/          sample data
tests/
  unit/          services with in-memory fakes
  integration/   HTTP tests against a real MongoDB
```

## Test report

230 tests in 26 suites, all passing. Coverage: 99.8% statements, 96.05% branches, 99.27% functions, 99.77% lines. `server.ts` and the seed runner are excluded. Full output: [docs/test-report.txt](docs/test-report.txt).
