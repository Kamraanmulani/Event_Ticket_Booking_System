# Frontend – single prompt for a new session

I'm doing a job assessment: an Event Ticket Booking System. This session is for the **frontend only**. The backend is built in `backend/` in the same repo (another session) and runs at `http://localhost:4000`. Read `backend/README.md` first for the API. If it isn't written yet, use the contract below. Stay inside `frontend/` and when you commit, only add files from that folder. The repo skeleton already exists, so read the root `CLAUDE.md` and `frontend/CLAUDE.md` first and follow them.

The reviewers will read the git history and run the app, so the code and the look both matter.

## How we work

1. The stack is required by the assessment: **React, HTML5, CSS3 and Tailwind**. I want Vite + React + TypeScript, React Router, Tailwind, Vitest + React Testing Library. Use plain fetch for the API; don't add a state library unless there's a clear reason.
2. **Test-first for logic**: the API client, auth context, route guards, form validation, filter-to-query-string helper, the booking modal rules (stepper limits, total price) and the "can cancel" rule. Write the failing test, show me it fails, commit `test: ...`, implement, commit `feat: ...`, clean up, commit `refactor: ...`. Pure styling doesn't need this.
3. Commit often with clear messages, and end every commit message with two empty lines and then:

```
Co-authored-by: Claude <noreply@anthropic.com>
```

4. Clean code: small components, a `services/` layer for API calls, custom hooks for data fetching, types for every API response, no duplicated logic, comments only where the reason isn't obvious.
5. Ask me if something is unclear instead of guessing.

## API contract (from the backend)

Base URL from `VITE_API_URL` (default `http://localhost:4000`). Send `Authorization: Bearer <token>` on everything except register and login. Errors always look like `{ "code": "...", "message": "..." }`.

- `POST /api/auth/register` `{ name, email, password }` -> 201 user, 409 if email exists
- `POST /api/auth/login` `{ email, password }` -> `{ token, user }`; user has `id, name, email, role` (`USER` or `ADMIN`)
- `GET /api/events` -> upcoming events
- `GET /api/events/search?q=&venue=&category=&from=&to=&minPrice=&maxPrice=`
- `POST /api/events` (admin) `{ code, name, venue, category, dateTime, price, seatsAvailable }`
- `PUT /api/events/:id` (admin) same fields except seats
- `DELETE /api/events/:id` (admin) -> 409 if it has confirmed bookings
- `POST /api/events/:id/add-seats` (admin) `{ seats }`
- `POST /api/events/:id/book` `{ tickets }` -> booking
- `GET /api/bookings/me` -> bookings with event details
- `POST /api/bookings/:id/cancel`

Event: `id, code, name, venue, category (concert|conference|sports|theatre), dateTime, price, seatsAvailable`.
Booking: `id, tickets, totalPrice, bookedAt, status (confirmed|cancelled), event`.

## What to build

**Auth**: login and register pages with validation (email format, password min 8, name required), server error messages shown clearly, loading state on the button, redirect after success. Token and user kept in AuthContext and localStorage, restored on reload. A 401 from the API logs the user out. Logout clears everything. `ProtectedRoute` and `AdminRoute` components.

**Navbar**: app name, links to Events and My Bookings, Admin link only for admins, user name and Logout. Collapses into a menu on mobile.

**Events dashboard**: cards with name, category badge, venue, date and time, price, seats left. Skeleton loader, empty state, error state with retry. Grid of 1 / 2 / 3+ columns. "Sold out" and "Only N left" labels.

**Search and filters**: text search on name, venue, category, date range, price range. Debounced input, filters stored in the URL query string, "clear filters" button, collapsible panel on mobile.

**Booking**: each card has a Book button that opens a modal with a ticket stepper (min 1, max seats left), live total price and a confirm button. The Book button is disabled, with a visible reason, if the event is sold out or has already started. Toast on success and on error, and the card updates without a full page reload.

**My Bookings**: list with event name, tickets, total price, booked date, event date, status badge. A Cancel button only for confirmed bookings of events that haven't started, with a confirmation dialog first. Empty, loading and error states.

**Admin area** (admin only): table of events with Add, Edit, Delete and Add Seats. Form with all fields and validation, shows the server error when the code already exists. Delete confirmation, shows the server's message when it's refused. A normal user opening an admin URL is redirected away.

**Design**: modern, clean and responsive (check 360px, 768px, 1280px). Define a colour palette, font and spacing in the Tailwind config and keep to it. Keyboard accessible, visible focus, labelled inputs, good contrast, a 404 page, subtle transitions. No console errors or warnings.

## Order of work

1. Setup (Vite, TS, Tailwind, Vitest, router, `.env.example`) and the design tokens
2. API client + auth context + route guards (tests first)
3. Login and register pages
4. Events dashboard
5. Search and filters
6. Booking modal
7. My Bookings
8. Admin area
9. Polish pass (responsive, a11y, empty/error states, 404)
10. Tests with coverage report saved to `frontend/docs/test-report.txt`, `frontend/README.md` (setup, env, structure, test report), and screenshots (login, dashboard, filters, booking modal, my bookings, admin; desktop and mobile) in `docs/screenshots/`

## First thing to do

Don't write code yet. Read the backend README, then tell me the folder structure and pages you plan, and anything in this plan you'd change. After I say go, start with step 1.
