# Frontend

Read the root `CLAUDE.md` first: the commit rules and business rules there apply here too. Work only inside `frontend/`, and when committing add only files from this folder.

## Stack

The assessment requires HTML5, CSS3, Tailwind and React. We use Vite + React + TypeScript, React Router, Tailwind CSS, Vitest + React Testing Library, and plain `fetch` (no state library unless there is a clear reason).

## Structure

- `src/services/` – the API client and one module per resource. The client adds the Bearer token and turns `{ code, message }` errors into a typed error.
- `src/context/` – `AuthContext` (user and token, kept in localStorage, a 401 logs the user out).
- `src/hooks/` – data-fetching hooks.
- `src/components/` – small reusable components. `src/pages/` – one file per route.
- `src/types/` – a type for every API response.

## Test-first scope

Do these test-first with separate test / feat / refactor commits: API client, auth context, route guards, form validation, filter-to-query-string helper, booking modal rules (stepper limits, total price), and the "can this booking be cancelled" rule. Pure styling does not need it.

## UI rules

- Book button disabled, with a visible reason, when the event is sold out or has started.
- Cancel button only on confirmed bookings of events that have not started, with a confirmation dialog.
- Admin pages are only for admins. A normal user opening an admin URL is redirected away.
- Loading, empty and error states for every list. No console errors or warnings.
- Responsive at 360px, 768px and 1280px. Keyboard accessible, visible focus, labelled inputs, good contrast.
- Colours, font and spacing are defined once in the Tailwind config and reused.

## Environment

`VITE_API_URL` (default `http://localhost:4000`). Copy `.env.example` to `.env`.

## Commands

- `npm run dev` – start on http://localhost:5173
- `npm test` / `npm run test:watch` – run the tests
- `npm run test:coverage` – tests with coverage
- `npm run build` – type-check and build to `dist/`
- `npm run lint` / `npm run format` – ESLint / Prettier

## Done means

Tests green, coverage report saved to `frontend/docs/test-report.txt`, `frontend/README.md` written, screenshots of the main screens (desktop and mobile) saved in `docs/screenshots/`.
