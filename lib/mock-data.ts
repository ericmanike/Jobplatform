import type { ApplicationStatus, Company, Job, Resume, SeekerProfile, User } from "./types";

// Sample data for running the frontend without the backend. All companies and people are fictional.

const day = 24 * 60 * 60 * 1000;
const ago = (days: number) => new Date(Date.now() - days * day).toISOString();
const ahead = (days: number) => new Date(Date.now() + days * day).toISOString().slice(0, 10);

export type MockJob = Omit<Job, "company" | "applicant_count"> & { company_id: string };
export type MockUser = User & { email_verified: boolean };
export type MockOtp = { code: string; expires_at: number; sent_at: number; attempts: number };
export type MockApplication = {
  id: string;
  job_id: string;
  applicant_id: string;
  status: ApplicationStatus;
  cover_letter: string;
  resume_url: string;
  resume?: Resume | null;
  created_at: string;
  updated_at: string;
};

export type MockDb = {
  users: MockUser[];
  companies: Company[];
  jobs: MockJob[];
  applications: MockApplication[];
  saved: Record<string, string[]>;
  /** Built resumes, keyed by user id. */
  resumes?: Record<string, Resume>;
  /** Pending one-time codes, keyed by lower-case email. */
  otps?: Record<string, MockOtp>;
};

export const DEMO_ACCOUNTS = {
  seeker: { email: "ama@student.knust.edu.gh" },
  employer: { email: "hr@kentelabs.com.gh" },
};

const emptyProfile: SeekerProfile = {
  headline: "",
  bio: "",
  location: "",
  institution: "",
  programme: "",
  graduation_year: null,
  skills: [],
  resume_url: "",
  linkedin_url: "",
  portfolio_url: "",
};

export function blankProfile(): SeekerProfile {
  return { ...emptyProfile, skills: [] };
}

const companies: Company[] = [
  {
    id: "c-kente",
    name: "Kente Labs",
    logo_initials: "K",
    logo_color: "#1d3557",
    industry: "Software",
    size: "51–200",
    location: "Accra",
    website: "https://example.com/kente-labs",
    description:
      "Kente Labs builds payment and records software for small businesses across West Africa. We hire curious students and graduates and train them alongside senior engineers.",
  },
  {
    id: "c-volta",
    name: "VoltaPay",
    logo_initials: "V",
    logo_color: "#0f766e",
    industry: "Fintech",
    size: "201–1,000",
    location: "Accra",
    website: "https://example.com/voltapay",
    description: "VoltaPay connects mobile money wallets, banks and merchants with a single API.",
  },
  {
    id: "c-asante",
    name: "Asante Agro",
    logo_initials: "A",
    logo_color: "#4d7c0f",
    industry: "Agribusiness",
    size: "201–1,000",
    location: "Kumasi",
    website: "https://example.com/asante-agro",
    description:
      "Asante Agro sources, processes and exports cocoa, cashew and shea from farming communities in Ashanti and the North.",
  },
  {
    id: "c-adinkra",
    name: "Adinkra Health",
    logo_initials: "AH",
    logo_color: "#b45309",
    industry: "Healthcare",
    size: "51–200",
    location: "Accra",
    website: "https://example.com/adinkra-health",
    description: "Adinkra Health runs community clinics and a telehealth service for patients outside the big cities.",
  },
  {
    id: "c-coastline",
    name: "Coastline Logistics",
    logo_initials: "C",
    logo_color: "#1d4ed8",
    industry: "Logistics",
    size: "1,000+",
    location: "Takoradi",
    website: "https://example.com/coastline",
    description: "Coastline moves cargo between Takoradi and Tema ports and inland hubs across Ghana.",
  },
  {
    id: "c-sankofa",
    name: "Sankofa Media",
    logo_initials: "S",
    logo_color: "#be185d",
    industry: "Media & Creative",
    size: "11–50",
    location: "Accra",
    website: "https://example.com/sankofa",
    description:
      "Sankofa Media is a creative studio making campaigns, video and brand identities for Ghanaian and pan-African brands.",
  },
];

const base = {
  currency: "GHS",
  status: "open" as const,
  salary_period: "month" as const,
};

const jobs: MockJob[] = [
  {
    ...base,
    id: "j-101",
    company_id: "c-kente",
    title: "Frontend Engineering Intern",
    description:
      "Join our product team for a 3-month paid internship building the dashboard thousands of shop owners use every day. You will ship real features with a mentor reviewing your work.",
    responsibilities: [
      "Build and test React components for the merchant dashboard",
      "Fix bugs reported by our support team",
      "Join design reviews and weekly demos",
    ],
    requirements: [
      "Studying Computer Science, Engineering or a related programme",
      "Comfortable with HTML, CSS and JavaScript",
      "Some experience with React or another UI framework",
    ],
    skills: ["React", "TypeScript", "CSS"],
    location: "Accra",
    work_mode: "Hybrid",
    job_type: "Internship",
    category: "Engineering & IT",
    experience_level: "Student",
    salary_min: 1800,
    salary_max: 2500,
    deadline: ahead(21),
    created_at: ago(2),
  },
  {
    ...base,
    id: "j-102",
    company_id: "c-volta",
    title: "Graduate Software Engineer (Backend)",
    description:
      "Help us build reliable payment services. You will work in Python and FastAPI on the systems that move money between mobile wallets and banks.",
    responsibilities: [
      "Build and maintain API endpoints",
      "Write tests and take part in code review",
      "Investigate and fix production issues with the on-call engineer",
    ],
    requirements: [
      "BSc in Computer Science, Computer Engineering or similar (2024–2026)",
      "Good grasp of Python or another backend language",
      "Understanding of SQL databases",
    ],
    skills: ["Python", "FastAPI", "PostgreSQL"],
    location: "Accra",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Engineering & IT",
    experience_level: "Graduate",
    salary_min: 6000,
    salary_max: 8500,
    deadline: ahead(30),
    created_at: ago(1),
  },
  {
    ...base,
    id: "j-103",
    company_id: "c-asante",
    title: "Agribusiness National Service Personnel",
    description:
      "Spend your service year with our sourcing team, working directly with farmer cooperatives on quality, logistics and payments.",
    responsibilities: [
      "Visit partner farms and record harvest data",
      "Support the quality team with grading and sampling",
      "Prepare weekly reports for the regional manager",
    ],
    requirements: [
      "Posted for National Service 2026/2027",
      "Degree or HND in Agriculture, Agribusiness or related field",
      "Willing to travel within Ashanti Region",
    ],
    skills: ["Excel", "Field research", "Report writing"],
    location: "Kumasi",
    work_mode: "On-site",
    job_type: "National Service",
    category: "Agriculture & Agribusiness",
    experience_level: "Graduate",
    salary_min: 715,
    salary_max: 715,
    deadline: ahead(14),
    created_at: ago(4),
  },
  {
    ...base,
    id: "j-104",
    company_id: "c-sankofa",
    title: "Junior Graphic Designer",
    description:
      "Create social, print and motion assets for some of the biggest brands in Ghana. You will work alongside our art director on live campaigns.",
    responsibilities: [
      "Design social media and print assets",
      "Adapt campaign work for different formats",
      "Present ideas in creative reviews",
    ],
    requirements: ["A portfolio showing your best work", "Confident with Figma or Adobe tools"],
    skills: ["Figma", "Illustrator", "Branding"],
    location: "Accra",
    work_mode: "Hybrid",
    job_type: "Full-time",
    category: "Design & Creative",
    experience_level: "Entry level",
    salary_min: 3500,
    salary_max: 4500,
    deadline: ahead(18),
    created_at: ago(6),
  },
  {
    ...base,
    id: "j-105",
    company_id: "c-adinkra",
    title: "Community Health Research Intern",
    description:
      "Support our research team on a study of telehealth uptake in rural communities. Great for students in public health, nursing or the social sciences.",
    responsibilities: [
      "Run surveys with patients and health workers",
      "Clean and enter data",
      "Help write the final report",
    ],
    requirements: ["Studying Public Health, Nursing, Sociology or related", "Speaks Twi or Ewe (a plus)"],
    skills: ["Research", "Data entry", "Twi"],
    location: "Ho",
    work_mode: "On-site",
    job_type: "Internship",
    category: "Health & Science",
    experience_level: "Student",
    salary_min: 1200,
    salary_max: 1500,
    deadline: ahead(10),
    created_at: ago(3),
  },
  {
    ...base,
    id: "j-106",
    company_id: "c-coastline",
    title: "Operations Graduate Trainee",
    description:
      "A 12-month rotation across port operations, warehousing and fleet planning, designed to grow future operations managers.",
    responsibilities: [
      "Rotate through three operations teams",
      "Own a process improvement project",
      "Report to senior leadership quarterly",
    ],
    requirements: ["First degree in any discipline (Second Class Upper or better)", "Completed National Service"],
    skills: ["Excel", "Problem solving", "Communication"],
    location: "Takoradi",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Operations & Logistics",
    experience_level: "Graduate",
    salary_min: 5000,
    salary_max: 6000,
    deadline: ahead(25),
    created_at: ago(8),
  },
  {
    ...base,
    id: "j-107",
    company_id: "c-volta",
    title: "Customer Support Associate (Part-time)",
    description: "Help VoltaPay customers over chat and phone in evenings and weekends. Flexible around lectures.",
    responsibilities: ["Answer customer chats and calls", "Log and escalate issues", "Suggest help-centre improvements"],
    requirements: ["Clear spoken and written English", "Available 20 hours a week"],
    skills: ["Customer service", "Communication"],
    location: "Remote",
    work_mode: "Remote",
    job_type: "Part-time",
    category: "Customer Service",
    experience_level: "Student",
    salary_min: 25,
    salary_max: 35,
    salary_period: "hour",
    deadline: ahead(12),
    created_at: ago(5),
  },
  {
    ...base,
    id: "j-108",
    company_id: "c-kente",
    title: "Product Marketing Intern",
    description: "Tell the story of our products to shop owners across Ghana through campaigns, content and events.",
    responsibilities: [
      "Write product announcements and social posts",
      "Help run market activations",
      "Track campaign results",
    ],
    requirements: ["Studying Marketing, Communications or Business", "Strong writing skills"],
    skills: ["Copywriting", "Social media", "Canva"],
    location: "Accra",
    work_mode: "Hybrid",
    job_type: "Internship",
    category: "Marketing & Communications",
    experience_level: "Student",
    salary_min: 1500,
    salary_max: 2000,
    deadline: ahead(20),
    created_at: ago(9),
  },
  {
    ...base,
    id: "j-109",
    company_id: "c-asante",
    title: "Junior Accountant",
    description: "Join our finance team handling payables, reconciliations and month-end close.",
    responsibilities: ["Process supplier invoices", "Prepare bank reconciliations", "Support the annual audit"],
    requirements: ["BSc Accounting or ICAG part-qualified", "1 year of experience (including National Service)"],
    skills: ["Accounting", "QuickBooks", "Excel"],
    location: "Kumasi",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Finance & Accounting",
    experience_level: "Entry level",
    salary_min: 4000,
    salary_max: 5200,
    deadline: ahead(16),
    created_at: ago(11),
  },
  {
    ...base,
    id: "j-110",
    company_id: "c-sankofa",
    title: "Video Production Contractor",
    description: "3-month contract shooting and editing short-form content for a national telecom campaign.",
    responsibilities: ["Shoot on location around Accra", "Edit vertical videos for social", "Deliver to tight deadlines"],
    requirements: ["Portfolio of edited video work", "Own camera kit (preferred)"],
    skills: ["Premiere Pro", "Videography"],
    location: "Accra",
    work_mode: "On-site",
    job_type: "Contract",
    category: "Design & Creative",
    experience_level: "Mid level",
    salary_min: 7000,
    salary_max: 9000,
    deadline: ahead(7),
    created_at: ago(12),
  },
  {
    ...base,
    id: "j-111",
    company_id: "c-coastline",
    title: "Sales Executive – Northern Region",
    description: "Grow our freight business with traders and manufacturers across the Northern Region.",
    responsibilities: ["Find and win new customers", "Manage a sales pipeline", "Meet monthly targets"],
    requirements: ["2+ years in B2B sales", "Speaks Dagbani (a plus)"],
    skills: ["Sales", "Negotiation", "CRM"],
    location: "Tamale",
    work_mode: "On-site",
    job_type: "Full-time",
    category: "Sales & Business Development",
    experience_level: "Mid level",
    salary_min: 5500,
    salary_max: 7500,
    deadline: ahead(28),
    created_at: ago(15),
  },
  {
    ...base,
    id: "j-112",
    company_id: "c-adinkra",
    title: "Data Analyst National Service Personnel",
    description: "Turn clinic and telehealth data into dashboards the leadership team uses every week.",
    responsibilities: [
      "Build and maintain dashboards",
      "Answer data questions from clinic managers",
      "Document data sources",
    ],
    requirements: ["Posted for National Service 2026/2027", "Degree in Statistics, Maths, CS or Economics"],
    skills: ["SQL", "Excel", "Power BI"],
    location: "Accra",
    work_mode: "Hybrid",
    job_type: "National Service",
    category: "Health & Science",
    experience_level: "Graduate",
    salary_min: 715,
    salary_max: 715,
    deadline: ahead(22),
    created_at: ago(7),
  },
];

const users: MockUser[] = [
  {
    id: "u-ama",
    email: DEMO_ACCOUNTS.seeker.email,
    email_verified: true,
    full_name: "Ama Owusu",
    role: "job_seeker",
    phone: "+233 24 000 0000",
    created_at: ago(40),
    company_id: null,
    profile: {
      headline: "Computer Science student at KNUST",
      bio: "Final-year student who enjoys building web apps. Looking for an internship or National Service placement in software.",
      location: "Kumasi",
      institution: "KNUST",
      programme: "BSc Computer Science",
      graduation_year: 2026,
      skills: ["React", "Python", "SQL"],
      resume_url: "https://example.com/ama-owusu-cv.pdf",
      linkedin_url: "",
      portfolio_url: "",
    },
  },
  {
    id: "u-kofi",
    email: DEMO_ACCOUNTS.employer.email,
    email_verified: true,
    full_name: "Kofi Mensah",
    role: "employer",
    phone: "+233 20 000 0000",
    created_at: ago(120),
    company_id: "c-kente",
    profile: null,
  },
  {
    id: "u-yaw",
    email: "yaw.boateng@example.com",
    email_verified: true,
    full_name: "Yaw Boateng",
    role: "job_seeker",
    phone: "+233 55 000 0000",
    created_at: ago(20),
    company_id: null,
    profile: {
      ...emptyProfile,
      headline: "IT student at University of Ghana",
      location: "Accra",
      institution: "University of Ghana",
      programme: "BSc Information Technology",
      graduation_year: 2027,
      skills: ["JavaScript", "Figma"],
      resume_url: "https://example.com/yaw-boateng-cv.pdf",
    },
  },
  {
    id: "u-efua",
    email: "efua.asante@example.com",
    email_verified: true,
    full_name: "Efua Asante",
    role: "job_seeker",
    phone: "+233 26 000 0000",
    created_at: ago(18),
    company_id: null,
    profile: {
      ...emptyProfile,
      headline: "Marketing graduate, UPSA",
      location: "Accra",
      institution: "UPSA",
      programme: "BSc Marketing",
      graduation_year: 2025,
      skills: ["Copywriting", "Canva"],
      resume_url: "https://example.com/efua-asante-cv.pdf",
    },
  },
];

export function createSeedDb(): MockDb {
  return {
    users: structuredClone(users),
    companies: structuredClone(companies),
    jobs: structuredClone(jobs),
    applications: [
      {
        id: "a-1",
        job_id: "j-102",
        applicant_id: "u-ama",
        status: "reviewing",
        cover_letter: "I have been building APIs with FastAPI in my final-year project and would love to learn from your team.",
        resume_url: "https://example.com/ama-owusu-cv.pdf",
        created_at: ago(1),
        updated_at: ago(0.5),
      },
      {
        id: "a-2",
        job_id: "j-112",
        applicant_id: "u-ama",
        status: "submitted",
        cover_letter: "",
        resume_url: "https://example.com/ama-owusu-cv.pdf",
        created_at: ago(3),
        updated_at: ago(3),
      },
      {
        id: "a-3",
        job_id: "j-101",
        applicant_id: "u-yaw",
        status: "shortlisted",
        cover_letter: "I have built three React projects in school and I am excited about tools for small businesses.",
        resume_url: "https://example.com/yaw-boateng-cv.pdf",
        created_at: ago(2),
        updated_at: ago(1),
      },
      {
        id: "a-4",
        job_id: "j-108",
        applicant_id: "u-efua",
        status: "submitted",
        cover_letter: "I ran social media for my department association and grew it to 4,000 followers.",
        resume_url: "https://example.com/efua-asante-cv.pdf",
        created_at: ago(1),
        updated_at: ago(1),
      },
      {
        id: "a-5",
        job_id: "j-101",
        applicant_id: "u-efua",
        status: "rejected",
        cover_letter: "",
        resume_url: "https://example.com/efua-asante-cv.pdf",
        created_at: ago(6),
        updated_at: ago(4),
      },
    ],
    saved: { "u-ama": ["j-101", "j-104"] },
  };
}
