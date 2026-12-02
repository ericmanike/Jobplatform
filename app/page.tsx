"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { JobCard } from "@/components/JobCard";
import { LocationSelect } from "@/components/LocationSelect";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { SiteHeader } from "@/components/SiteHeader";
import { ArrowIcon, PinIcon, SearchIcon } from "@/components/icons";
import { EmptyState, ErrorNotice, SkeletonCards } from "@/components/ui";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/use-async";

const ease = [0.22, 1, 0.36, 1] as const;

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const categories = [
  { label: "All opportunities", value: "" },
  { label: "Internships", value: "Internship" },
  { label: "National Service", value: "National Service" },
  { label: "Full-time", value: "Full-time" },
  { label: "Part-time", value: "Part-time" },
];

const popular = [
  { label: "Software", href: "/jobs?q=software" },
  { label: "National Service", href: "/jobs?job_type=National+Service" },
  { label: "Accra", href: "/jobs?location=Accra" },
  { label: "Remote", href: "/jobs?work_mode=Remote" },
];

const seekerSteps = [
  { title: "Create your free profile", body: "Add your school, programme, skills and CV once. Use it for every application." },
  { title: "Find roles that fit", body: "Filter by internship, National Service, location and field, from Accra to Tamale." },
  { title: "Apply and track progress", body: "Apply in a few clicks and see when employers review, shortlist or invite you to interview." },
];

export default function Home() {
  const router = useRouter();
  const [activeType, setActiveType] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const jobs = useAsync(() => api.jobs.list({ job_type: activeType || undefined, page_size: 6 }), [activeType]);

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (location.trim()) params.set("location", location.trim());
    router.push(`/jobs${params.size ? `?${params}` : ""}`);
  }

  const browseHref = activeType ? `/jobs?job_type=${encodeURIComponent(activeType)}` : "/jobs";

  return (
    <MotionConfig reducedMotion="user">
      <main>
        <div className="announcement">
          <span className="announcement-dot" />
          National Service 2026/27 placements are now open
          <Link href="/jobs?job_type=National+Service">
            Browse placements <ArrowIcon />
          </Link>
        </div>

        <SiteHeader />

        <section className="hero">
          <HeroSlideshow />
          <motion.div className="hero-content" variants={heroContainer} initial="hidden" animate="show">
            <motion.div className="eyebrow" variants={fadeUp}>
              <span /> BUILT FOR GHANA&apos;S NEXT GENERATION
            </motion.div>
            <motion.h1 variants={fadeUp}>
              Your next big thing{" "}
              <motion.span
                style={{ display: "inline-block" }}
                initial={{ opacity: 0, y: 20, rotate: -3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 0.8, delay: 0.5, ease }}
              >
                starts here.
              </motion.span>
            </motion.h1>
            <motion.p className="hero-copy" variants={fadeUp}>
              Internships, National Service placements and first jobs from employers across Ghana, for students,
              graduates and everyone ready for what&apos;s next.
            </motion.p>

            <motion.form className="search-bar" onSubmit={handleSearch} variants={fadeUp} role="search">
              <label className="search-field">
                <SearchIcon />
                <span className="sr-only">Role, skill, or company</span>
                <input
                  type="search"
                  placeholder="Role, skill, or company"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <span className="search-divider" />
              <label className="search-field location-field">
                <PinIcon />
                <LocationSelect
                  aria-label="Location"
                  placeholder="All of Ghana"
                  value={location}
                  onChange={setLocation}
                />
              </label>
              <button type="submit" className="button button-green search-submit">
                Search jobs
              </button>
            </motion.form>

            <motion.div className="popular-searches" variants={fadeUp}>
              <span>Popular:</span>
              {popular.map((term) => (
                <Link key={term.label} href={term.href}>
                  {term.label}
                </Link>
              ))}
            </motion.div>

            <motion.div className="hero-trust" variants={fadeUp}>
              <div className="avatar-stack" aria-hidden="true">
                <span>A</span>
                <span>K</span>
                <span>E</span>
                <span>+</span>
              </div>
              <p>
                For students and graduates from <strong>KNUST, UG, UCC, Ashesi</strong> and beyond
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-note"
            initial={{ opacity: 0, scale: 0.85, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            transition={{ type: "spring", stiffness: 140, damping: 14, delay: 0.95 }}
          >
            <span>
              <strong>Made for students.</strong>
              <br />
              Ready for what&apos;s next.
            </span>
          </motion.div>
        </section>

        <section className="opportunities-section" id="opportunities">
          <div className="section-heading">
            <div>
              <p className="section-kicker">GOOD THINGS START SOMEWHERE</p>
              <h2>Latest opportunities.</h2>
            </div>
            <Link className="text-link" href="/jobs">
              Explore all jobs <ArrowIcon />
            </Link>
          </div>

          <div className="category-row" aria-label="Filter opportunities by type">
            {categories.map((category) => (
              <button
                key={category.label}
                type="button"
                className={`category-chip${activeType === category.value ? " selected" : ""}`}
                onClick={() => setActiveType(category.value)}
                aria-pressed={activeType === category.value}
              >
                {category.label}
              </button>
            ))}
            {jobs.data && <span className="results-count">{jobs.data.total} open roles</span>}
          </div>

          {jobs.error ? (
            <ErrorNotice message={jobs.error} onRetry={jobs.reload} />
          ) : !jobs.data ? (
            <div className="job-grid">
              <SkeletonCards count={3} />
            </div>
          ) : jobs.data.items.length > 0 ? (
            <div className="job-grid" aria-busy={jobs.loading}>
              {jobs.data.items.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No openings in this category yet."
              body="New roles are added every week. Try another category."
              action={
                <button type="button" className="button button-dark" onClick={() => setActiveType("")}>
                  Show all opportunities
                </button>
              }
            />
          )}

          <div className="view-all-row">
            <span>New roles added every week</span>
            <Link href={browseHref} className="text-link">
              See all opportunities <ArrowIcon />
            </Link>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-copy">
            <p className="section-kicker">HOW IT WORKS</p>
            <h2>From lecture hall to first payslip.</h2>
            <p>
              One profile, every opportunity. Launchpad keeps your applications in one place so you always know
              where you stand.
            </p>
            <Link className="button button-dark" href="/register">
              Create your free profile <ArrowIcon />
            </Link>
          </div>
          <div className="how-points">
            {seekerSteps.map((step, index) => (
              <article key={step.title}>
                <span className="point-number">0{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="employer-band">
          <div>
            <p className="section-kicker">FOR EMPLOYERS</p>
            <h2>Hire Ghana&apos;s brightest early talent.</h2>
            <p>
              Post internships, National Service placements and graduate roles, then review, shortlist and
              respond to applicants from one dashboard.
            </p>
          </div>
          <div className="employer-band-actions">
            <Link className="button button-dark" href="/register?role=employer">
              Post a job for free <ArrowIcon />
            </Link>
            <Link className="text-link" href="/employers">
              Learn more
            </Link>
          </div>
        </section>

        <section className="join-banner" id="join">
          <div>
            <p className="section-kicker">THIS IS YOUR STARTING LINE</p>
            <h2>Go on. Make your move.</h2>
            <p>Good work, good people, and your next chapter are out there.</p>
          </div>
          <Link className="button button-green" href="/register">
            Get started for free <ArrowIcon />
          </Link>
        </section>

        <SiteFooter />
      </main>
    </MotionConfig>
  );
}
