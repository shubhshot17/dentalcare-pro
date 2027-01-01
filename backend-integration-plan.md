# DentalCare Pro — Backend Integration Plan

> Status: **inspection only**. No application code was changed for this document.
> Purpose: record what exists today, what is missing on the backend, where the
> frontend/backend seam is currently broken or fragile, and the recommended
> order of implementation.

---

## 1. Snapshot

| Area              | State                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend          | React 19 + Vite 8 + TypeScript (strict), React Router 7, Tailwind 4, Motion 15, React Hook Form + Zod, Axios. Fully built UI, static content. |
| Backend           | Express 5 ES-module app. Health route + error handling only. SQLite driver installed but unused.                                              |
| Shared contract   | None. No shared types, no API schema, no OpenAPI document.                                                                                    |
| Persistence       | None. `backend/src/database/` contains only `.gitkeep`.                                                                                       |
| Auth              | None on either side (admin pages are placeholders).                                                                                           |
| Tests             | One backend test file (`backend/test/health.test.js`). No frontend tests.                                                                     |
| Integration state | **Forms are wired to endpoints that do not exist.**                                                                                           |

---

## 2. Existing frontend structure

```
frontend/
  src/
    App.tsx                  Route table (public, admin, preview groups)
    main.tsx                 StrictMode + MotionConfig + BrowserRouter
    animations/variants.ts   Shared motion variants
    components/
      Brand.tsx
      ClinicGallery.tsx
      PlaceholderPage.tsx    Used by the two admin placeholder pages
      layout/AnimatedOutlet.tsx
      motion/{HoverSurface,PageTransition,Reveal,Stagger}.tsx
      ui/{Breadcrumbs,Button,Cards,FaqAccordion,Feedback,FormFields,Layout}.tsx + index.ts
    data/
      dentalServices.ts      10 services (rich content + slugs)
      featuredDoctors.ts     6 doctors (rich content + slugs)
      clinicGallery.ts       Gallery items
      frequentlyAskedQuestions.ts
      sampleTestimonials.ts
    layouts/{AppLayout,AdminLayout,PreviewLayout}.tsx
    pages/                   Home, About, Services, ServiceDetail, Doctors,
                             DoctorProfile, Appointments, Contact, PrivacyPolicy,
                             Terms, AdminLogin, AdminDashboard, NotFound,
                             AnimationShowcase, DesignSystem, ComponentShowcase
    services/
      apiClient.ts           Axios instance, baseURL from VITE_API_BASE_URL
      appointmentApi.ts      POST /appointments
      contactApi.ts          POST /contact
    styles/global.css        Single global stylesheet (Tailwind 4 + custom classes)
    types/                   EMPTY (only .gitkeep)
    hooks/                   EMPTY (only .gitkeep)
    assets/                  EMPTY (only .gitkeep)
```

**What is already implemented (frontend)**

- Full marketing site: home, about, services index, service detail, doctors index,
  doctor profile, appointments (3-step wizard), contact (enquiry form), legal pages.
- Client-side routing with lazy-loaded pages and three layout shells.
- Form validation with Zod + React Hook Form, including step-level `trigger()`.
- UX states for submission: `isSubmitting` spinners, `submitError` alerts, success/confirmation screens.
- API layer: a shared Axios client plus one service module per form.
- Static data modules (`dentalServices`, `featuredDoctors`, `clinicGallery`, FAQ, testimonials).

**What is NOT implemented (frontend)**

- Admin sign-in and dashboard are `PlaceholderPage` stubs (`AdminLoginPage.tsx`, `AdminDashboardPage.tsx`).
- No admin API service modules, no auth token handling/interceptors, no protected routes.
- No data fetching hooks; all content is compile-time static.
- No loading/empty/error states for any content that would come from the API (none exists yet).
- `frontend/src/types/` is empty — request/response types live inline in `services/*`.
- No frontend tests of any kind.

---

## 3. Existing backend structure

```
backend/
  src/
    app.js                        Express app wiring
    server.js                     http listener
    config/env.js                 dotenv + PORT/NODE_ENV validation
    controllers/health.controller.js
    routes/health.routes.js
    middleware/
      error-handler.js            JSON error envelope
      not-found.js
      request-logger.js           dev-only access log
    database/                     EMPTY (.gitkeep)
  test/health.test.js             node:test against a live server on port 0
  .env.example                    PORT, NODE_ENV
  README.md
```

**What is already implemented (backend)**

- ES-module Express 5 app, exported from `app.js` (testable) and started by `server.js`.
- `GET /api/health` → `200 { "status": "ok" }`.
- Middleware order: `cors()` → dev `requestLogger` → `express.json()` → routes → `notFound` → `errorHandler`.
- Central error handler producing `{ error: { message } }`, with 500s masked and
  `entity.parse.failed` translated to 400 `Invalid JSON request body`.
- `env.js` with `dotenv.config()` and integer/range validation for `PORT`.
- Integration tests for health, 404, and malformed-JSON behaviour.
- `better-sqlite3` is a declared dependency but is **never imported**.

**What is NOT implemented (backend)**

| Missing                  | Notes                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/appointments` | Required by `frontend/src/services/appointmentApi.ts`.                                                                    |
| `POST /api/contact`      | Required by `frontend/src/services/contactApi.ts`.                                                                        |
| Request validation       | No Zod (or similar) on the server; `zod` is not a backend dependency.                                                     |
| Persistence layer        | No SQLite connection, schema, migrations, or repositories.                                                                |
| Schema/seed data         | No server-side mirror of services or doctors.                                                                             |
| Service/doctor endpoints | `GET /api/services`, `/api/services/:slug`, `GET /api/doctors`, `/api/doctors/:slug` (if content is to leave the bundle). |
| Body size limit          | `express.json()` uses the default 100 kb; a 2,000-char message is fine but the limit is implicit.                         |
| Rate limiting            | No protection on public write endpoints — spam/abuse risk.                                                                |
| CORS allowlist           | `cors()` with no origin option reflects any origin.                                                                       |
| Auth                     | No login route, no JWT/session, no admin middleware.                                                                      |
| Admin endpoints          | No listing/status-update routes for appointments or enquiries.                                                            |
| Env config for DB / CORS | `env.js` exposes only `port` and `nodeEnv`.                                                                               |
| `.env` present?          | Only `.env.example` exists; frontend and backend both rely on defaults if `.env` is not created.                          |

---

## 4. Express application configuration (as-is)

- `app.use(cors())` — wide open; fine for local dev, must be narrowed before deployment.
- `requestLogger` only in `development`.
- `express.json()` — parsed before routes, so `POST /api/health` with malformed JSON
  returns 400 rather than 404 (asserted by the existing test — do not change that order).
- No `express.urlencoded`, no `express.static`, no `helmet`, no compression.
- No version prefix (`/api`, not `/api/v1`). All frontend paths already assume `/api`.
- `server.js` has no graceful shutdown hook and no `SIGTERM` handling.
- Base URL assumption on the frontend: `http://localhost:3000/api`.

---

## 5. Existing API routes

| Method | Path          | Handler                | Used by frontend                 |
| ------ | ------------- | ---------------------- | -------------------------------- |
| GET    | `/api/health` | `health.controller.js` | No (useful for smoke tests only) |

Everything else returns the standard 404 envelope.

---

## 6. Existing frontend API service files

**`services/apiClient.ts`**

```ts
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
});
```

- No `timeout` (a hung backend will leave the submit button spinning forever).
- No interceptors: no `Accept: application/json`, no auth header injection,
  no error normalisation.
- Fallback URL duplicates the value in `.env.example`; acceptable, but note the
  port `3000` coupling to `backend/config/env.js`.

**`services/appointmentApi.ts`** — `POST /appointments` with body:

```ts
{
  (fullName,
    email,
    phone,
    serviceSlug,
    doctorSlug,
    preferredDate,
    preferredTime);
}
```

Returns `Promise<void>`; the page ignores the response body entirely.

**`services/contactApi.ts`** — `POST /contact` with body:

```ts
{
  (name, email, phone, message);
}
```

Also `Promise<void>`.

Both services discard the response payload and rely on HTTP 2xx. That means the
backend is free to return `201 { data: { id, status } }` without any frontend
change — but it also means the confirmation screens cannot display a real
reference ID today.

---

## 7. Existing appointment form — contract analysis

`src/pages/AppointmentsPage.tsx`, 3-step wizard, `stepFields` drives per-step
`trigger()` validation.

Field rules (source of truth **on the client only**):

| Field           | Rule                                                 |
| --------------- | ---------------------------------------------------- |
| `fullName`      | trimmed, 2–100 chars                                 |
| `email`         | trimmed, valid email, ≤ 254 chars                    |
| `phone`         | trimmed, 7–25 chars, `/^[+()\d.\-\s]+$/`, ≥ 7 digits |
| `serviceSlug`   | must match an entry in `dentalServices`              |
| `doctorSlug`    | must match an entry in `featuredDoctors`             |
| `preferredDate` | `YYYY-MM-DD`, `>=` **browser local** today           |
| `preferredTime` | one of `09:00, 10:30, 13:00, 14:30, 16:00`           |

Integration notes:

1. **Hard-coded slot list** (`timeSlots`, line 24) lives in the page component. If
   the backend later needs to own availability, this list has to move or be
   fetched. Out of scope for first integration, but the backend must accept
   _exactly_ these five `HH:MM` strings.
2. **Timezone trap.** `getLocalDateString()` uses the browser's local date and
   the schema compares strings lexicographically. A server comparing against
   `new Date().toISOString().slice(0,10)` (UTC) will reject valid requests from
   users east of UTC after local midnight. Server-side date validation must be
   documented as "date-only, evaluated in clinic timezone" — pick a timezone
   constant rather than relying on the host clock.
3. **Slug validation is client-only.** The server must also validate `serviceSlug`
   and `doctorSlug` against its own list; otherwise fabricated slugs are stored.
4. **`serviceSlug`/`doctorSlug` could be empty-string coercion traps.** `""` fails
   the Zod `.refine` on the client, but a direct API call can send `""`. Treat
   as invalid, not as "any".
5. **Success screen uses `useWatch` values**, not the submitted payload. Behaviour
   is correct today; avoid resetting the form before `setIsConfirmed(true)`.
6. **Error surface is generic.** The catch block replaces any error with one
   hard-coded message. If the backend returns field-level validation errors
   (`422`), the UI cannot surface them without a change in the page — this is a
   _known limitation_, not a bug to fix during the first integration.
7. **No idempotency key.** A double-click is prevented by `isSubmitting`, but a
   network retry (user clicking again after the spinner finishes) creates a
   duplicate row. Consider a client-generated `requestId` later.
8. **Duplicate `SelectField` component.** Defined locally in `AppointmentsPage.tsx`
   (lines 89–117) and not exported. `components/ui/FormFields.tsx` has
   `FormInput` and `Textarea` but no `FormSelect`. Low priority, but this is the
   obvious candidate for deduplication if the contact or admin forms ever need a
   select.

---

## 8. Existing contact form — contract analysis

`src/pages/ContactPage.tsx`.

| Field     | Rule                                |
| --------- | ----------------------------------- |
| `name`    | trimmed, 2–100 chars                |
| `email`   | trimmed, valid email, ≤ 254 chars   |
| `phone`   | same rules as the appointment phone |
| `message` | trimmed, 10–2000 chars              |

Integration notes:

1. **Phone regex and `email`/`name` length rules are duplicated verbatim** between
   `AppointmentsPage.tsx` and `ContactPage.tsx`, including the helper text.
   When the server-side validators are written, there will be a third copy. This
   is the single biggest duplication in the project. It is a candidate for a
   shared `frontend/src/lib/validation.ts` (frontend) plus a mirrored Zod schema
   in `backend/src/validation/` — deliberately **not** done in this task.
2. `phone` is required in both forms but is semantically optional for a contact
   enquiry. Whatever the server does, it must match what the form enforces today
   (required) or the form must be relaxed — do not silently diverge.
3. `sendAnotherMessage()` calls `reset()` — a real concern if the backend ever
   returned server-side field errors that the form should keep visible.
4. Success screen claims "sent to the contact service" — a phrasing that implies
   delivery. If the backend only stores the enquiry, either accept the wording
   or reword later. No code change required for integration.

---

## 9. Existing doctor and service data structures

**`DentalService`** (`data/dentalServices.ts`, 10 entries):
`slug, title, category, description, icon (Lucide component), heroImage,
heroImageAlt, introduction, whatToExpect, whenToConsider, process[], faqs[],
relatedSlugs[]`.

**`FeaturedDoctor`** (`data/featuredDoctors.ts`, 6 entries):
`slug, name, imageUrl, imageAlt, qualification, specialization, introduction,
biography, clinicalInterests[], consultationInfo`.

Integration notes:

1. **`icon` is a Lucide component reference (`LucideIcon`)**, which is not
   JSON-serialisable. If services ever move to the backend, the API can only
   return an icon _name_ (e.g. `"ShieldCheck"`) and the frontend must map names
   back to components. This is a blocking design point for a services API —
   note it before writing `GET /api/services`.
2. `heroImage` values are external Unsplash URLs built by `clinicImage(photoId)`.
   They are content, not configuration; keep them in the data layer.
3. **`relatedSlugs` is unvalidated.** Several entries point to slugs that exist
   in the array, but nothing enforces this. A backend store would need a
   referential check or the frontend's existing renderer silently drops them.
4. **Doctor/service images use different hosts** (Unsplash and Pexels) and
   different URL params. Not a backend concern.
5. **Doctor count and service count are the canonical lists** used by the form's
   `.refine` validators. Any backend seed must reuse the same slugs or the form
   will accept slugs the server rejects (and vice versa). **Slugs are a shared
   contract.**

Slug reference (must stay in sync):

- Services: `general-dentistry`, `cosmetic-dentistry`, `dental-implants`,
  `root-canal-treatment`, `orthodontics`, `teeth-whitening`,
  `dental-crowns-and-bridges`, `pediatric-dentistry`, `gum-care`,
  `emergency-dental-care`
- Doctors: `maya-chen`, `julian-patel`, `sofia-alvarez`, `elise-morgan`,
  `noah-williams`, `aisha-rahman`

---

## 10. Existing environment configuration

| File                    | Contents                                             | Notes                                     |
| ----------------------- | ---------------------------------------------------- | ----------------------------------------- |
| `backend/.env.example`  | `PORT=3000`, `NODE_ENV=development`                  | No `DATABASE_PATH`, no `CORS_ORIGIN`.     |
| `frontend/.env.example` | `VITE_API_BASE_URL=http://localhost:3000/api`        | `VITE_`-prefixed, injected at build time. |
| `.gitignore`            | ignores `.env` and `.env.*` but keeps `.env.example` | Correct.                                  |

Missing env keys to introduce later (not now):

- `backend`: `DATABASE_PATH` (or `DATABASE_URL`), `CORS_ORIGIN`, optionally
  `ADMIN_USERNAME`/`ADMIN_PASSWORD_HASH`/`JWT_SECRET` once auth begins.
- `frontend`: nothing currently missing.

---

## 11. Existing dependencies and scripts

### Backend (`backend/package.json`)

Scripts: `dev` (`node --watch src/server.js`), `start`, `test` (`node --test`).
Dependencies: `better-sqlite3 ^12.2.0`, `cors ^2.8.5`, `dotenv ^16.6.1`,
`express ^5.3.0`. No devDependencies.

- `better-sqlite3` is currently **dead weight** in the dependency graph but is
  the intended persistence layer per `backend/README.md`.
- No validation library (Zod) yet — needed to stop the client/server rule
  divergence noted in §7/§8.
- No test watch script; `node --test` runs once.

### Frontend (`frontend/package.json`)

Scripts: `dev` (`vite`), `build` (`tsc --noEmit && vite build`), `lint`
(`eslint .`), `preview`.
Dependencies: `@hookform/resolvers`, `axios`, `lucide-react`, `motion`, `react`,
`react-dom`, `react-hook-form`, `react-router-dom`, `zod`.
Dev: `@tailwindcss/vite`, `@vitejs/plugin-react`, `eslint` (+ hooks, refresh,
tseslint, globals), `tailwindcss`, `typescript ~6.0.3`, `vite ^8.4.6`.

- `axios` is used only by the three files in `src/services/`.
- `zod` is used by the two forms. A shared schema with the backend would be
  possible but would require a shared workspace — not recommended for this
  iteration; mirroring the schema is simpler.
- **No `typecheck` script** separate from `build`; `build` already runs `tsc --noEmit`.

---

## 12. Startup commands — verified against config

| App      | Command                        | Verified how                                                                                  | Notes                                                           |
| -------- | ------------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Backend  | `cd backend; npm run dev`      | `node --watch src/server.js`, reads `PORT` (default 3000), `NODE_ENV` (default `development`) | Requires `backend/node_modules`. `npm install` needed first.    |
| Backend  | `cd backend; npm start`        | `node src/server.js`                                                                          | Same, no watch.                                                 |
| Backend  | `cd backend; npm test`         | `node --test`                                                                                 | Runs `test/health.test.js`; binds ephemeral port, no DB needed. |
| Frontend | `cd frontend; npm run dev`     | `vite`                                                                                        | Default Vite port **5173** (not pinned in `vite.config.ts`).    |
| Frontend | `cd frontend; npm run build`   | `tsc --noEmit && vite build`                                                                  | Type-checks first.                                              |
| Frontend | `cd frontend; npm run lint`    | `eslint .`                                                                                    | Ignores `dist`.                                                 |
| Frontend | `cd frontend; npm run preview` | `vite preview`                                                                                | Serves build output.                                            |

**Startup verification caveat (important, call this out to the user):** the
project has `package-lock.json` in both apps but I did not run `npm install`,
`npm run build`, `npm run lint`, or either dev server for this inspection task
(no features or fixes requested, no dependency changes needed). The commands
above are verified by **reading** the scripts and the code they invoke, not by
executing them. If the intent is to verify a clean start, the following sequence
should be run: `cd backend; npm install; npm test; cd ../frontend; npm install; npm run lint; npm run build`.

CDN/asset caveat for the frontend: images are loaded from `images.unsplash.com`
and `images.pexels.com`; offline builds will render broken images but the dev
server still starts.

---

## 13. Integration problems (current state)

| #   | Problem                                                                          | Where                                                    | Impact                                                                              |
| --- | -------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| I1  | **`POST /api/appointments` does not exist.**                                     | `backend/src/routes/`                                    | Appointment form always fails into the catch branch → generic error message.        |
| I2  | **`POST /api/contact` does not exist.**                                          | `backend/src/routes/`                                    | Contact form always fails into the catch branch.                                    |
| I3  | **No server-side validation.**                                                   | `backend/`                                               | Even after routes exist, malformed bodies would be stored or crash.                 |
| I4  | **No persistence layer.**                                                        | `backend/src/database/`                                  | Nothing can be stored.                                                              |
| I5  | **Contract exists only as TypeScript interfaces in the frontend service files.** | `frontend/src/services/*.ts`                             | Any frontend change silently changes the contract; no shared test.                  |
| I6  | **Slug list duplicated in data files and used as form validators.**              | `AppointmentsPage.tsx` `.refine`                         | Server must agree with these exact slug sets.                                       |
| I7  | **CORS is unrestricted.**                                                        | `app.use(cors())`                                        | Fine locally; must be narrowed for deployment.                                      |
| I8  | **No rate limiting on public write endpoints.**                                  | `backend/src/app.js`                                     | Spam vector once forms are live.                                                    |
| I9  | **No request timeout on Axios.**                                                 | `apiClient.ts`                                           | Hung backend = stuck spinner.                                                       |
| I10 | **Generic error handling erases server messages.**                               | Both form `catch` blocks                                 | Field-level server errors are invisible to users. Known; plan around it.            |
| I11 | **Timezone mismatch risk on `preferredDate`.**                                   | Client compares local date; server would compare its own | Edge case near midnight UTC.                                                        |
| I12 | **`icon: LucideIcon` is not serialisable.**                                      | `dentalServices.ts`                                      | Blocks a clean `GET /api/services` unless icon names are introduced.                |
| I13 | **`express.json()` default 100 kb limit**                                        | `app.js`                                                 | A 2,000-char message is well within it, but the limit is implicit — set explicitly. |
| I14 | **No graceful shutdown / SIGTERM handling.**                                     | `server.js`                                              | Dev-only concern today; matters with SQLite handles open.                           |

---

## 14. Duplication and unnecessary code

| Item                                                             | Location                                                 | Assessment                                                                                                            |
| ---------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Phone regex + message, email rule, name rule                     | `AppointmentsPage.tsx` L47–71 × `ContactPage.tsx` L27–46 | **Real duplication.** Untouched for now; note as candidate for a shared `lib/validation.ts` in a later task.          |
| `SelectField` component                                          | `AppointmentsPage.tsx` L89–117                           | Local-only; other selects exist as plain markup. Not duplicated, but belongs beside other `FormFields` if it spreads. |
| `clinicImage(photoId)` helper                                    | `dentalServices.ts` L41                                  | Fine; intentional.                                                                                                    |
| `timeSlots` list                                                 | `AppointmentsPage.tsx` L24                               | Unexported duplicate of "backend availability" once availability exists — currently a single source. Fine.            |
| `backend/src/database/.gitkeep`                                  | empty dir                                                | Needed only because the directory is otherwise empty. Keep until real files land.                                     |
| `frontend/src/{types,hooks,assets}/.gitkeep`                     | empty dirs                                               | Same. `types/` empty is a small smell — the shared form types still live in `services/`.                              |
| Empty `frontend/src/pages/.gitkeep`, `components/.gitkeep`, etc. | leftover placeholders                                    | Harmless; clean up only when that directory gains real files (already has).                                           |
| `README.md` last paragraph ("No clinic UI … yet")                | root `README.md` L54                                     | **Stale** — the frontend now has a full site; the backend still matches. Documentation drift, not code.               |
| Backend README vs code                                           | `backend/README.md`                                      | Accurate today ("appointment and database functionality are not part of this foundation").                            |
| `@vitejs/plugin-react` in devDependencies                        | `frontend/package.json`                                  | Necessary.                                                                                                            |
| `better-sqlite3` unused                                          | `backend/package.json`                                   | Written off until first persistence task; not dead per project intent.                                                |

No file should be deleted. The only thing worth flagging as "should change"
is the stale sentence in the root README, which is outward-facing documentation
and is out of scope for this task.

---

## 15. What I propose NOT to touch

- `AppointmentsPage.tsx` and `ContactPage.tsx` UI, validation, and copy.
- `dentalServices.ts`, `featuredDoctors.ts` data and their Lucide icon API.
- `apiClient.ts` base URL resolution and env wiring.
- Any existing test, middleware, or `app.js` ordering.
- Admin placeholder pages until auth is designed.

---

## 16. Proposed implementation order

Each step is independently deployable and keeps the backend test suite green.

### Step 1 — Persistence foundation

- Add `backend/src/database/` module wrapping `better-sqlite3`, driven by
  `config.databasePath` (`DATABASE_PATH` env, default `./data/dentalcare.sqlite`).
- Schema: `appointments`, `contact_enquiries` tables with the exact field
  names the frontend sends, plus `id`, `status`, `created_at`.
- Add a lightweight migration/initialise step invoked once at boot (idempotent).
- Extend `backend/.env.example` with `DATABASE_PATH`.
- Tests open an in-memory DB.

### Step 2 — Validation layer

- Add `zod` to backend dependencies (mirror client rules from §7/§8 verbatim).
- Add `backend/src/validation/{appointment,contact}.schema.js`.
- Add a `validate(schema)` middleware that produces `422 { error: { message, fields } }`.
- Keep the existing `error: { message }` envelope shape intact.

### Step 3 — `POST /api/appointments`

- Route, controller, repository, validated body, `201 { data: { id, status: 'requested' } }`.
- Slug validation against server-side constant lists (identical slugs to §9).
- Date validation: **date-only, `>= today` in `clinicTimezone`** constant; document
  in a comment near the validator.
- Tests: valid, missing field, invalid slug, past date, malformed JSON,
  duplicate submission (documents current behaviour rather than fixing it).

### Step 4 — `POST /api/contact`

- Same shape as Step 3.
- Tests: valid, message too short, phone invalid, missing field.

### Step 5 — Runtime hardening

- `express.json({ limit: '32kb' })` explicitly.
- Rate limit on `/api/appointments` and `/api/contact` (in-memory token bucket
  is enough for now; no new library required if kept simple).
- `CORS_ORIGIN` env read in `env.js`; default to open only in development.
- `SIGTERM`/`SIGINT` handler in `server.js` closing the HTTP server and DB.
- Note the Axios timeout is a frontend change; schedule separately.

### Step 6 — Admin API and auth (larger; separate iteration)

- Login route + password hash from env + signed session.
- `GET /api/admin/appointments`, `PATCH /api/admin/appointments/:id` (status).
- `GET /api/admin/contact-enquiries`.
- Then, and only then, replace `AdminLoginPage` / `AdminDashboardPage` stubs.

### Step 7 — (Optional, deliberately deferred) Content API

- `GET /api/services`, `GET /api/doctors` etc. Only worth it once admin can
  edit content; blocked by the `icon: LucideIcon` serialisation issue (§9.1).
- Would require a frontend refactor of the data layer; **out of scope**.

---

## 17. Questions for the user before Step 1

1. **Clinic timezone** for `preferredDate` comparison — should it be UTC, or a
   fixed IANA zone (which one)?
2. **Persistence target** — is SQLite (already installed) the intended store, or
   should I plan for a different database before writing schema?
3. **Response shape** — is `{ data: { id, status } }` acceptable as the successful
   response for the two `POST`s, given the frontend currently ignores the body?
4. **Admin scope** — is admin-driven appointment management in the near-term
   roadmap, or should Steps 1–5 ship first and Step 6 be planned separately?

None of these block Steps 1–2, and none require changing the frontend contract.
