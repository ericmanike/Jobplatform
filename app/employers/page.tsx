import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ArrowIcon, BriefcaseIcon, FileIcon, UsersIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "For employers",
  description: "Post internships, National Service placements and graduate roles, and manage applicants in one dashboard.",
};

const features = [
  {
    icon: <BriefcaseIcon />,
    title: "Post in minutes",
    body: "Internships, National Service, graduate and part-time roles, with pay, deadline and requirements in one simple form.",
  },
  {
    icon: <UsersIcon />,
    title: "Reach early talent",
    body: "Students and recent graduates from universities and technical universities across all regions of Ghana.",
  },
  {
    icon: <FileIcon />,
    title: "Manage every applicant",
    body: "Review profiles, CVs and cover letters, then move candidates from review to shortlist, interview and offer.",
  },
];

export default function EmployersPage() {
  return (
    <>
      <main className="app-page">
        <SiteHeader active="employers" />
        <section className="employer-hero">
          <div className="page-container">
            <p className="section-kicker">FOR EMPLOYERS</p>
            <h1>Hire Ghana&apos;s brightest early talent.</h1>
            <p>
              Launchpad connects you with students, National Service personnel and graduates who are ready to learn
              and contribute from day one.
            </p>
            <div className="employer-hero-actions">
              <Link className="button button-dark" href="/register?role=employer">
                Create employer account <ArrowIcon />
              </Link>
              <Link className="button button-outline" href="/login">
                Sign in
              </Link>
            </div>
          </div>
        </section>
        <section className="page-container feature-grid">
          {features.map((feature) => (
            <article key={feature.title} className="panel feature-card">
              <span className="feature-icon">{feature.icon}</span>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </article>
          ))}
        </section>
        <section className="join-banner">
          <div>
            <p className="section-kicker">FREE TO GET STARTED</p>
            <h2>Your next great hire is already looking.</h2>
            <p>Post your first job today.</p>
          </div>
          <Link className="button button-green" href="/register?role=employer">
            Post a job <ArrowIcon />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
