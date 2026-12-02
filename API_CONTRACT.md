# Launchpad API contract (for the FastAPI backend)

The frontend calls these endpoints through `lib/api.ts`. Request and response shapes are the TypeScript types in `lib/types.ts`, using snake_case keys so they match Pydantic models directly.

## Connecting

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL`, e.g. `http://localhost:8000`.
2. Restart `npm run dev`.

While `NEXT_PUBLIC_API_URL` is empty, the app runs in **demo mode**: `lib/mock-api.ts` fakes the backend in the browser (data is kept in localStorage). Its logic is a working reference for the rules below.

## Conventions

- **Auth:** JWT bearer token. The frontend sends `Authorization: Bearer <access_token>` on every request once signed in.
- **Errors:** standard FastAPI shape, `{"detail": "message"}` or the default 422 validation list. The message is shown to the user as-is, so write it for people (e.g. `"An account with this email already exists."`).
- **401** clears the stored token and signs the user out. **403** for a wrong role or a resource owned by someone else.
- **CORS:** allow the frontend origin (e.g. `http://localhost:3000`) with the `Authorization` and `Content-Type` headers.
- **Dates:** ISO 8601 strings. `deadline` is a date only (`YYYY-MM-DD`).
- **Money:** whole numbers in `currency` (default `"GHS"`).
- **IDs:** strings (UUIDs or stringified ints both work).

## Roles

| `role`       | Who                                   |
|--------------|---------------------------------------|
| `job_seeker` | Students, graduates, job seekers      |
| `employer`   | A company account that posts jobs     |

Each employer user belongs to one company (`user.company_id`). Registering as an employer creates that company.

## Endpoints

### Auth & account (passwordless: email one-time codes)

There are no passwords. Users prove they own their email by entering a 6-digit code sent to it.

| Method | Path               | Who       | Body                    | Returns        |
|--------|--------------------|-----------|-------------------------|----------------|
| POST   | `/auth/register`   | public    | `RegisterInput` (no password) | `OtpChallenge` |
| POST   | `/auth/otp/request`| public    | `{ email }`             | `OtpChallenge` |
| POST   | `/auth/otp/verify` | public    | `{ email, code }`       | `AuthResponse` |
| GET    | `/auth/me`         | signed in | none                    | `User`         |
| PATCH  | `/users/me`        | signed in | `{ full_name?, phone?, profile?: Partial<SeekerProfile> }` | `User` |

- `OtpChallenge = { email, expires_in, resend_in }`: seconds until the code expires and until another can be sent. (`dev_code` exists only in demo mode. **Never return the code from the real API.**)
- `AuthResponse = { access_token, token_type: "bearer", user: User }`.

**Flows**
- **Sign up:** `POST /auth/register` creates the account as *unverified* (and the company, for employers), then emails a code. `POST /auth/otp/verify` marks the email verified and returns a token.
- **Sign in:** `POST /auth/otp/request` emails a code to an existing account (404 if there is none), then `POST /auth/otp/verify`.
- **Resend:** the frontend calls `POST /auth/otp/request` again, for both flows.

**Rules** (the demo backend in `lib/mock-api.ts` follows these):
- Codes are 6 random digits, **expire after 10 minutes** and **work once**. Store a hash, not the plain code.
- **At most 5 wrong attempts** per code, then the user must request a new one.
- **At most one code every 30 seconds** per email (429 with a "please wait" message). Add a per-IP limit too.
- Requesting a new code replaces the old one.
- `register` with an email that's already **verified** → 400 "An account with this email already exists. Sign in instead."
- `register` with an email that's registered but **never verified** → replace the pending account with the new details and send a fresh code (the frontend's "Use a different email" relies on this).
- Unverified accounts can't get a token. Optionally delete ones not verified within 24 hours.
- Error messages are shown to users as-is: e.g. "That code isn't right. 3 tries left.", "That code has expired. Request a new one."

### Jobs

| Method | Path          | Who                 | Body / query     | Returns          |
|--------|---------------|---------------------|------------------|------------------|
| GET    | `/jobs`       | public              | query: `JobFilters` | `Paginated<Job>` |
| GET    | `/jobs/{id}`  | public*             | none             | `Job`            |
| POST   | `/jobs`       | employer            | `JobInput`       | `Job`            |
| PATCH  | `/jobs/{id}`  | owning employer     | `Partial<JobInput>` | `Job`         |
| DELETE | `/jobs/{id}`  | owning employer     | none             | 204              |

`GET /jobs` query params: `q` (searches title, description, category, company name, skills), `location`, `job_type`, `category`, `experience_level`, `work_mode`, `page` (1-based), `page_size`. Return only `status == "open"` jobs, newest first. `location=remote` should also match `work_mode == "Remote"`.

\* `GET /jobs/{id}` must also return `draft` and `closed` jobs to the employer who owns them (used by the edit and applicants pages). For everyone else it can return open and closed jobs, so old links still work; the page shows "no longer accepting applications".

Each `Job` embeds its `company` object.

### Applications

| Method | Path                          | Who             | Body                      | Returns         |
|--------|-------------------------------|-----------------|---------------------------|-----------------|
| POST   | `/jobs/{id}/applications`     | job_seeker      | `{ cover_letter, resume_url }` | `Application` |
| GET    | `/applications/me`            | job_seeker      | none                      | `Application[]` |
| DELETE | `/applications/{id}`          | the applicant   | none                      | 204 (set status to `withdrawn`) |
| GET    | `/jobs/{id}/applications`     | owning employer | none                      | `Application[]` (with `applicant`) |
| PATCH  | `/applications/{id}`          | owning employer | `{ status }`              | `Application`   |

Rules:
- One active application per seeker per job (400 if one already exists and isn't withdrawn).
- Only `open` jobs accept applications.
- Employers don't see withdrawn applications.
- Employer endpoints include `applicant: { id, full_name, email, phone, profile }`.
- `status` flow: `submitted → reviewing → shortlisted → interview → offered`, or `rejected` at any point. Only the applicant can set `withdrawn`.

### Resume builder (job seekers)

| Method | Path           | Body     | Returns |
|--------|----------------|----------|---------|
| GET    | `/resumes/me`  | none     | `Resume`, or **404** if they haven't saved one yet |
| PUT    | `/resumes/me`  | `Resume` | `Resume` (server sets `updated_at`) |

One resume per job seeker. `Resume` is in `lib/types.ts`: contact details, summary, and lists of experience, education, projects, skills, certifications, languages and references. Each list item has a client-generated `id`. Store it as one JSON column; the backend doesn't need to understand the inside.

**Applying with it:** `POST /jobs/{id}/applications` accepts `attach_resume: true`. Then:
- copy the seeker's current resume into the application (`application.resume`), so later edits don't change what the employer received;
- 400 if they have no saved resume;
- `resume_url` may be empty when `attach_resume` is true; otherwise it's required (422).

Every `Application` response includes `resume: Resume | null`.

PDFs are made in the browser (print → Save as PDF), so no server-side PDF generation is needed.

### Saved jobs (job seekers)

| Method | Path                     | Returns  |
|--------|--------------------------|----------|
| GET    | `/saved-jobs`            | `Job[]`  |
| POST   | `/saved-jobs/{job_id}`   | 204      |
| DELETE | `/saved-jobs/{job_id}`   | 204      |

### Employer

| Method | Path              | Returns          |
|--------|-------------------|------------------|
| GET    | `/employer/jobs`  | `Job[]`, all statuses, each with `applicant_count` |
| GET    | `/employer/stats` | `EmployerStats`: `{ open_jobs, total_applicants, new_this_week, shortlisted }` |
| GET    | `/companies/me`   | `Company`        |
| PATCH  | `/companies/me`   | `Company` (body: `Partial<Company>` without `id`) |

`shortlisted` in stats counts applications at `shortlisted`, `interview` or `offered`.

## Not built yet (frontend ready to extend)

- **File uploads:** CVs and logos are links for now (`resume_url`, `logo_initials`/`logo_color`). Add `POST /uploads` and swap the URL inputs for file pickers.
- **Multiple recruiters per company:** the data model allows it (`company_id` on users). It needs an invite endpoint and a team page.
- **Admin moderation** of companies and job posts.
