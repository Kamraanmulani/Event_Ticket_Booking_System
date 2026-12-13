# Event Ticket Booking System

A full-stack app for booking event tickets, built test-first as a TDD kata. A REST API (`backend/`) and a React single-page app (`frontend/`) live in this one repository.

## About

Visitors register and log in, browse and search upcoming events, book tickets and cancel their bookings. Admins manage the events. The interesting rules are about money and seats: a booking keeps the price it was made at, seats can never be oversold, and every refusal says why.

### Live demo

https://frontend-rust-pi-96.vercel.app

| Role  | Email               | Password   |
| ----- | ------------------- | ---------- |
| Admin | `admin@example.com` | `admin123` |
| User  | `user@example.com`  | `user1234` |

The API runs on a free plan and may sleep, so the first request can take a while. These logins are for the demo only; the accounts for a local setup are under [Demo login details](#demo-login-details).

### Features

**Everyone who is logged in**

- Upcoming events as cards, earliest first, with "Sold out" and "Only N left" labels
- Search by name, and filter by venue, category, date range and price range; filters live in the address, so reload and back work
- Book tickets in a dialog with a quantity stepper and a live total
- See your bookings and cancel those for events that have not started

**Admins**

- Add, edit and delete events, and add seats
- Duplicate event codes are refused with a clear message
- An event with confirmed bookings cannot be deleted

**Accounts and safety**

- Registration and login with JWT; passwords hashed with bcrypt and never returned
- Admins are created only by the seed script
- Concurrent bookings for the last seats cannot oversell

**Interface**

- Works from 360px phones to desktop
- Keyboard accessible, with visible focus, labelled inputs and a title per page
- Loading, empty and error states, and a 404 page

## Tech stack

- Backend: Node.js, TypeScript, Express, MongoDB (Mongoose), Jest, Supertest, zod, bcrypt, jsonwebtoken
- Frontend: React, TypeScript, Vite, React Router, Tailwind CSS, Vitest, React Testing Library, plain `fetch`

## Setup

You need Node.js (developed on 24) and Docker, or a MongoDB server of your own.

**1. Get the code and start MongoDB**

```bash
git clone https://github.com/Kamraanmulani/Event_Ticket_Booking_System.git
cd Event_Ticket_Booking_System
docker compose up -d
```

If a MongoDB server is already running on port 27017, skip the last command or stop that server first. With both running, the app and the seed script can end up on different databases.

**2. Configure and seed the backend**

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to any long random string. The other values work as they are for local use. Then create the admin, the demo user and 12 sample events:

```bash
npm run seed
```

Running it again is safe. It is the only way to create an admin.

**3. Start the backend**

```bash
npm run dev
```

The API is now on http://localhost:4000.

**4. Start the frontend, in a second terminal**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To use an API somewhere else, copy `frontend/.env.example` to `frontend/.env` and change `VITE_API_URL`.

### Demo login details

These come from `backend/.env.example`, so they apply if you left those lines unchanged before seeding. They are for local use only; change them anywhere else.

| Role  | Email               | Password                   |
| ----- | ------------------- | -------------------------- |
| Admin | `admin@example.com` | `change-me-admin-password` |
| User  | `user@example.com`  | `change-me-user-password`  |

### Running the tests

```bash
cd backend
npm run test:coverage   # needs MongoDB; uses and wipes MONGODB_URI_TEST
```

```bash
cd frontend
npm run test:coverage   # no server needed
```

More detail: [backend README](backend/README.md) (environment variables, API with examples) and [frontend README](frontend/README.md).

To put it online, follow the [deployment guide](docs/deployment.md).

## Screenshots

| Screen        | Desktop                                                                             | Mobile                                                                             |
| ------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Log in        | <img src="docs/screenshots/login-desktop.png" width="480" alt="Log in">             | <img src="docs/screenshots/login-mobile.png" width="180" alt="Log in">             |
| Dashboard     | <img src="docs/screenshots/dashboard-desktop.png" width="480" alt="Events">         | <img src="docs/screenshots/dashboard-mobile.png" width="180" alt="Events">         |
| Filters       | <img src="docs/screenshots/filters-desktop.png" width="480" alt="Filtered events">  | <img src="docs/screenshots/filters-mobile.png" width="180" alt="Filters panel">    |
| Booking modal | <img src="docs/screenshots/booking-modal-desktop.png" width="480" alt="Booking">    | <img src="docs/screenshots/booking-modal-mobile.png" width="180" alt="Booking">    |
| My bookings   | <img src="docs/screenshots/my-bookings-desktop.png" width="480" alt="My bookings">  | <img src="docs/screenshots/my-bookings-mobile.png" width="180" alt="My bookings">  |
| Admin         | <img src="docs/screenshots/admin-desktop.png" width="480" alt="Admin events table"> | <img src="docs/screenshots/admin-mobile.png" width="180" alt="Admin events table"> |

## Test report

All tests pass.

| Part     | Tests | Statements | Branches | Functions | Lines  | Full output                             |
| -------- | ----- | ---------- | -------- | --------- | ------ | --------------------------------------- |
| Backend  | 230   | 99.8%      | 96.05%   | 99.27%    | 99.77% | [report](backend/docs/test-report.txt)  |
| Frontend | 214   | 99.15%     | 95.41%   | 99.11%    | 99.61% | [report](frontend/docs/test-report.txt) |

The backend's `server.ts` and seed runner are excluded from coverage. Backend tests are unit tests of the services with in-memory fakes, and HTTP tests against a real MongoDB. Frontend tests render the app with a mocked `fetch`, so they are not end-to-end tests of the two together.

## Design decisions

### Rules

- **Overselling.** One atomic `findOneAndUpdate` checks that the event is in the future and has enough seats, and takes them. The booking is saved only if that matched.
- **No multi-document transactions**, because they need a replica set. Failures are undone by hand, and when the outcome is uncertain the system sells too few seats, never too many ([details](backend/README.md#how-overselling-is-prevented)).
- **400 or 409.** 400 means the request itself is wrong (`tickets: 0`). 409 means it is well formed but conflicts with the current state, such as too few seats.
- **Deleting an event** with confirmed bookings is refused, so booking data is not lost.
- **Seats** change only through booking, cancelling and add-seats. Editing an event never changes them.
- **Price** is fixed at booking time.
- **Cancelling** is only for the person who booked, not even admins.
- **Errors** always look like `{ "code", "message" }`.

### Structure

- **Backend layers:** routes, controllers, services, repositories. Services do not import Express and receive their repositories, so they can be tested with fakes.
- **Frontend:** API calls in `services/`, pure rules in `utils/`, loading and actions in `hooks/`. No state library: the only shared state is the logged in user and the toast messages, and React context covers both.
- **Native `<dialog>`** for the modals, so the browser handles focus and Escape.
- **Design tokens** (colours, fonts, radii) are defined once in `frontend/src/styles/theme.css`.

### Known limits

- Booking has no idempotency key, so a retry after a lost response books twice.
- Lists are not paginated.
- The API lists upcoming events only, so admins cannot edit or delete past events in the app.
- The login token is kept in `localStorage`, which any script on the page could read.

## My AI Usage

### Tools

- **Claude Code** (Anthropic), for both the backend and the frontend, in separate sessions.

Project rules for the AI are in the `CLAUDE.md` files. Every AI-assisted commit ends with `Co-authored-by: Claude <noreply@anthropic.com>`; a `commit-msg` hook rejects commits without it.

### How I used it at each stage

| Stage          | How it was used                                                                                                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning       | I fixed the stack and the business rules, and sent one small feature per prompt. Before any code, Claude was asked for its folder structure and what it disagreed with.                                                                      |
| Tests          | Claude wrote the failing tests from the cases listed in my prompts, ran them and committed them as `test:`. Where a test passed at once, the rule was to say so.                                                                             |
| Implementation | Claude wrote the smallest code to pass and committed it separately as `feat:` or `fix:`. Pure styling was not test-first.                                                                                                                    |
| Debugging      | Claude investigated problems, for example two MongoDB servers on one port making the event list look empty, Mongoose 9 failing under Jest, and the admin table widening the page on phones.                                                  |
| Refactoring    | `refactor:` commits with the tests green, such as moving business errors out of repositories and sharing the loading and retry logic in one hook. Claude also checked accessibility and contrast, and ran the app in a browser to verify it. |

### What I reviewed or changed by hand

> **TODO (to fill in):** which diffs I read, what I ran and checked myself, what I changed by hand, and where I overruled the AI.

### Reflection

> **TODO (to write in my own words):** how using AI affected my workflow: what it sped up, what it got wrong, what I had to watch, and what I would do differently.
