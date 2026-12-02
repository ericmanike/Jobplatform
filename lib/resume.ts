import type { LanguageLevel, Resume, ResumeTemplate, User } from "./types";

export type TemplateLayout = "single" | "sidebar-left" | "sidebar-right";

/** Every template keeps Times New Roman, 12pt, 1.5 line spacing; they differ in layout, colour and headings. */
export const RESUME_TEMPLATES: { id: ResumeTemplate; name: string; layout: TemplateLayout }[] = [
  { id: "classic", name: "Classic", layout: "single" },
  { id: "modern", name: "Modern", layout: "single" },
  { id: "executive", name: "Executive", layout: "single" },
  { id: "minimal", name: "Minimal", layout: "single" },
  { id: "banner", name: "Navy Banner", layout: "single" },
  { id: "sidebar", name: "Sidebar", layout: "sidebar-left" },
  { id: "sidebar-right", name: "Sidebar Right", layout: "sidebar-right" },
  { id: "timeline", name: "Timeline", layout: "single" },
  { id: "coral", name: "Coral", layout: "single" },
  { id: "boxed", name: "Boxed", layout: "single" },
  { id: "elegant", name: "Elegant", layout: "single" },
  { id: "bold", name: "Bold", layout: "single" },
  { id: "forest", name: "Forest", layout: "sidebar-left" },
  { id: "split", name: "Split", layout: "single" },
  { id: "compact", name: "Compact", layout: "single" },
];

export function templateLayout(id: ResumeTemplate): TemplateLayout {
  return RESUME_TEMPLATES.find((template) => template.id === id)?.layout ?? "single";
}

export const LANGUAGE_LEVELS: LanguageLevel[] = ["Native", "Fluent", "Conversational", "Basic"];

export const QUALIFICATIONS = [
  "BSc",
  "BA",
  "BEd",
  "BCom",
  "LLB",
  "MBChB",
  "HND",
  "Diploma",
  "MSc",
  "MA",
  "MBA",
  "MPhil",
  "PhD",
  "WASSCE",
  "Certificate",
];

export const rid = () => Math.random().toString(36).slice(2, 10);

/** Starts a resume from what the job seeker already put in their profile. */
export function resumeFromProfile(user: User): Resume {
  const profile = user.profile;
  return {
    template: "classic",
    full_name: user.full_name,
    headline: profile?.headline ?? "",
    email: user.email,
    phone: user.phone ?? "",
    location: profile?.location ?? "",
    linkedin_url: profile?.linkedin_url ?? "",
    portfolio_url: profile?.portfolio_url ?? "",
    summary: profile?.bio ?? "",
    experience: [],
    education: profile?.institution
      ? [
          {
            id: rid(),
            institution: profile.institution,
            qualification: profile.programme.split(" ")[0] ?? "",
            field: profile.programme.split(" ").slice(1).join(" "),
            start: "",
            end: profile.graduation_year ? `${profile.graduation_year}-07` : "",
            grade: "",
            details: "",
          },
        ]
      : [],
    projects: [],
    skills: profile?.skills ?? [],
    certifications: [],
    languages: [
      { id: rid(), name: "English", level: "Fluent" },
    ],
    references: [],
    references_on_request: true,
    updated_at: null,
  };
}

/** "2024-06" → "Jun 2024" */
export function formatMonth(value: string) {
  if (!value) return "";
  const [year, month] = value.split("-");
  if (!month) return year ?? "";
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export function dateRange(start: string, end: string, current = false) {
  const from = formatMonth(start);
  const to = current ? "Present" : formatMonth(end);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

export type ResumeSectionId =
  | "contact"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "references";

export const RESUME_SECTIONS: { id: ResumeSectionId; label: string; optional?: boolean }[] = [
  { id: "contact", label: "Contact details" },
  { id: "summary", label: "Professional summary" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects", optional: true },
  { id: "certifications", label: "Certifications", optional: true },
  { id: "languages", label: "Languages", optional: true },
  { id: "references", label: "References", optional: true },
];

/** Whether each section is filled in well enough to count as done. */
export function sectionStatus(resume: Resume): Record<ResumeSectionId, boolean> {
  return {
    contact: Boolean(resume.full_name && resume.email && resume.phone),
    summary: resume.summary.trim().length >= 60,
    experience: resume.experience.some((item) => item.role),
    education: resume.education.some((item) => item.institution),
    skills: resume.skills.length >= 5,
    projects: resume.projects.some((item) => item.name),
    certifications: resume.certifications.some((item) => item.name),
    languages: resume.languages.some((item) => item.name),
    references: resume.references_on_request || resume.references.some((item) => item.name),
  };
}
