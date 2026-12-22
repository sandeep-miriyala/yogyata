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

Two things are deployed, on purpose, to two different places — GitHub
Pages cannot run a server at all (no API routes, no database), so the
actual working app has to live somewhere that can.

### The real app → Fly.io, via GitHub Actions

`Dockerfile` + `fly.toml` + `.github/workflows/fly-deploy.yml` deploy the
full app (registration, uploads, feedback, admin) on every push to the
`yogyata-modern` branch. Fly's free tier includes a **persistent volume**,
so the SQLite file in `lib/db.ts` keeps working as-is — no database swap
needed, unlike Vercel/Render/Netlify, whose serverless functions have an
ephemeral filesystem that would silently drop the file between requests.

I built and ran the standalone production server in this exact runtime
layout (verified `output: "standalone"` in `next.config.ts` actually
produces a working `server.js`, and smoke-tested the full
register → upload → list → admin flow against it) — the one part I
could *not* verify here is the container build itself: this sandbox's
network allowlist blocks pulling `node:22-slim` from Docker Hub, so the
`Dockerfile` itself is untested end-to-end. If `docker build .` fails on
your machine, it's most likely a base-image tag issue, not the
application code — that part is proven working.

One-time setup (needs your own Fly.io account — I have no credentials for
it):

```bash
# Install flyctl, then:
fly auth login
fly launch --no-deploy --copy-config --name yogyata   # creates the app, uses fly.toml as-is
fly volumes create yogyata_data --size 1 --region bom  # the persistent disk fly.toml mounts

# Create a deploy token and add it as a GitHub Actions secret:
fly tokens create deploy
# Repo -> Settings -> Secrets and variables -> Actions -> New repository secret
# Name: FLY_API_TOKEN, Value: <the token just printed>
```

After that, every push to `yogyata-modern` deploys automatically. Manual
deploy: `fly deploy`.

### A static landing page → GitHub Pages, via GitHub Actions

`pages/index.html` + `.github/workflows/pages-deploy.yml` publish a plain
static page — no registration logic, just an explanation and a link to
the real app on Fly.io — to `https://sandeep-miriyala.github.io/yogyata/`
(GitHub always derives the Pages URL from the exact repository name;
rename the repo if you want a different path in that URL).

One-time setup: repo **Settings → Pages → Build and deployment → Source:
"GitHub Actions"**. After that, every push to `yogyata-modern` that
touches `pages/` redeploys it.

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
