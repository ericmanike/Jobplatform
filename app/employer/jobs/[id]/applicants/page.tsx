"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardHeading } from "@/components/DashboardShell";
import { ResumeDocument } from "@/components/ResumeDocument";
import { BackIcon, UsersIcon } from "@/components/icons";
import { Avatar, EmptyState, ErrorNotice, JobStatusBadge, PageLoader, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { EMPLOYER_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";
import { errorMessage, useAsync } from "@/lib/use-async";

export default function ApplicantsPage() {
  const { id } = useParams<{ id: string }>();
  const job = useAsync(() => api.jobs.get(id), [id]);
  const applications = useAsync(() => api.applications.forJob(id), [id]);
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function changeStatus(application: Application, status: ApplicationStatus) {
    setError("");
    try {
      const updated = await api.applications.setStatus(application.id, status);
      applications.setData((applications.data ?? []).map((item) => (item.id === updated.id ? updated : item)));
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  const list = applications.data ?? [];
  const visible = filter === "all" ? list : list.filter((item) => item.status === filter);

  return (
    <>
      <Link href="/employer/jobs" className="back-link">
        <BackIcon /> Jobs & applicants
      </Link>
      <DashboardHeading
        title={job.data ? job.data.title : "Applicants"}
        subtitle={job.data ? `${job.data.job_type} · ${job.data.location} · Posted ${formatDate(job.data.created_at)}` : undefined}
        actions={
          job.data && (
            <>
              <JobStatusBadge status={job.data.status} />
              <Link className="button button-outline" href={`/employer/jobs/${id}/edit`}>
                Edit job
              </Link>
              <Link className="button button-outline" href={`/jobs/${id}`}>
                View public page
              </Link>
            </>
          )
        }
      />

      <div className="tabs">
        <button
          type="button"
          className={`category-chip${filter === "all" ? " selected" : ""}`}
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All <span className="tab-count">{list.length}</span>
        </button>
        {EMPLOYER_STATUSES.map((status) => {
          const count = list.filter((item) => item.status === status).length;
          return (
            <button
              key={status}
              type="button"
              className={`category-chip${filter === status ? " selected" : ""}`}
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
            >
              {STATUS_LABELS[status]} <span className="tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      {error && <ErrorNotice message={error} />}

      {applications.error ? (
        <ErrorNotice message={applications.error} onRetry={applications.reload} />
      ) : !applications.data ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<UsersIcon />}
          title={list.length ? "No applicants with this status." : "No applicants yet."}
          body={list.length ? undefined : "Share the job link to reach more candidates."}
        />
      ) : (
        <div className="application-list">
          {visible.map((application) => {
            const person = application.applicant;
            const profile = person?.profile;
            const expanded = openId === application.id;
            return (
              <article key={application.id} className="panel applicant-card">
                <div className="application-top">
                  <Avatar name={person?.full_name ?? "Applicant"} size={46} />
                  <div className="application-main">
                    <strong className="application-title">{person?.full_name}</strong>
                    <span>{profile?.headline || [profile?.programme, profile?.institution].filter(Boolean).join(", ") || "—"}</span>
                    <span>Applied {formatDate(application.created_at)}</span>
                  </div>
                  <label className="status-select">
                    <span className="sr-only">Status for {person?.full_name}</span>
                    <select
                      value={application.status}
                      onChange={(event) => changeStatus(application, event.target.value as ApplicationStatus)}
                    >
                      {EMPLOYER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {profile?.skills?.length ? (
                  <div className="job-tags">
                    {profile.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                ) : null}

                <div className="applicant-actions">
                  <button
                    type="button"
                    className="link-button"
                    aria-expanded={expanded}
                    onClick={() => setOpenId(expanded ? null : application.id)}
                  >
                    {expanded ? "Hide details" : "View details"}
                  </button>
                  {application.resume && (
                    <button
                      type="button"
                      className="link-button"
                      aria-expanded={resumeId === application.id}
                      onClick={() => setResumeId(resumeId === application.id ? null : application.id)}
                    >
                      {resumeId === application.id ? "Hide resume" : "View resume"}
                    </button>
                  )}
                  {application.resume_url && (
                    <a className="link-button" href={application.resume_url} target="_blank" rel="noreferrer">
                      Open CV ↗
                    </a>
                  )}
                  {person?.email && <span className="muted-line">{person.email}</span>}
                  {person?.phone && <span className="muted-line">{person.phone}</span>}
                </div>

                {resumeId === application.id && application.resume && (
                  <div className="resume-viewer">
                    <ResumeDocument resume={application.resume} />
                  </div>
                )}

                {expanded && (
                  <dl className="applicant-details">
                    <div>
                      <dt>Current status</dt>
                      <dd>
                        <StatusBadge status={application.status} />
                      </dd>
                    </div>
                    <div>
                      <dt>Education</dt>
                      <dd>
                        {[profile?.programme, profile?.institution, profile?.graduation_year && `Class of ${profile.graduation_year}`]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>{profile?.location || "—"}</dd>
                    </div>
                    <div className="span-2">
                      <dt>Cover letter</dt>
                      <dd className="pre">{application.cover_letter || "No cover letter included."}</dd>
                    </div>
                    {profile?.bio && (
                      <div className="span-2">
                        <dt>About</dt>
                        <dd className="pre">{profile.bio}</dd>
                      </div>
                    )}
                    {(profile?.linkedin_url || profile?.portfolio_url) && (
                      <div className="span-2">
                        <dt>Links</dt>
                        <dd className="link-row">
                          {profile.linkedin_url && (
                            <a href={profile.linkedin_url} target="_blank" rel="noreferrer">
                              LinkedIn ↗
                            </a>
                          )}
                          {profile.portfolio_url && (
                            <a href={profile.portfolio_url} target="_blank" rel="noreferrer">
                              Portfolio ↗
                            </a>
                          )}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
