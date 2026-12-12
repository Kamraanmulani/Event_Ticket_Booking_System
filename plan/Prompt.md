# Prompts – Event Ticket Booking System

I worked in two separate sessions: one for the backend and one for the frontend. Below are the prompts in the order I sent them. Each prompt is one small step so I can review the work and commit before moving on.

---

# SESSION 1 – BACKEND

## B0 – Kick-off

I'm doing a TDD kata: an Event Ticket Booking System (full stack). We are starting with the backend only, the frontend comes later in another session. The final repo has to be clean, with a commit history that shows red, green and refactor steps, because the reviewers read git log.

Stack I want: Node.js + TypeScript + Express, MongoDB with Mongoose (a real running MongoDB, local or Docker, not an in-memory one), Jest + ts-jest + Supertest for tests, bcrypt and jsonwebtoken for auth.

The repo skeleton already exists (CLAUDE.md files, .gitignore, docker-compose.yml, empty backend/ and frontend/ folders, prompts/ and docs/). Read the CLAUDE.md files first and follow them.

Rules for this whole session:
- Always write the failing test first, run it and show me it fails, commit it as `test: ...`. Then write the smallest code to pass, commit as `feat: ...` / `fix: ...`. Then clean up and commit as `refactor: ...`. Never put test and implementation in the same commit.
- Every commit message ends with two blank lines and then `Co-authored-by: Claude <noreply@anthropic.com>`.
- Keep the code in layers: routes -> controllers -> services -> repositories. Services should not know about Express. Add short comments where the reason is not obvious.
- Do not move to the next step until all tests are green.

Before writing any code, tell me the folder structure you plan to use and anything in this plan you disagree with. Don't create files yet.

## B1 – Project setup

Go ahead with the structure. The git repo and .gitignore already exist in the project root, so don't re-create them. Inside `backend/` set up TypeScript, Express, Mongoose, Jest, ts-jest, Supertest and eslint/prettier. Fill in `backend/.env.example` (it already has the basics). MongoDB runs from the `docker-compose.yml` in the root (`docker compose up -d`).

Mongoose models:
- User: name, email (unique index), passwordHash, role ("USER" or "ADMIN", default USER), createdAt
- Event: code (unique index), name, venue, category, dateTime, price, seatsAvailable, createdAt, updatedAt
- Booking: user (ref), event (ref), tickets, totalPrice, bookedAt, status ("confirmed" or "cancelled"), cancelledAt (optional)

Make sure the unique indexes are really built before the tests run. Tests must use a separate database (for example `event_booking_test`) and clear the collections between tests. Write one trivial test for `GET /api/health` first (red -> green) just to prove the setup works. Make the first commit `chore: project setup` and the health check as proper red/green commits.

## B2 – Registration

Now the registration endpoint, `POST /api/auth/register` with name, email and password. Start with tests only, and show them failing. Cases I want covered: success returns 201 and the user without the password hash, password is stored hashed, duplicate email gives 409, missing or invalid email gives 400, password shorter than 8 characters gives 400, and nobody can register themselves as ADMIN even if they send `role: "ADMIN"`. Then implement it, then refactor. Same commit rules as before.

## B3 – Login and auth middleware

Next `POST /api/auth/login`. Tests first: correct credentials return a JWT and the user, wrong password and unknown email both return 401 with the same message (so we don't leak which emails exist), missing fields return 400.

After that, the middleware: `authenticate` (reads the Bearer token, 401 if missing, malformed or expired) and `requireAdmin` (403 for normal users). Test the middleware through a small protected test route. JWT secret and expiry come from env variables. Commit in red / green / refactor steps.

## B4 – Create event

`POST /api/events`, admin only. An event has an id, a unique code, name, venue, category (concert, conference, sports, theatre), dateTime, price and seatsAvailable.

Write the tests first: admin can create (201), normal user gets 403, no token gets 401, duplicate code gives 409 with a clear message, and validation errors give 400 (empty name, price below 0, seats not a whole number or below 0, invalid category, invalid date, and a date in the past). Then implement it. I want one consistent error format for the whole API: `{ "code": "SOME_CODE", "message": "readable message" }`. Put that in a shared error handler and custom error classes if you haven't already.

## B5 – Update and delete event

`PUT /api/events/:id` and `DELETE /api/events/:id`, both admin only. Tests first. For update: changing to a code that belongs to a different event gives 409, keeping its own code is fine, unknown id gives 404, validation is the same as create. The update must not change seatsAvailable (seats only change through add-seats and bookings). For delete: 404 for unknown id, and if the event still has confirmed bookings return 409 so we don't lose booking data. Write that rule down as a comment and we'll put it in the README.

## B6 – List and search

`GET /api/events` returns upcoming events only, sorted by date ascending. `GET /api/events/search` takes optional query params: `q` (name, partial, case-insensitive), `venue`, `category`, `from`, `to` (date range), `minPrice`, `maxPrice`. Filters combine with AND, and past events are never returned. Bad params (like minPrice above maxPrice, or a date that doesn't parse) give 400. Both endpoints need a logged-in user.

Please write the tests first, with a good set of seeded events so each filter is actually tested. Watch out that `/search` is registered before `/:id`.

## B7 – Add seats

`POST /api/events/:id/add-seats` with `{ "seats": 50 }`, admin only. Seats must be a whole number of at least 1. Tests first: admin adds seats and the new total is returned, normal user 403, 0 / negative / 1.5 / string all give 400, unknown event 404. Implement, then refactor.

## B8 – Booking

This is the main part, so go slowly. `POST /api/events/:id/book` with `{ "tickets": 2 }`. Tests first, one rule per test:
- success: returns 201 with the booking, seatsAvailable goes down by the ticket count, status is confirmed
- totalPrice = the event price at that moment x tickets (and if the admin changes the price later, the old booking keeps its price)
- tickets must be a whole number of at least 1: 0, -1, 1.5, "abc", missing all give 400
- tickets more than seatsAvailable gives 400 (or 409, pick one and explain why) and seats stay the same
- an event whose date and time already passed can't be booked
- unknown event gives 404, no token gives 401
- two bookings at the same time for the last seats must not oversell. Write a test that fires them with Promise.all.

Use one atomic conditional update for the seats, something like `findOneAndUpdate({ _id, seatsAvailable: { $gte: tickets } }, { $inc: { seatsAvailable: -tickets } })`, and only create the booking if it matched. If creating the booking fails afterwards, give the seats back. I'm not using multi-document transactions because they need a replica set and my local Mongo is standalone. Explain how your version handles failures in between.

## B9 – My bookings and cancel

`GET /api/bookings/me` returns only the logged-in user's bookings, newest first, with the event details included.

`POST /api/bookings/:id/cancel`: only the user who made the booking, only before the event starts, status changes to cancelled, tickets go back to seatsAvailable, and cancelling twice is rejected. Tests first for each rule: another user gets 403 (or 404, tell me which you used), event already started is rejected, double cancel is rejected, seats are restored by the exact ticket count, unknown id gives 404.

## B10 – Refactor and coverage

Run the full suite with coverage and show me the report. Find the weak spots and add meaningful tests for them, not filler tests just to push the number. Then review the code for SOLID problems (fat controllers, repeated validation, hard-coded things) and refactor with the tests staying green, in small commits. Check that error responses are consistent everywhere and no endpoint leaks passwordHash.

## B11 – Seed and docs

Add a seed script that creates one admin (credentials from env), one normal user, and around 12 sample events across all four categories, dates in the future, a couple with few seats and one sold out. Add npm scripts for dev, build, start, test, test:coverage, seed. Write `backend/README.md` with setup steps, env variables, the endpoint list with request/response examples, the business-rule decisions we made (delete with bookings, 400 vs 409, etc.) and the latest test report. Also save the test coverage output in `backend/docs/test-report.txt`.

---

# SESSION 2 – FRONTEND

## F0 – Kick-off

I'm building the frontend for an Event Ticket Booking System. The backend is already done in `backend/` in the same repo and runs on http://localhost:4000 (see `backend/README.md` for the API). Work only inside `frontend/` and when you commit only add files from there. The repo skeleton already exists, so read the root `CLAUDE.md` and `frontend/CLAUDE.md` first and follow them.

Stack is fixed by the assessment: React, HTML5, CSS3 and Tailwind. I want Vite + React + TypeScript, React Router, Tailwind CSS, Vitest + React Testing Library, and plain fetch for the API (no extra state library unless you can justify it).

Commit rules: small commits with clear messages, and every commit message ends with two blank lines and then `Co-authored-by: Claude <noreply@anthropic.com>`. The logic parts (api client, auth context, helper functions) should be done test-first with separate test / feat / refactor commits. Pure styling doesn't need that.

Don't write code yet. Read the backend README, then tell me the folder structure and the pages you plan.

## F1 – Setup

Create `frontend/` with Vite, React, TS and Tailwind. Set up Vitest and React Testing Library, the router, and an `.env.example` with `VITE_API_URL`. Add a small design setup in the Tailwind config (a colour palette, font, spacing) so the whole app looks consistent. I want it to look modern and polished, not like a default template. Commit as `chore: frontend setup`.

## F2 – API client and auth

Write the API client first (a typed wrapper around fetch that adds the Bearer token and turns the backend's `{ code, message }` errors into a proper error object). Tests first with mocked fetch. Then an AuthContext holding the user and token (persist in localStorage, restore on reload, logout clears everything, and a 401 from the API logs the user out). Then ProtectedRoute and AdminRoute components, also with tests.

## F3 – Login and register pages

Build the login and register pages with validation (email format, password at least 8 characters, name required), clear error messages from the server (like email already used), a loading state on the submit button, and redirect to the dashboard after success. Navbar shows the user's name, My Bookings, an Admin link only for admins, and Logout. Test the forms with RTL.

## F4 – Events dashboard

Home page after login that lists upcoming events as cards: name, category badge, venue, date and time (formatted nicely), price, seats left. Show a skeleton while loading, an empty state when there are no events, and an error state with retry. Responsive grid: 1 column on phones, 2 on tablets, 3 or more on desktop. A "Sold out" or "Only N left" label where it makes sense.

## F5 – Search and filters

Add a search bar and filter panel using the backend search endpoint: name, venue, category, date range and price range. Debounce the text input, keep the filters in the URL query string so refresh and back button work, add a "clear filters" button, and make the panel collapse on mobile. Write tests for the helper that converts filters to a query string, and for the debounce behaviour.

## F6 – Booking

Every event card gets a Book button. It opens a modal where the user picks the number of tickets with a stepper (min 1, max seats left), sees the total price live, and confirms. The button is disabled when the event is sold out or the date/time has passed, with a tooltip or label that says why. Show success and error feedback (toast), and update the seats on the card after booking without a full reload. Test the modal: stepper limits, total calculation, disabled states, error from server.

## F7 – My bookings

A "My Bookings" page that lists the user's bookings with event name, tickets, total price, booking date, event date and a status badge (confirmed / cancelled). A Cancel button only for confirmed bookings of events that haven't started, with a confirmation dialog first. After cancelling, the list updates. Include empty and loading states. Test the rule for when Cancel is visible.

## F8 – Admin area

Admin only section: a table of events with Add, Edit, Delete and Add Seats actions. The add/edit form has all fields (code, name, venue, category, date and time, price, seats) with validation, and shows the server's error when the event code already exists. Delete asks for confirmation and shows the server's message if it is refused because of existing bookings. Add Seats opens a small dialog for the number. A normal user who opens an admin URL must be redirected away. Tests for the form validation and the route guard.

## F9 – Polish

Go through the whole app: responsive check at 360px, 768px and 1280px, keyboard navigation and focus states, labels on inputs, colour contrast, page titles, a 404 page, consistent spacing and a bit of subtle animation. Make sure there are no console errors or warnings. Run the tests with coverage and fix anything weak.

## F10 – Docs

Write `frontend/README.md` with setup and run steps, env variables, the folder structure, and the test report. Then run backend and frontend together, take screenshots of the main screens (login, dashboard, filters, booking modal, my bookings, admin) at desktop and mobile size, and save them in `docs/screenshots/`.

---

# FINAL – Root README (any session)

Fill in the root `README.md` (it already has placeholder sections, keep those headings): what the project is, a feature list, tech stack, how to run backend and frontend locally step by step (including seeding the admin), the demo login details, the screenshots, the test report for both backend and frontend, and the design decisions I made. Also add a section called "My AI Usage" that says which AI tools I used, how I used them in each stage (planning, tests, implementation, debugging, refactoring), what I reviewed or changed by hand, and my reflection on how it affected my workflow. I'll fill in the personal reflection part myself, so leave a clear placeholder for it.
