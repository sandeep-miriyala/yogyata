/**
 * lib/db.ts
 *
 * The data layer for the modern port of the legacy Yogyata app
 * (an application + file-upload system for people applying for reviewer
 * roles).
 *
 * Dev/demo storage: Node's built-in `node:sqlite` (zero native deps to
 * install -- no download, no build step). Every query lives in this one
 * file, so swapping to a hosted Postgres for real deployment (see
 * README.md -> Deploying) means rewriting this file only; nothing in
 * app/ or the API routes needs to change, since they only call the
 * functions exported here.
 *
 * The schema mirrors the original SQL Server tables found in the legacy
 * repo's SQL script and its Entity Framework model:
 * UpcomingRole -> Role, UpcomingAppstatus -> AppStatus, UpcmomingSurveyor
 * -> Application, UploadFile -> UploadedFile, FeedBackForm -> Feedback,
 * Country -> Country. Names are modernized; the shape is the same.
 */

import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";

const DB_PATH = process.env.SQLITE_PATH || path.join(process.cwd(), "data", "yogyata.db");
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

// One shared connection per server process (Next.js dev server reloads this
// module on hot-reload, so guard with a global the way Prisma's own docs do).
const globalForDb = globalThis as unknown as { __yogyataDb?: DatabaseSync };
export const db = globalForDb.__yogyataDb ?? new DatabaseSync(DB_PATH);
globalForDb.__yogyataDb = db;

// Next.js's build-time "Collecting page data" step imports every route
// module in several parallel worker processes, each of which opens its own
// connection to this same file and tries to run the schema migration below
// at the same time. Without this, SQLite throws "database is locked"
// instead of waiting -- WAL mode + a busy timeout make the losing
// connection(s) wait their turn instead of failing immediately.
db.exec("PRAGMA busy_timeout = 5000;");
db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS app_statuses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS countries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    status_id INTEGER NOT NULL REFERENCES app_statuses(id),
    app_version TEXT NOT NULL DEFAULT '1.0',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS uploaded_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE,
    guid TEXT NOT NULL,
    filename TEXT NOT NULL,
    ext TEXT,
    mime_type TEXT,
    size INTEGER NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    country_code TEXT,
    comments TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// --- Seed reference data (idempotent) -------------------------------------
// 3 applicant-facing roles (the legacy repo's seed script had 7, none of
// which map to real access-control roles in this port).

const ROLE_NAMES = ["Employee", "Supplier", "Admin"];

const STATUS_NAMES = [
  "Application Submited",
  "Application Accepted",
  "Application Resubmitted",
  "Reviewers Assigned",
  "Rev-1 Submitted",
  "Rev-2 Report Submitted",
  "Rev subm Reported",
  "User Created",
  "Assign Chair",
  "Application Rejceted",
];

const COUNTRIES: Array<[string, string]> = [
  ["IN", "India"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["AE", "United Arab Emirates"],
  ["AU", "Australia"],
  ["CA", "Canada"],
  ["SG", "Singapore"],
];

function seedOnce() {
  const insertRole = db.prepare("INSERT OR IGNORE INTO roles (name) VALUES (?)");
  for (const name of ROLE_NAMES) insertRole.run(name);

  const insertStatus = db.prepare("INSERT OR IGNORE INTO app_statuses (name) VALUES (?)");
  for (const name of STATUS_NAMES) insertStatus.run(name);

  const insertCountry = db.prepare("INSERT OR IGNORE INTO countries (code, name) VALUES (?, ?)");
  for (const [code, name] of COUNTRIES) insertCountry.run(code, name);
}
seedOnce();

// --- Types ------------------------------------------------------------------

export interface Role {
  id: number;
  name: string;
}

export interface AppStatus {
  id: number;
  name: string;
}

export interface Country {
  id: number;
  code: string;
  name: string;
}

export interface ApplicationRow {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role_id: number;
  status_id: number;
  app_version: string;
  created_at: string;
  role_name?: string;
  status_name?: string;
}

export interface FeedbackRow {
  id: number;
  first_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  country_code: string | null;
  comments: string;
  created_at: string;
}

// --- Reference data ----------------------------------------------------------

export function listRoles(): Role[] {
  return db.prepare("SELECT id, name FROM roles ORDER BY id").all() as unknown as Role[];
}

export function listCountries(): Country[] {
  return db.prepare("SELECT id, code, name FROM countries ORDER BY name").all() as unknown as Country[];
}

function defaultStatusId(): number {
  const row = db
    .prepare("SELECT id FROM app_statuses WHERE name = ?")
    .get("Application Submited") as { id: number } | undefined;
  return row?.id ?? 1;
}

// --- Email availability ------------------------------------------------------

export function isEmailTaken(email: string): boolean {
  const row = db
    .prepare("SELECT 1 FROM applications WHERE email = ? COLLATE NOCASE")
    .get(email.trim());
  return !!row;
}

// --- Pending (not-yet-submitted) file uploads --------------------------------
// Mirrors the legacy app's session-held upload list: a file can be uploaded
// before the rest of the form is submitted, then attached once the
// application itself is created.

export function savePendingUpload(input: {
  guid: string;
  filename: string;
  ext: string;
  mimeType: string;
  size: number;
  data: Buffer;
}): number {
  const result = db
    .prepare(
      `INSERT INTO uploaded_files (application_id, guid, filename, ext, mime_type, size, data)
       VALUES (NULL, ?, ?, ?, ?, ?, ?)`
    )
    .run(input.guid, input.filename, input.ext, input.mimeType, input.size, input.data);
  return Number(result.lastInsertRowid);
}

export function getUpload(id: number) {
  return db.prepare("SELECT * FROM uploaded_files WHERE id = ?").get(id) as
    | {
        id: number;
        application_id: number | null;
        guid: string;
        filename: string;
        ext: string | null;
        mime_type: string | null;
        size: number;
        data: Uint8Array;
      }
    | undefined;
}

export function deletePendingUpload(id: number): void {
  db.prepare("DELETE FROM uploaded_files WHERE id = ? AND application_id IS NULL").run(id);
}

export function listFilesForApplication(applicationId: number) {
  return db
    .prepare("SELECT id, filename, ext, mime_type, size FROM uploaded_files WHERE application_id = ?")
    .all(applicationId);
}

// --- Applications -------------------------------------------------------------

export function createApplication(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: number;
  pendingFileIds: number[];
}): { id: number } {
  if (isEmailTaken(input.email)) {
    throw new Error("EMAIL_TAKEN");
  }
  const passwordHash = bcrypt.hashSync(input.password, 10);
  const result = db
    .prepare(
      `INSERT INTO applications (first_name, last_name, email, password_hash, role_id, status_id, app_version)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.firstName.trim(),
      input.lastName.trim(),
      input.email.trim(),
      passwordHash,
      input.roleId,
      defaultStatusId(),
      "2.3" // kept from the legacy code's hardcoded AppVersion = 2.3
    );
  const applicationId = Number(result.lastInsertRowid);

  const attach = db.prepare("UPDATE uploaded_files SET application_id = ? WHERE id = ? AND application_id IS NULL");
  for (const fileId of input.pendingFileIds) {
    attach.run(applicationId, fileId);
  }

  return { id: applicationId };
}

export function listApplications(): ApplicationRow[] {
  // Explicit column list -- never password_hash. `a.*` here would leak it
  // straight into the admin page's and API's JSON; caught by testing the
  // actual endpoint output, not just reading the code.
  return db
    .prepare(
      `SELECT a.id, a.first_name, a.last_name, a.email, a.role_id, a.status_id,
              a.app_version, a.created_at, a.updated_at,
              r.name AS role_name, s.name AS status_name
       FROM applications a
       JOIN roles r ON r.id = a.role_id
       JOIN app_statuses s ON s.id = a.status_id
       ORDER BY a.created_at DESC`
    )
    .all() as unknown as ApplicationRow[];
}

export function deleteApplication(id: number): void {
  db.prepare("DELETE FROM applications WHERE id = ?").run(id);
}

// --- Feedback -------------------------------------------------------------------

export function createFeedback(input: {
  firstName: string;
  email: string;
  phone: string;
  address: string;
  countryCode: string;
  comments: string;
}): { id: number } {
  const result = db
    .prepare(
      `INSERT INTO feedback (first_name, email, phone, address, country_code, comments)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(input.firstName.trim(), input.email.trim(), input.phone, input.address, input.countryCode, input.comments.trim());
  return { id: Number(result.lastInsertRowid) };
}

export function listFeedback(): FeedbackRow[] {
  return db.prepare("SELECT * FROM feedback ORDER BY created_at DESC").all() as unknown as FeedbackRow[];
}
