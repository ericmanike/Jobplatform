"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { DashboardHeading, StatCard } from "@/components/DashboardShell";
import { JobCard } from "@/components/JobCard";
import { ArrowIcon } from "@/components/icons";
import { CompanyLogo, ErrorNotice, PageLoader, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { SeekerProfile } from "@/lib/types";
import { useAsync } from "@/lib/use-async";

const PROFILE_CHECKS: { key: keyof SeekerProfile; label: string }[] = [
  { key: "headline", label: "Headline" },
  { key: "institution", label: "School" },
  { key: "programme", label: "Programme" },
  { key: "location", label: "Location" },
  { key: "skills", label: "Skills" },
  { key: "resume_url", label: "CV link" },
  { key: "bio", label: "About you" },
];

export default function SeekerOverview() {
  const { user, savedIds } = useAuth();
  const applications = useAsync(() => api.applications.mine(), []);
  const recommended = useAsync(() => api.jobs.list({ page_size: 3 }), []);

  const profile = user?.profile;
  const missing = PROFILE_CHECKS.filter(({ key }) => {
    const value = profile?.[key];
    return Array.isArray(value) ? value.length === 0 : !value;
  });
  const completeness = Math.round(((PROFILE_CHECKS.length - missing.length) / PROFILE_CHECKS.length) * 100);

  const list = applications.data ?? [];
  const active = list.filter((item) => !["rejected", "withdrawn"].includes(item.status));
  const interviews = list.filter((item) => ["interview", "offered"].includes(item.status));

  return (
    <>
      <DashboardHeading
        title={`Hi, ${user?.full_name.split(" ")[0]} 👋`}
        subtitle="Here's where your job search stands."
        actions={
          <Link className="button button-dark" href="/jobs">
            Find jobs
          </Link>
        }
      />

      <div className="stat-grid">
        <StatCard label="Applications sent" value={applications.data ? list.length : "–"} href="/dashboard/applications" />
        <StatCard label="Active" value={applications.data ? active.length : "–"} href="/dashboard/applications" />
        <StatCard label="Interviews & offers" value={applications.data ? interviews.length : "–"} href="/dashboard/applications" />
        <StatCard label="Saved jobs" value={savedIds.size} href="/dashboard/saved" />
      </div>

      {completeness < 100 && (
        <div className="panel profile-progress">
          <div>
            <h2>Your profile is {completeness}% complete</h2>
            <p>Employers see your profile when you apply. Still to add: {missing.map((item) => item.label).join(", ")}.</p>
            <div className="progress" aria-hidden="true">
              <span style={{ width: `${completeness}%` }} />
            </div>
          </div>
          <Link className="button button-dark" href="/dashboard/profile">
            Complete profile
          </Link>
        </div>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>Recent applications</h2>
          <Link className="text-link" href="/dashboard/applications">
            View all <ArrowIcon />
          </Link>
        </div>
        {applications.error ? (
          <ErrorNotice message={applications.error} onRetry={applications.reload} />
        ) : !applications.data ? (
          <PageLoader />
        ) : list.length === 0 ? (
          <p className="muted-line">You haven&apos;t applied to anything yet. <Link href="/jobs">Browse jobs</Link> to get started.</p>
        ) : (
          <ul className="simple-list">
            {list.slice(0, 4).map((application) => (
              <li key={application.id}>
                <CompanyLogo company={application.job.company} size={38} />
                <div className="simple-list-main">
                  <Link href={`/jobs/${application.job.id}`}>{application.job.title}</Link>
                  <span>
                    {application.job.company.name} · Applied {timeAgo(application.created_at)}
                  </span>
                </div>
                <StatusBadge status={application.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="panel-head">
          <h2>New opportunities</h2>
          <Link className="text-link" href="/jobs">
            See more <ArrowIcon />
          </Link>
        </div>
        {recommended.data ? (
          <div className="job-grid">
            {recommended.data.items.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : recommended.error ? (
          <ErrorNotice message={recommended.error} onRetry={recommended.reload} />
        ) : (
          <PageLoader />
        )}
      </section>
    </>
  );
}
