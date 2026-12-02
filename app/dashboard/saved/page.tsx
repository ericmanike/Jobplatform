"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { DashboardHeading } from "@/components/DashboardShell";
import { JobCard } from "@/components/JobCard";
import { BookmarkIcon } from "@/components/icons";
import { EmptyState, ErrorNotice, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/use-async";

export default function SavedJobsPage() {
  const { savedIds } = useAuth();
  const saved = useAsync(() => api.saved.list(), []);
  // Hide cards as soon as they're unsaved, without waiting for a reload.
  const jobs = (saved.data ?? []).filter((job) => savedIds.has(job.id));

  return (
    <>
      <DashboardHeading title="Saved jobs" subtitle="Roles you've bookmarked to come back to." />
      {saved.error ? (
        <ErrorNotice message={saved.error} onRetry={saved.reload} />
      ) : !saved.data ? (
        <PageLoader />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={<BookmarkIcon />}
          title="No saved jobs yet."
          body="Tap the bookmark on any job to keep it here."
          action={
            <Link className="button button-dark" href="/jobs">
              Browse jobs
            </Link>
          }
        />
      ) : (
        <div className="job-grid">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </>
  );
}
