"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardHeading } from "@/components/DashboardShell";
import { BriefcaseIcon, PlusIcon } from "@/components/icons";
import { EmptyState, ErrorNotice, JobStatusBadge, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Job, JobStatus } from "@/lib/types";
import { errorMessage, useAsync } from "@/lib/use-async";

const FILTERS: { label: string; value: JobStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Drafts", value: "draft" },
  { label: "Closed", value: "closed" },
];

export default function EmployerJobsPage() {
  const jobs = useAsync(() => api.employer.jobs(), []);
  const [filter, setFilter] = useState<JobStatus | "all">("all");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function run(job: Job, action: () => Promise<unknown>) {
    setError("");
    setBusy(job.id);
    try {
      await action();
      setConfirmDelete(null);
      jobs.reload();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  const list = jobs.data ?? [];
  const visible = filter === "all" ? list : list.filter((job) => job.status === filter);

  return (
    <>
      <DashboardHeading
        title="Jobs & applicants"
        subtitle="Open, close or edit your posts and review who has applied."
        actions={
          <Link className="button button-dark" href="/employer/jobs/new">
            <PlusIcon /> Post a job
          </Link>
        }
      />

      <div className="tabs">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`category-chip${filter === item.value ? " selected" : ""}`}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label}{" "}
            <span className="tab-count">
              {item.value === "all" ? list.length : list.filter((job) => job.status === item.value).length}
            </span>
          </button>
        ))}
      </div>

      {error && <ErrorNotice message={error} />}

      {jobs.error ? (
        <ErrorNotice message={jobs.error} onRetry={jobs.reload} />
      ) : !jobs.data ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<BriefcaseIcon />}
          title={list.length ? "No jobs with this status." : "No job posts yet."}
          action={
            <Link className="button button-dark" href="/employer/jobs/new">
              Post a job
            </Link>
          }
        />
      ) : (
        <div className="table-wrap panel">
          <table className="data-table data-table-stack">
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Status</th>
                <th scope="col">Applicants</th>
                <th scope="col">Deadline</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((job) => (
                <tr key={job.id} aria-busy={busy === job.id}>
                  <td className="cell-title">
                    <Link className="table-title" href={`/employer/jobs/${job.id}/applicants`}>
                      {job.title}
                    </Link>
                    <span className="table-sub">
                      {job.job_type} · {job.location} · Posted {formatDate(job.created_at)}
                    </span>
                  </td>
                  <td data-label="Status">
                    <JobStatusBadge status={job.status} />
                  </td>
                  <td data-label="Applicants">
                    <Link href={`/employer/jobs/${job.id}/applicants`} className="applicant-count">
                      <strong>{job.applicant_count ?? 0}</strong> view
                    </Link>
                  </td>
                  <td data-label="Deadline">{formatDate(job.deadline)}</td>
                  <td className="cell-actions">
                    {confirmDelete === job.id ? (
                      <div className="row-actions">
                        <span>Delete this job and its applications?</span>
                        <button
                          type="button"
                          className="button button-danger small"
                          disabled={busy === job.id}
                          onClick={() => run(job, () => api.jobs.remove(job.id))}
                        >
                          Delete
                        </button>
                        <button type="button" className="link-button" onClick={() => setConfirmDelete(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="row-actions">
                        <Link className="link-button" href={`/employer/jobs/${job.id}/edit`}>
                          Edit
                        </Link>
                        {job.status === "open" ? (
                          <button
                            type="button"
                            className="link-button"
                            disabled={busy === job.id}
                            onClick={() => run(job, () => api.jobs.update(job.id, { status: "closed" }))}
                          >
                            Close
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="link-button"
                            disabled={busy === job.id}
                            onClick={() => run(job, () => api.jobs.update(job.id, { status: "open" }))}
                          >
                            {job.status === "draft" ? "Publish" : "Reopen"}
                          </button>
                        )}
                        <button type="button" className="link-button danger" onClick={() => setConfirmDelete(job.id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
