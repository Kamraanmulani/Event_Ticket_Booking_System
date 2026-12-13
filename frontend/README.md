# Event Ticket Booking – Frontend

The web app for browsing events, booking tickets and, for admins, managing events. React 19, TypeScript, Vite, React Router, Tailwind CSS 4, and plain `fetch` for the API.

## Setup

Requirements: Node.js (developed on 24) and the backend running on `http://localhost:4000` (see [the backend README](../backend/README.md) for MongoDB, its `.env` and the seed script).

```bash
cd frontend
npm install
cp .env.example .env     # only needed if the API is not on http://localhost:4000
npm run dev              # http://localhost:5173
```

Log in with the accounts created by the backend's `npm run seed` (their emails and passwords are the `ADMIN_*` and `DEMO_USER_*` values in `backend/.env`), or register a new user.

| Script                              | What it does                           |
| ----------------------------------- | -------------------------------------- |
| `npm run dev`                       | Start with reload, on port 5173        |
| `npm run build` / `npm run preview` | Type check, build to `dist/`, serve it |
| `npm test` / `npm run test:watch`   | Run the tests once, or on change       |
| `npm run test:coverage`             | Tests with a coverage report           |
| `npm run lint` / `npm run format`   | ESLint / Prettier                      |

## Environment variables

| Name           | Required | Default                 | Used for                |
| -------------- | -------- | ----------------------- | ----------------------- |
| `VITE_API_URL` | no       | `http://localhost:4000` | Base URL of the backend |

The port is fixed at 5173 because it is the origin the backend's CORS allows by default. Anything starting with `VITE_` is compiled into the app, so never put a secret there.

## Folder structure

```
src/
  services/     API client and one module per resource; session storage
  context/      Logged in user (AuthContext) and toast messages
  hooks/        Loading data, forms, filters, booking and admin actions
  utils/        Pure rules: validation, booking and cancel rules, query strings, formatting
  types/        Shapes of the API data
  components/   layout/, ui/, auth/, events/, bookings/, admin/
  pages/        One component per screen
  routes/       Guards for guests, logged in users and admins
  test/         Test setup, fixtures and helpers
  styles/       Design tokens (Tailwind 4 is configured in CSS)
docs/           The saved test report
```

Tests sit next to the code they cover.

## Pages

| Address                  | Who       | What                                                |
| ------------------------ | --------- | --------------------------------------------------- |
| `/login`, `/register`    | visitors  | Log in or create an account                         |
| `/events`                | logged in | Upcoming events, search, filters and booking        |
| `/bookings`              | logged in | Your bookings, with cancelling                      |
| `/admin/events`          | admins    | Table of events: add, edit, add seats, delete       |
| `/admin/events/new`      | admins    | New event                                           |
| `/admin/events/:id/edit` | admins    | Edit an event (seats change only through Add seats) |

The admin table lists upcoming events only, because the API does not return past ones.

## Test report

214 tests, all passing. Coverage:

| Statements | Branches | Functions | Lines  |
| ---------- | -------- | --------- | ------ |
| 99.15%     | 95.41%   | 99.11%    | 99.61% |

The full output is in [docs/test-report.txt](docs/test-report.txt). Run `npm run test:coverage` to reproduce it; the HTML report is written to `coverage/`.

## Screenshots

| Screen        | Desktop                                               | Mobile                                               |
| ------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| Log in        | [view](../docs/screenshots/login-desktop.png)         | [view](../docs/screenshots/login-mobile.png)         |
| Dashboard     | [view](../docs/screenshots/dashboard-desktop.png)     | [view](../docs/screenshots/dashboard-mobile.png)     |
| Filters       | [view](../docs/screenshots/filters-desktop.png)       | [view](../docs/screenshots/filters-mobile.png)       |
| Booking modal | [view](../docs/screenshots/booking-modal-desktop.png) | [view](../docs/screenshots/booking-modal-mobile.png) |
| My bookings   | [view](../docs/screenshots/my-bookings-desktop.png)   | [view](../docs/screenshots/my-bookings-mobile.png)   |
| Admin         | [view](../docs/screenshots/admin-desktop.png)         | [view](../docs/screenshots/admin-mobile.png)         |
