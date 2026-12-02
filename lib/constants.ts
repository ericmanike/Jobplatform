import type { ApplicationStatus, ExperienceLevel, JobType, WorkMode } from "./types";

export const JOB_TYPES: JobType[] = ["Internship", "National Service", "Full-time", "Part-time", "Contract"];
export const WORK_MODES: WorkMode[] = ["On-site", "Hybrid", "Remote"];
export const EXPERIENCE_LEVELS: ExperienceLevel[] = ["Student", "Graduate", "Entry level", "Mid level", "Senior"];

export const CATEGORIES = [
  "Engineering & IT",
  "Design & Creative",
  "Marketing & Communications",
  "Finance & Accounting",
  "Sales & Business Development",
  "Operations & Logistics",
  "Agriculture & Agribusiness",
  "Health & Science",
  "Education & Training",
  "Customer Service",
  "Legal & Admin",
];

/** Biggest job markets first; shown as the top group in location dropdowns. */
export const GH_MAIN_CITIES = ["Accra", "Tema", "Kumasi", "Takoradi", "Cape Coast", "Tamale"];

/** Regional capitals and other major towns, A–Z. */
export const GH_OTHER_TOWNS = [
  "Bolgatanga",
  "Dambai",
  "Goaso",
  "Ho",
  "Koforidua",
  "Nalerigu",
  "Obuasi",
  "Sefwi Wiawso",
  "Sunyani",
  "Tarkwa",
  "Techiman",
  "Wa",
  "Winneba",
];

export const GH_LOCATIONS = [...GH_MAIN_CITIES, ...GH_OTHER_TOWNS, "Remote"];

export const INSTITUTIONS = [
  "KNUST",
  "University of Ghana",
  "University of Cape Coast",
  "Ashesi University",
  "University of Education, Winneba",
  "UPSA",
  "University for Development Studies",
  "GCTU",
  "UMaT",
  "UENR",
  "Accra Technical University",
  "Kumasi Technical University",
  "Other",
];

export const COMPANY_SIZES = ["1–10", "11–50", "51–200", "201–1,000", "1,000+"];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "submitted",
  "reviewing",
  "shortlisted",
  "interview",
  "offered",
  "rejected",
  "withdrawn",
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  reviewing: "In review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offered: "Offer",
  rejected: "Not selected",
  withdrawn: "Withdrawn",
};

/** Statuses an employer can move an application to. */
export const EMPLOYER_STATUSES: ApplicationStatus[] = [
  "submitted",
  "reviewing",
  "shortlisted",
  "interview",
  "offered",
  "rejected",
];
