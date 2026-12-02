import type {
  Application,
  ApplicationInput,
  ApplicationStatus,
  AuthResponse,
  Company,
  EmployerStats,
  Job,
  JobFilters,
  JobInput,
  OtpChallenge,
  Paginated,
  RegisterInput,
  Resume,
  SeekerProfile,
  User,
} from "./types";
import { mockApi } from "./mock-api";
import { ApiError, tokenStore } from "./client-core";

/**
 * Every call the frontend makes. `httpApi` sends these to FastAPI; `mockApi`
 * fakes them in the browser so the UI works before the backend is ready.
 * See API_CONTRACT.md for the endpoints the backend needs to implement.
 */
export interface Api {
  auth: {
    /** Emails a sign-in code to an existing account. */
    requestCode(email: string): Promise<OtpChallenge>;
    /** Creates an unverified account and emails a code to confirm the address. */
    register(input: RegisterInput): Promise<OtpChallenge>;
    /** Checks the code; on success the email is verified and the user is signed in. */
    verifyCode(email: string, code: string): Promise<AuthResponse>;
    me(): Promise<User>;
    updateMe(input: Partial<Pick<User, "full_name" | "phone">> & { profile?: Partial<SeekerProfile> }): Promise<User>;
  };
  jobs: {
    list(filters?: JobFilters): Promise<Paginated<Job>>;
    get(id: string): Promise<Job>;
    create(input: JobInput): Promise<Job>;
    update(id: string, input: Partial<JobInput>): Promise<Job>;
    remove(id: string): Promise<void>;
  };
  applications: {
    apply(jobId: string, input: ApplicationInput): Promise<Application>;
    mine(): Promise<Application[]>;
    withdraw(id: string): Promise<void>;
    forJob(jobId: string): Promise<Application[]>;
    setStatus(id: string, status: ApplicationStatus): Promise<Application>;
  };
  resume: {
    /** The signed-in job seeker's resume, or null if they haven't started one. */
    get(): Promise<Resume | null>;
    save(resume: Resume): Promise<Resume>;
  };
  saved: {
    list(): Promise<Job[]>;
    add(jobId: string): Promise<void>;
    remove(jobId: string): Promise<void>;
  };
  employer: {
    jobs(): Promise<Job[]>;
    stats(): Promise<EmployerStats>;
    company(): Promise<Company>;
    updateCompany(input: Partial<Omit<Company, "id">>): Promise<Company>;
  };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
export const USING_MOCK_API = !API_URL;

export { ApiError, tokenStore };

/** Turns FastAPI's `{"detail": ...}` error bodies into one readable message. */
function readError(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item: { loc?: (string | number)[]; msg?: string }) => {
        const field = item.loc?.filter((part) => part !== "body").join(".");
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("\n");
  }
  if (status === 401) return "Please sign in to continue.";
  if (status === 403) return "You don't have access to this.";
  if (status === 404) return "We couldn't find that.";
  return "Something went wrong. Please try again.";
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
};

async function request<T>(path: string, { method = "GET", body, query }: RequestOptions = {}): Promise<T> {
  const url = new URL(API_URL + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, readError(data, response.status));
  return data as T;
}

export const httpApi: Api = {
  auth: {
    requestCode: (email) => request("/auth/otp/request", { method: "POST", body: { email } }),
    register: (input) => request("/auth/register", { method: "POST", body: input }),
    verifyCode: (email, code) => request("/auth/otp/verify", { method: "POST", body: { email, code } }),
    me: () => request("/auth/me"),
    updateMe: (input) => request("/users/me", { method: "PATCH", body: input }),
  },
  jobs: {
    list: (filters = {}) => request("/jobs", { query: { ...filters } }),
    get: (id) => request(`/jobs/${encodeURIComponent(id)}`),
    create: (input) => request("/jobs", { method: "POST", body: input }),
    update: (id, input) => request(`/jobs/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
    remove: (id) => request(`/jobs/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },
  applications: {
    apply: (jobId, input) =>
      request(`/jobs/${encodeURIComponent(jobId)}/applications`, { method: "POST", body: input }),
    mine: () => request("/applications/me"),
    withdraw: (id) => request(`/applications/${encodeURIComponent(id)}`, { method: "DELETE" }),
    forJob: (jobId) => request(`/jobs/${encodeURIComponent(jobId)}/applications`),
    setStatus: (id, status) =>
      request(`/applications/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } }),
  },
  resume: {
    async get() {
      try {
        return await request<Resume>("/resumes/me");
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    save: (resume) => request("/resumes/me", { method: "PUT", body: resume }),
  },
  saved: {
    list: () => request("/saved-jobs"),
    add: (jobId) => request(`/saved-jobs/${encodeURIComponent(jobId)}`, { method: "POST" }),
    remove: (jobId) => request(`/saved-jobs/${encodeURIComponent(jobId)}`, { method: "DELETE" }),
  },
  employer: {
    jobs: () => request("/employer/jobs"),
    stats: () => request("/employer/stats"),
    company: () => request("/companies/me"),
    updateCompany: (input) => request("/companies/me", { method: "PATCH", body: input }),
  },
};

export const api: Api = USING_MOCK_API ? mockApi : httpApi;
