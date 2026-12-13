# Event Ticket Booking System

Full-stack TDD kata for a job assessment. A backend REST API (`backend/`) and a React single-page app (`frontend/`) live in this one repository. Reviewers read the git history, so how the work is done matters as much as the result.

## Layout

- `backend/` – Node.js + TypeScript + Express, MongoDB (Mongoose), Jest + Supertest
- `frontend/` – React + TypeScript + Vite, Tailwind CSS, Vitest + React Testing Library
- `prompts/` – raw AI chat history for every session used. Never edit or summarise these files.
- `docs/` – screenshots and extra documentation
- `plan/` – the prompts used to drive the sessions
- `docker-compose.yml` – local MongoDB (`docker compose up -d`)

Each side has its own `CLAUDE.md` with commands and conventions. Work only in the folder your session was started for, and when committing, add only that folder's files.

## Commit rules (the assessment checks these)

1. **TDD, always.** Write a failing test first, run it and see it fail, and commit it as `test: ...`. Then write the smallest code that passes and commit it as `feat: ...` or `fix: ...`. Then clean up and commit as `refactor: ...`. Test and implementation never share a commit. If a new test passes immediately, say so, because the test is probably wrong.
2. **Small commits**, one behaviour each, with the message `type: what changed`. Types: `test`, `feat`, `fix`, `refactor`, `chore`, `docs`.
3. **Every commit made with AI help ends with two empty lines and this trailer:**

```
Co-authored-by: Claude <noreply@anthropic.com>
```

   Always commit with `git commit --cleanup=verbatim`; without it Git merges the two empty lines into one.

   The `.githooks/commit-msg` hook rejects commits without it. If the hook is not active, run `git config core.hooksPath .githooks`.
4. Never commit `.env`, secrets, `node_modules`, or coverage output.
5. Do not move to the next step while any test is red.

## Business rules (shared by both sides)

- Event: unique id, unique event code, name, venue, category (`concert` | `conference` | `sports` | `theatre`), date and time, ticket price, seats available.
- Event codes are unique. Creating or updating an event with another event's code is rejected with 409 and a clear message.
- Tickets must be a whole number, at least 1, and at most the seats available. Anything else is rejected and seats stay unchanged.
- Events whose date and time have passed cannot be booked.
- A booking stores user, event, tickets, total price (price at booking time x tickets), booking date and time, and status (`confirmed` | `cancelled`).
- Cancelling: only the user who made the booking, only before the event starts, marks it `cancelled`, returns the tickets to the seats, and cannot be done twice.
- Admins are created by the seed script, never through registration.
- Deleting an event that still has confirmed bookings is refused with 409.
- Updating an event never changes its seats. Seats change only through add-seats, booking and cancelling.

## Conventions

- API errors always look like `{ "code": "SOME_CODE", "message": "Readable message" }`. Status codes: 400 validation, 401 not authenticated, 403 not allowed, 404 not found, 409 conflict.
- Never return `passwordHash` in any response.
- Clean code and SOLID. Short functions, clear names, and comments that explain why, not what.
- Ask when a requirement is unclear instead of guessing.
