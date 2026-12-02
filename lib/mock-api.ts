import type { Api } from "./api";
import { ApiError, tokenStore } from "./client-core";
import { blankProfile, createSeedDb, type MockApplication, type MockDb, type MockJob, type MockUser } from "./mock-data";
import type { Application, Company, Job, User } from "./types";

// A browser-only stand-in for the FastAPI backend. Data is kept in localStorage
// so jobs you post and applications you send survive a page refresh.

// v2: accounts sign in with emailed codes instead of passwords.
const DB_KEY = "launchpad_mock_db_v2";
let memoryDb: MockDb | null = null;

function load(): MockDb {
  if (memoryDb) return memoryDb;
  try {
    const raw = localStorage.getItem(DB_KEY);
    memoryDb = raw ? (JSON.parse(raw) as MockDb) : createSeedDb();
  } catch {
    memoryDb = createSeedDb();
  }
  return memoryDb;
}

function save(db: MockDb) {
  memoryDb = db;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {}
}

/** Clears everything the mock backend stored and restores the sample data. */
export function resetMockDb() {
  memoryDb = null;
  try {
    localStorage.removeItem(DB_KEY);
  } catch {}
}

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();

function publicUser(user: MockUser): User {
  const { email_verified: _verified, ...rest } = user;
  void _verified;
  return structuredClone(rest);
}

// One-time code rules. The real backend should use the same numbers.
const OTP_TTL_SECONDS = 10 * 60;
const OTP_RESEND_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;

function findByEmail(db: MockDb, email: string) {
  const wanted = email.trim().toLowerCase();
  return db.users.find((candidate) => candidate.email.toLowerCase() === wanted);
}

/** Stops anyone triggering a flood of code emails to one address. */
function assertCanSend(db: MockDb, email: string) {
  const existing = db.otps?.[email.toLowerCase()];
  const waited = existing ? (Date.now() - existing.sent_at) / 1000 : Infinity;
  if (waited < OTP_RESEND_SECONDS) {
    throw new ApiError(429, `Please wait ${Math.ceil(OTP_RESEND_SECONDS - waited)} seconds before requesting another code.`);
  }
}

function issueCode(db: MockDb, email: string) {
  const key = email.toLowerCase();
  assertCanSend(db, key);
  db.otps ??= {};
  const code = String(Math.floor(100000 + Math.random() * 900000));
  db.otps[key] = { code, sent_at: Date.now(), expires_at: Date.now() + OTP_TTL_SECONDS * 1000, attempts: 0 };
  save(db);
  return { email: key, expires_in: OTP_TTL_SECONDS, resend_in: OTP_RESEND_SECONDS, dev_code: code };
}

function currentUser(db: MockDb): MockUser {
  const token = tokenStore.get();
  const user = token ? db.users.find((candidate) => `mock-token-${candidate.id}` === token) : undefined;
  if (!user) throw new ApiError(401, "Please sign in to continue.");
  return user;
}

function requireRole(db: MockDb, role: User["role"]) {
  const user = currentUser(db);
  if (user.role !== role) throw new ApiError(403, "You don't have access to this.");
  return user;
}

function companyOf(db: MockDb, id: string): Company {
  const company = db.companies.find((candidate) => candidate.id === id);
  if (!company) throw new ApiError(404, "Company not found.");
  return company;
}

function toJob(db: MockDb, job: MockJob, withCount = false): Job {
  const { company_id, ...rest } = job;
  const result: Job = { ...structuredClone(rest), company: structuredClone(companyOf(db, company_id)) };
  if (withCount) {
    result.applicant_count = db.applications.filter(
      (application) => application.job_id === job.id && application.status !== "withdrawn",
    ).length;
  }
  return result;
}

function toApplication(db: MockDb, application: MockApplication, withApplicant = false): Application {
  const job = db.jobs.find((candidate) => candidate.id === application.job_id)!;
  const { job_id: _jobId, applicant_id, ...rest } = application;
  void _jobId;
  const result: Application = { ...structuredClone(rest), resume: structuredClone(rest.resume ?? null), job: toJob(db, job) };
  if (withApplicant) {
    const applicant = db.users.find((candidate) => candidate.id === applicant_id)!;
    result.applicant = {
      id: applicant.id,
      full_name: applicant.full_name,
      email: applicant.email,
      phone: applicant.phone,
      profile: structuredClone(applicant.profile),
    };
  }
  return result;
}

function ownedJob(db: MockDb, jobId: string) {
  const user = requireRole(db, "employer");
  const job = db.jobs.find((candidate) => candidate.id === jobId);
  if (!job) throw new ApiError(404, "Job not found.");
  if (job.company_id !== user.company_id) throw new ApiError(403, "You can only manage your own company's jobs.");
  return job;
}

function signIn(user: MockUser) {
  return { access_token: `mock-token-${user.id}`, token_type: "bearer" as const, user: publicUser(user) };
}

export const mockApi: Api = {
  auth: {
    async requestCode(email) {
      await delay();
      const db = load();
      const user = findByEmail(db, email);
      if (!user) throw new ApiError(404, "We couldn't find an account with that email. Check it, or create an account.");
      return issueCode(db, user.email);
    },
    async register(input) {
      await delay();
      const db = load();
      const email = input.email.trim().toLowerCase();
      const existing = findByEmail(db, email);
      if (existing?.email_verified) {
        throw new ApiError(400, "An account with this email already exists. Sign in instead.");
      }
      if (input.role === "employer" && !input.company_name?.trim()) {
        throw new ApiError(422, "Company name is required for employer accounts.");
      }
      assertCanSend(db, email);
      // Someone who signed up but never entered the code can start again with new details.
      if (existing) {
        db.users = db.users.filter((candidate) => candidate !== existing);
        if (existing.company_id) db.companies = db.companies.filter((company) => company.id !== existing.company_id);
      }
      let companyId: string | null = null;
      if (input.role === "employer") {
        const name = input.company_name!.trim();
        companyId = newId("c");
        db.companies.push({
          id: companyId,
          name,
          logo_initials: name.slice(0, 1).toUpperCase(),
          logo_color: "#1d3557",
          industry: "",
          size: "",
          location: "",
          website: "",
          description: "",
        });
      }
      db.users.push({
        id: newId("u"),
        email,
        email_verified: false,
        full_name: input.full_name.trim(),
        role: input.role,
        phone: input.phone?.trim() || null,
        created_at: now(),
        company_id: companyId,
        profile: input.role === "job_seeker" ? blankProfile() : null,
      });
      return issueCode(db, email);
    },
    async verifyCode(email, code) {
      await delay();
      const db = load();
      const key = email.trim().toLowerCase();
      const pending = db.otps?.[key];
      const user = findByEmail(db, key);
      if (!pending || !user) throw new ApiError(400, "That code has expired. Request a new one.");
      if (Date.now() > pending.expires_at) {
        delete db.otps![key];
        save(db);
        throw new ApiError(400, "That code has expired. Request a new one.");
      }
      if (pending.attempts >= OTP_MAX_ATTEMPTS) {
        throw new ApiError(429, "Too many incorrect attempts. Request a new code.");
      }
      if (pending.code !== code.trim()) {
        pending.attempts += 1;
        save(db);
        const left = OTP_MAX_ATTEMPTS - pending.attempts;
        throw new ApiError(400, left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many incorrect attempts. Request a new code.");
      }
      delete db.otps![key];
      user.email_verified = true;
      save(db);
      return signIn(user);
    },
    async me() {
      await delay(120);
      return publicUser(currentUser(load()));
    },
    async updateMe(input) {
      await delay();
      const db = load();
      const user = currentUser(db);
      if (input.full_name !== undefined) user.full_name = input.full_name;
      if (input.phone !== undefined) user.phone = input.phone;
      if (input.profile && user.role === "job_seeker") {
        user.profile = { ...(user.profile ?? blankProfile()), ...input.profile };
      }
      save(db);
      return publicUser(user);
    },
  },

  jobs: {
    async list(filters = {}) {
      await delay();
      const db = load();
      const q = filters.q?.trim().toLowerCase();
      const location = filters.location?.trim().toLowerCase();
      let items = db.jobs.filter((job) => job.status === "open");
      if (q) {
        items = items.filter((job) => {
          const company = companyOf(db, job.company_id);
          return [job.title, job.description, job.category, company.name, ...job.skills]
            .join(" ")
            .toLowerCase()
            .includes(q);
        });
      }
      if (location) {
        items = items.filter(
          (job) =>
            job.location.toLowerCase().includes(location) ||
            (location === "remote" && job.work_mode === "Remote"),
        );
      }
      if (filters.job_type) items = items.filter((job) => job.job_type === filters.job_type);
      if (filters.category) items = items.filter((job) => job.category === filters.category);
      if (filters.experience_level) items = items.filter((job) => job.experience_level === filters.experience_level);
      if (filters.work_mode) items = items.filter((job) => job.work_mode === filters.work_mode);
      items.sort((a, b) => b.created_at.localeCompare(a.created_at));

      const page = Math.max(1, filters.page ?? 1);
      const pageSize = filters.page_size ?? 10;
      return {
        items: items.slice((page - 1) * pageSize, page * pageSize).map((job) => toJob(db, job)),
        total: items.length,
        page,
        page_size: pageSize,
      };
    },
    async get(id) {
      await delay(150);
      const db = load();
      const job = db.jobs.find((candidate) => candidate.id === id);
      if (!job) throw new ApiError(404, "This job doesn't exist or has been removed.");
      return toJob(db, job);
    },
    async create(input) {
      await delay();
      const db = load();
      const user = requireRole(db, "employer");
      const job: MockJob = { ...input, currency: input.currency ?? "GHS", id: newId("j"), company_id: user.company_id!, created_at: now() };
      db.jobs.push(job);
      save(db);
      return toJob(db, job, true);
    },
    async update(id, input) {
      await delay();
      const db = load();
      const job = ownedJob(db, id);
      Object.assign(job, input);
      save(db);
      return toJob(db, job, true);
    },
    async remove(id) {
      await delay();
      const db = load();
      ownedJob(db, id);
      db.jobs = db.jobs.filter((job) => job.id !== id);
      db.applications = db.applications.filter((application) => application.job_id !== id);
      save(db);
    },
  },

  applications: {
    async apply(jobId, input) {
      await delay();
      const db = load();
      const user = requireRole(db, "job_seeker");
      const job = db.jobs.find((candidate) => candidate.id === jobId);
      if (!job || job.status !== "open") throw new ApiError(400, "This job is no longer accepting applications.");
      const existing = db.applications.find(
        (application) => application.job_id === jobId && application.applicant_id === user.id,
      );
      if (existing && existing.status !== "withdrawn") throw new ApiError(400, "You have already applied for this job.");
      const builtResume = db.resumes?.[user.id];
      if (input.attach_resume && !builtResume) {
        throw new ApiError(400, "You haven't built a resume yet. Build one or add a link to your CV.");
      }
      if (!input.attach_resume && !input.resume_url.trim()) {
        throw new ApiError(422, "Add a link to your CV or attach your Launchpad resume.");
      }
      const application: MockApplication = {
        id: newId("a"),
        job_id: jobId,
        applicant_id: user.id,
        status: "submitted",
        cover_letter: input.cover_letter,
        resume_url: input.resume_url,
        // A snapshot, so later edits to the resume don't change what the employer received.
        resume: input.attach_resume ? structuredClone(builtResume!) : null,
        created_at: now(),
        updated_at: now(),
      };
      db.applications = db.applications.filter((candidate) => candidate !== existing);
      db.applications.push(application);
      save(db);
      return toApplication(db, application);
    },
    async mine() {
      await delay();
      const db = load();
      const user = requireRole(db, "job_seeker");
      return db.applications
        .filter((application) => application.applicant_id === user.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((application) => toApplication(db, application));
    },
    async withdraw(id) {
      await delay();
      const db = load();
      const user = requireRole(db, "job_seeker");
      const application = db.applications.find((candidate) => candidate.id === id && candidate.applicant_id === user.id);
      if (!application) throw new ApiError(404, "Application not found.");
      application.status = "withdrawn";
      application.updated_at = now();
      save(db);
    },
    async forJob(jobId) {
      await delay();
      const db = load();
      ownedJob(db, jobId);
      return db.applications
        .filter((application) => application.job_id === jobId && application.status !== "withdrawn")
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((application) => toApplication(db, application, true));
    },
    async setStatus(id, status) {
      await delay(150);
      const db = load();
      const application = db.applications.find((candidate) => candidate.id === id);
      if (!application) throw new ApiError(404, "Application not found.");
      ownedJob(db, application.job_id);
      application.status = status;
      application.updated_at = now();
      save(db);
      return toApplication(db, application, true);
    },
  },

  resume: {
    async get() {
      await delay(150);
      const db = load();
      const user = requireRole(db, "job_seeker");
      return structuredClone(db.resumes?.[user.id] ?? null);
    },
    async save(resume) {
      await delay(200);
      const db = load();
      const user = requireRole(db, "job_seeker");
      db.resumes ??= {};
      db.resumes[user.id] = { ...structuredClone(resume), updated_at: now() };
      save(db);
      return structuredClone(db.resumes[user.id]!);
    },
  },

  saved: {
    async list() {
      await delay();
      const db = load();
      const user = requireRole(db, "job_seeker");
      return (db.saved[user.id] ?? [])
        .map((jobId) => db.jobs.find((job) => job.id === jobId))
        .filter((job): job is MockJob => Boolean(job))
        .map((job) => toJob(db, job));
    },
    async add(jobId) {
      await delay(100);
      const db = load();
      const user = requireRole(db, "job_seeker");
      const list = db.saved[user.id] ?? [];
      if (!list.includes(jobId)) db.saved[user.id] = [jobId, ...list];
      save(db);
    },
    async remove(jobId) {
      await delay(100);
      const db = load();
      const user = requireRole(db, "job_seeker");
      db.saved[user.id] = (db.saved[user.id] ?? []).filter((id) => id !== jobId);
      save(db);
    },
  },

  employer: {
    async jobs() {
      await delay();
      const db = load();
      const user = requireRole(db, "employer");
      return db.jobs
        .filter((job) => job.company_id === user.company_id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((job) => toJob(db, job, true));
    },
    async stats() {
      await delay();
      const db = load();
      const user = requireRole(db, "employer");
      const jobIds = new Set(db.jobs.filter((job) => job.company_id === user.company_id).map((job) => job.id));
      const applications = db.applications.filter(
        (application) => jobIds.has(application.job_id) && application.status !== "withdrawn",
      );
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      return {
        open_jobs: db.jobs.filter((job) => job.company_id === user.company_id && job.status === "open").length,
        total_applicants: applications.length,
        new_this_week: applications.filter((application) => new Date(application.created_at).getTime() > weekAgo).length,
        shortlisted: applications.filter((application) =>
          ["shortlisted", "interview", "offered"].includes(application.status),
        ).length,
      };
    },
    async company() {
      await delay();
      const db = load();
      const user = requireRole(db, "employer");
      return structuredClone(companyOf(db, user.company_id!));
    },
    async updateCompany(input) {
      await delay();
      const db = load();
      const user = requireRole(db, "employer");
      const company = companyOf(db, user.company_id!);
      Object.assign(company, input);
      save(db);
      return structuredClone(company);
    },
  },
};
