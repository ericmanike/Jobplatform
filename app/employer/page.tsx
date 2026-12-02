"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { DashboardHeading, StatCard } from "@/components/DashboardShell";
import { ArrowIcon, BriefcaseIcon, PlusIcon } from "@/components/icons";
import { EmptyState, ErrorNotice, JobStatusBadge, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { daysLeft, timeAgo } from "@/lib/format";
import { useAsync } from "@/lib/use-async";

export default function EmployerOverview() {
  const { user } = useAuth();
  const stats = useAsync(() => api.employer.stats(), []);
  const jobs = useAsync(() => api.employer.jobs(), []);
  const company = useAsync(() => api.employer.company(), []);

  const companyIncomplete = company.data && (!company.data.description || !company.data.industry);

  return (
    <>
      <DashboardHeading
        title={company.data ? company.data.name : "Employer dashboard"}
        subtitle={`Welcome back, ${user?.full_name.split(" ")[0]}. Here's your hiring at a glance.`}
        actions={
          <Link className="button button-dark" href="/employer/jobs/new">
            <PlusIcon /> Post a job
          </Link>
        }
      />

      {stats.error ? (
        <ErrorNotice message={stats.error} onRetry={stats.reload} />
      ) : (
        <div className="stat-grid">
          <StatCard label="Open jobs" value={stats.data?.open_jobs ?? "–"} href="/employer/jobs" />
          <StatCard label="Total applicants" value={stats.data?.total_applicants ?? "–"} href="/employer/jobs" />
          <StatCard label="New this week" value={stats.data?.new_this_week ?? "–"} />
          <StatCard label="Shortlisted or further" value={stats.data?.shortlisted ?? "–"} />
        </div>
      )}

      {companyIncomplete && (
        <div className="panel profile-progress">
          <div>
            <h2>Finish your company profile</h2>
            <p>Candidates are more likely to apply when they know who you are. Add your industry, size and a short description.</p>
          </div>
          <Link className="button button-dark" href="/employer/company">
            Edit company profile
          </Link>
        </div>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>Your job posts</h2>
          <Link className="text-link" href="/employer/jobs">
            Manage all <ArrowIcon />
          </Link>
        </div>
        {jobs.error ? (
          <ErrorNotice message={jobs.error} onRetry={jobs.reload} />
        ) : !jobs.data ? (
          <PageLoader />
        ) : jobs.data.length === 0 ? (
          <EmptyState
            icon={<BriefcaseIcon />}
            title="You haven't posted any jobs yet."
            body="Post your first role. It takes about five minutes."
            action={
              <Link className="button button-dark" href="/employer/jobs/new">
                Post a job
              </Link>
            }
          />
        ) : (
          <ul className="simple-list">
            {jobs.data.slice(0, 5).map((job) => {
              const left = daysLeft(job.deadline);
              return (
                <li key={job.id}>
                  <div className="simple-list-main">
                    <Link href={`/employer/jobs/${job.id}/applicants`}>{job.title}</Link>
                    <span>
                      {job.job_type} · Posted {timeAgo(job.created_at)}
                      {left !== null && left >= 0 ? ` · ${left} days left` : ""}
                    </span>
                  </div>
                  <span className="applicant-count">
                    <strong>{job.applicant_count ?? 0}</strong> applicants
                  </span>
                  <JobStatusBadge status={job.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
