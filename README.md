# Yogyata — modern port

A modern port of the legacy `sandeep-miriyala/yogyata` repo: an ASP.NET
WebForms + Entity Framework + SQL Server app for people applying
for reviewer roles (MD Surveyor, Physician Surveyor, Committee Reviewer,
Committee Chair, Trainee), with document uploads attached to each
application, plus a separate feedback form.

**Stack:** Next.js 16 (App Router, TypeScript) + Tailwind, a small hand-written
data layer (no ORM — see "Why no Prisma" below), bcrypt password hashing.

## What was ported vs. left out

The legacy repo's GitHub language stats (mostly JavaScript/CSS/PowerShell)
are misleading — they're dominated by **vendored third-party libraries
checked into source control** (jQuery, Modernizr, EntityFramework NuGet
packages committed into a vendored `packages/` folder, duplicated again
inside a `UPdate/Yogyata/` backup-copy folder). The actual hand-written app
is the
63 `.aspx` + 73 `.cs` + 16 `.vb` files.

**Ported** (the real, working features):
- Registration form: first/last name, role dropdown, email-availability
  check, password, file upload, submit/reset.
- File upload attached to an application (download/view, delete before
  submit) — same shape as the legacy uploaded-file table and gridview.
- Feedback form with a country dropdown.
- Admin view: list applications and feedback, delete an application.
- Reference data (roles, application statuses, countries) seeded verbatim
  from the legacy repo's own SQL seed script.

**Deliberately not ported** — these were clutter from the same old Visual
Studio solution, not part of the app itself:
- ~20 jQuery/WebForms-control demo pages (`Checkboxlist.aspx`,
  `JqueryTextboxs.aspx`, `Radiobuttonlist.aspx`, `LoginJs.aspx`, etc.) —
  scratch/learning snippets, unrelated to the registration/feedback flow.
- The `UPdate/Yogyata/` folder — a full duplicate backup of the whole
  solution at an earlier point, not a second app.
- The legacy WCF service and ASMX web service — both existed only to
  expose the same registration/check-availability logic as a service
  layer for some other caller; the REST API routes here (`/api/*`)
  replace that role directly.
- ASP.NET Membership's `Account/` pages (Login, Register, ChangePassword)
  — generic scaffolding from the Visual Studio template, not wired to the
  app's own applicant table. Real authentication (see Known
  limitations) is a clean rebuild, not a port of this scaffold.

**One real bug fixed, not carried over:** the legacy applicant table
stored `Password` as plain `varchar(max)` — visibly in the EF model,
and read back in cleartext by `GetUserDetailsByEmailId`. This port hashes
passwords with bcrypt (`lib/db.ts`, `createApplication`) and never stores
or returns the plaintext password anywhere. A second issue was caught
during my own testing of this port (not from the legacy app): the first
version of `listApplications()` used `SELECT a.*`, which leaked
`password_hash` into the `/api/applications` JSON response and the admin
page's data. Fixed to an explicit column list before shipping.

## Why no Prisma

This was built in a sandboxed environment where Prisma's engine binaries
(downloaded from `binaries.prisma.sh` at install time) were unreachable,
so I used Node 22's built-in `node:sqlite` module instead — zero native
downloads, same result for an app this size (5 tables). All queries live
in `lib/db.ts`; nothing elsewhere touches SQL directly, so swapping the
storage layer (see Deploying, below) means rewriting that one file.

## Run it

```bash
npm install
npm run dev
```

Open `http://localhost:3000` — it redirects to `/register`, same as the
legacy `Default.aspx`. Visit `/feedback` and `/admin` directly.

The SQLite file is created at `data/yogyata.db` on first run, seeded with
the roles/statuses/countries above. Delete it to start fresh.

## Deploying

This app deploys to **Vercel** like the rest of this portfolio's projects,
with two changes needed for a real (not sandbox-demo) deployment:

1. **Swap SQLite for a hosted database.** Vercel's serverless functions
   have an ephemeral filesystem — a local SQLite file won't persist
   between requests in production. Replace `lib/db.ts`'s `node:sqlite`
   calls with a Postgres client (`@vercel/postgres` + **Vercel Postgres**,
   or `pg`/`postgres` + **Neon**/**Supabase**) using the same table shapes
   defined in `lib/db.ts`'s `CREATE TABLE` statements — they're already
   close to ANSI SQL (the only SQLite-specific bits are
   `AUTOINCREMENT`/`datetime('now')`, which map directly to Postgres
   `SERIAL`/`GENERATED ALWAYS AS IDENTITY` and `now()`).
2. **Consider moving uploaded files out of the database row** (`data BLOB`
   in `uploaded_files`) and into **Vercel Blob** storage once file sizes or
   volume grow — the current approach (bytes in a DB column) is a direct,
   working equivalent of the legacy app's own `filecc` binary column, and
   is fine to ship as-is; Blob storage is the natural next step, not a
   blocker.

Then: `vercel deploy`, with `DATABASE_URL` (or your chosen client's env
vars) set in the Vercel project's environment variables.

## Known limitations (be upfront about these before real use)

- **No authentication on `/admin`.** Anyone with the URL can view
  applications/feedback and delete applications. The legacy app also
  didn't wire its Account/Login pages to this data, so this isn't a
  regression — but it's not production-ready without adding real auth
  (e.g. NextAuth, or a simple middleware-gated password) in front of
  `/admin` and its API routes.
- **No admin status-transition UI.** `app_statuses` (Submitted → Reviewers
  Assigned → Accepted/Rejected, etc.) is seeded and stored on each
  application, matching the legacy schema, but the legacy code never
  actually implemented status transitions either (only
  `AppId = 1` at insert) — so there's nothing to port yet. The schema is
  ready for an admin "change status" action as a next step.
- **10 MB upload limit**, single file per upload action (matches the
  legacy form's single `FileUpload` control; multi-file selection would be
  a small, genuine improvement, not just a port).
