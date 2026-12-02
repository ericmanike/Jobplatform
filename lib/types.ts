// Shapes mirror the JSON the FastAPI backend should return (snake_case, like Pydantic models).

export type Role = "job_seeker" | "employer";

export type JobType = "Internship" | "National Service" | "Full-time" | "Part-time" | "Contract";
export type WorkMode = "On-site" | "Hybrid" | "Remote";
export type ExperienceLevel = "Student" | "Graduate" | "Entry level" | "Mid level" | "Senior";
export type JobStatus = "open" | "closed" | "draft";
export type SalaryPeriod = "month" | "hour" | "year";

export type ApplicationStatus =
  | "submitted"
  | "reviewing"
  | "shortlisted"
  | "interview"
  | "offered"
  | "rejected"
  | "withdrawn";

export interface SeekerProfile {
  headline: string;
  bio: string;
  location: string;
  institution: string;
  programme: string;
  graduation_year: number | null;
  skills: string[];
  resume_url: string;
  linkedin_url: string;
  portfolio_url: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  phone: string | null;
  created_at: string;
  /** Present for job seekers. */
  profile: SeekerProfile | null;
  /** Present for employers. */
  company_id: string | null;
}

export interface Company {
  id: string;
  name: string;
  logo_initials: string;
  /** Hex colour for the logo tile. */
  logo_color: string;
  industry: string;
  size: string;
  location: string;
  website: string;
  description: string;
}

export interface Job {
  id: string;
  company: Company;
  title: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  location: string;
  work_mode: WorkMode;
  job_type: JobType;
  category: string;
  experience_level: ExperienceLevel;
  salary_min: number | null;
  salary_max: number | null;
  salary_period: SalaryPeriod;
  /** ISO 4217 code; "GHS" by default. */
  currency: string;
  deadline: string | null;
  status: JobStatus;
  created_at: string;
  /** Only returned on employer endpoints. */
  applicant_count?: number;
}

export type JobInput = Omit<Job, "id" | "company" | "created_at" | "applicant_count" | "currency"> & {
  currency?: string;
};

// ---------- Resume builder ----------

export type ResumeTemplate =
  | "classic"
  | "modern"
  | "executive"
  | "minimal"
  | "banner"
  | "sidebar"
  | "sidebar-right"
  | "timeline"
  | "coral"
  | "boxed"
  | "elegant"
  | "bold"
  | "forest"
  | "split"
  | "compact";
export type LanguageLevel = "Native" | "Fluent" | "Conversational" | "Basic";

export interface ResumeExperience {
  id: string;
  /** e.g. "Marketing Intern", "National Service Personnel" */
  role: string;
  organization: string;
  location: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM", or empty when `current` */
  end: string;
  current: boolean;
  /** One achievement or duty per line. */
  description: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  /** e.g. "BSc", "HND", "WASSCE" */
  qualification: string;
  field: string;
  start: string;
  end: string;
  /** e.g. "Second Class Upper", "CWA 72" */
  grade: string;
  details: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  link: string;
  description: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeLanguage {
  id: string;
  name: string;
  level: LanguageLevel;
}

export interface ResumeReference {
  id: string;
  name: string;
  position: string;
  organization: string;
  contact: string;
}

export interface Resume {
  template: ResumeTemplate;
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  portfolio_url: string;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  projects: ResumeProject[];
  skills: string[];
  certifications: ResumeCertification[];
  languages: ResumeLanguage[];
  references: ResumeReference[];
  /** Print "Available on request" instead of listing references. */
  references_on_request: boolean;
  updated_at: string | null;
}

export interface Application {
  id: string;
  job: Job;
  /** Only returned on employer endpoints. */
  applicant?: Pick<User, "id" | "full_name" | "email" | "phone" | "profile">;
  status: ApplicationStatus;
  cover_letter: string;
  resume_url: string;
  /** Copy of the applicant's built resume at the moment they applied, if they attached it. */
  resume: Resume | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationInput {
  cover_letter: string;
  /** Link to an uploaded CV. Can be empty when `attach_resume` is true. */
  resume_url: string;
  /** Attach a snapshot of the applicant's Launchpad resume. */
  attach_resume?: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface JobFilters {
  q?: string;
  location?: string;
  job_type?: string;
  category?: string;
  experience_level?: string;
  work_mode?: string;
  page?: number;
  page_size?: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: User;
}

/** Returned when a one-time code has been emailed. */
export interface OtpChallenge {
  email: string;
  /** Seconds until the code stops working. */
  expires_in: number;
  /** Seconds before another code can be requested. */
  resend_in: number;
  /** Demo mode only: the code, since no email is actually sent. Never returned by the real backend. */
  dev_code?: string;
}

export interface RegisterInput {
  full_name: string;
  email: string;
  role: Role;
  phone?: string;
  /** Required when role is "employer". */
  company_name?: string;
}

export interface EmployerStats {
  open_jobs: number;
  total_applicants: number;
  new_this_week: number;
  shortlisted: number;
}
