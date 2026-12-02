import Link from "next/link";
import { Brand } from "./ui";

const columns = [
  {
    title: "Job seekers",
    links: [
      { label: "Browse jobs", href: "/jobs" },
      { label: "Internships", href: "/jobs?job_type=Internship" },
      { label: "National Service", href: "/jobs?job_type=National+Service" },
      { label: "Remote roles", href: "/jobs?work_mode=Remote" },
      { label: "Create an account", href: "/register" },
    ],
  },
  {
    title: "Employers",
    links: [
      { label: "Why Launchpad", href: "/employers" },
      { label: "Post a job", href: "/employer/jobs/new" },
      { label: "Employer sign up", href: "/register?role=employer" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer-full">
      <div className="footer-inner">
        <div className="footer-about">
          <Brand className="footer-brand" />
          <p>Internships, National Service and first jobs for students and graduates across Ghana.</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="footer-column">
            <h2>{column.title}</h2>
            {column.links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="footer-bottom">
        <span>© 2026 Launchpad. Made in Ghana for what&apos;s next.</span>
      </div>
    </footer>
  );
}
