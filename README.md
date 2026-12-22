Yogyata
=======

ASP.NET WebForms + Entity Framework + SQL Server application (Visual
Studio 2010, .NET Framework 4, "Web Site" project type — no `.sln`/`.csproj`;
ASP.NET compiles the site from source at runtime) for people applying for
reviewer roles (MD Surveyor, Physician Surveyor, Committee Reviewer,
Committee Chair, Trainee), with document uploads attached to each
application, plus a separate feedback form.

## Entry point

`Default.aspx` redirects to `Yogyata/Forms/RegistrationForm.aspx` — that
registration form is the real home page of the site.

## What's in this branch

This branch renames every legacy internal reference to "Yogyata" —
folder names, class names, namespaces, the Entity Framework model, and
the SQL connection string — so the codebase is consistently named
throughout. Specifically:

- The top-level project folder (and everything under it: `Forms/`,
  `WebuserControllers/`, `FormsUsing WebuserControllers/`) is now
  `Yogyata/`.
- The WCF service and web service files are now `YogyataWCF.svc` and
  `YogyataWebservices.asmx`/`.cs`.
- `App_Code/Yogyata.edmx`, including its internal SSDL/CSDL/MSL
  namespaces (`YogyataModel`) and `EntityContainer Name="YogyataEntities"`.
- `Web.config`'s connection string updated to match: the connection name,
  the `metadata=res://*/App_Code.Yogyata.csdl|...` resource paths, and
  `initial catalog=Yogyata` (the database name — rename the actual SQL
  Server database to `Yogyata` too, or edit this back, before first run).
- `App_Code/YogyataUtil.cs`, and every call site (`new YogyataEntities()`,
  `using YogyataModel;`, etc.) across every `.aspx.cs`/`.cs` file in the
  project.
- `Yogyata/SqlQueries.txt` (also fixed the filename typo), with
  `USE Yogyata` at the top — run this script against a database named
  `Yogyata` to seed roles, statuses, and sample applicants.

**One deliberate exception:** one existing compiled class library folder
(with its own `.sln`, compiled into a `.dll` under `Bin/`) is left
completely untouched — folder name, namespace, and DLL filename all
unchanged. Renaming it would require rebuilding that binary, which
wasn't done here. Its only call site, `Yogyata/AddUsingDll.aspx.cs` (a
trivial add-two-numbers demo page), still correctly references it by
its original, pre-existing name.

**One pre-existing issue, not introduced by this rename:**
`YogyataWCF.svc` points at `~/App_Code/YogyataWCF.cs` — that code-behind
file has never existed in this repo, so this WCF service was already
broken before the rename.

## New pages added

Both added under `Yogyata/Forms/`, following the project's existing
`Yogyata_Forms_PageName` class-naming convention:

- **`TeluguMessageForm.aspx`** — a short Telugu message submitted to a
  text file. Fixed two bugs from the original draft: the code read and
  cleared the `RequiredFieldValidator`'s `.Text` instead of the actual
  `TextBox`'s, and the markup's `OnClick` handler name didn't match any
  method in the code-behind (wouldn't have compiled). Writes to the
  project's existing `~/Uploads/data.txt` rather than a new, differently
  cased folder.
- **`Dropdownlist.aspx`** — fills a dropdown with A–Z from their ASCII
  codes (65–90). Fixed a syntax error (`list = .Add(...)`, missing the
  list reference) and a control-ID mismatch between the markup and the
  code-behind (also wouldn't have compiled). Swapped the old `ArrayList`
  for a type-safe `List<string>`. Reference: http://www.ascii.cl/

## Known limitations (pre-existing, not introduced here)

- Most exception handlers swallow errors silently (`catch (Exception) { }`)
  — present throughout the original codebase, not something this branch
  changes.
- `Account/`'s ASP.NET Membership pages (Login, Register, ChangePassword)
  are generic Visual Studio scaffolding, never wired to this app's own
  applicant table.
- The legacy `Password` column (and the new `TeluguMessageForm`'s own file
  write) store/handle data as plain text — no encryption/hashing anywhere
  in this stack. See the separate Next.js port (`yogyata-modern`) for a
  modern equivalent with bcrypt password hashing.
