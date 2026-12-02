"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { SiteHeader } from "@/components/SiteHeader";
import {
  BackIcon,
  BookmarkIcon,
  BriefcaseIcon,
  BuildingIcon,
  CashIcon,
  CheckIcon,
  ClockIcon,
  PinIcon,
  UsersIcon,
} from "@/components/icons";
import { CompanyLogo, EmptyState, ErrorNotice, Field, PageLoader, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { daysLeft, formatDate, formatSalary, timeAgo } from "@/lib/format";
import type { Application, Job } from "@/lib/types";
import { errorMessage, useAsync } from "@/lib/use-async";

export function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, ready, savedIds, toggleSaved } = useAuth();
  const job = useAsync(() => api.jobs.get(id), [id]);

  const isSeeker = user?.role === "job_seeker";
  const existing = useAsync(
    async () => (isSeeker ? ((await api.applications.mine()).find((item) => item.job.id === id) ?? null) : null),
    [id, isSeeker],
  );

  if (job.error) {
    return (
      <main className="app-page">
        <SiteHeader active="jobs" />
        <div className="page-container page-narrow">
          <EmptyState
            title="We couldn't find this job."
            body={job.error}
            action={
              <Link className="button button-dark" href="/jobs">
                Browse all jobs
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  if (!job.data) {
    return (
      <main className="app-page">
        <SiteHeader active="jobs" />
        <PageLoader label="Loading job…" />
      </main>
    );
  }

  const data = job.data;
  const remaining = daysLeft(data.deadline);
  const closed = data.status !== "open" || (remaining !== null && remaining < 0);
  const saved = savedIds.has(data.id);

  return (
    <main className="app-page">
      <SiteHeader active="jobs" />

      <div className="page-container">
        <Link href="/jobs" className="back-link">
          <BackIcon /> All jobs
        </Link>

        <div className="detail-layout">
          <article className="detail-main">
            <header className="detail-header">
              <CompanyLogo company={data.company} size={60} />
              <div>
                <p className="company-name">{data.company.name}</p>
                <h1 className="detail-title">{data.title}</h1>
                <p className="detail-posted">Posted {timeAgo(data.created_at)}</p>
              </div>
            </header>

            <ul className="detail-facts">
              <li>
                <PinIcon />
                {data.location} · {data.work_mode}
              </li>
              <li>
                <BriefcaseIcon />
                {data.job_type}
              </li>
              <li>
                <UsersIcon />
                {data.experience_level}
              </li>
              <li>
                <CashIcon />
                {formatSalary(data)}
              </li>
              <li>
                <ClockIcon />
                {data.deadline ? `Apply by ${formatDate(data.deadline)}` : "Open until filled"}
              </li>
            </ul>

            <section className="prose-block">
              <h2>About the role</h2>
              <p>{data.description}</p>
            </section>
            {data.responsibilities.length > 0 && (
              <section className="prose-block">
                <h2>What you&apos;ll do</h2>
                <ul>
                  {data.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {data.requirements.length > 0 && (
              <section className="prose-block">
                <h2>What we&apos;re looking for</h2>
                <ul>
                  {data.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {data.skills.length > 0 && (
              <section className="prose-block">
                <h2>Skills</h2>
                <div className="job-tags">
                  {data.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </section>
            )}

            <section className="prose-block company-block">
              <h2>
                <BuildingIcon /> About {data.company.name}
              </h2>
              <p>{data.company.description || "This employer hasn't added a description yet."}</p>
              <p className="muted-line">
                {[data.company.industry, data.company.size && `${data.company.size} employees`, data.company.location]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </section>
          </article>

          <aside className="detail-side">
            <div className="panel apply-panel">
              {remaining !== null && remaining >= 0 && remaining <= 7 && !closed && (
                <p className="closing-soon block">
                  {remaining === 0 ? "Closes today" : `Closes in ${remaining} day${remaining > 1 ? "s" : ""}`}
                </p>
              )}

              {!ready || (isSeeker && existing.loading && !existing.data) ? (
                <PageLoader label="Checking…" />
              ) : closed ? (
                <p className="apply-note">This job is no longer accepting applications.</p>
              ) : !user ? (
                <>
                  <h2>Interested in this role?</h2>
                  <p className="apply-note">Sign in or create a free account to apply and track your application.</p>
                  <Link className="button button-dark full" href={`/login?next=/jobs/${data.id}`}>
                    Sign in to apply
                  </Link>
                  <Link className="button button-outline full" href={`/register?next=/jobs/${data.id}`}>
                    Create an account
                  </Link>
                </>
              ) : !isSeeker ? (
                <p className="apply-note">You&apos;re signed in as an employer. Switch to a job seeker account to apply.</p>
              ) : existing.data && existing.data.status !== "withdrawn" ? (
                <AppliedSummary application={existing.data} />
              ) : (
                <ApplyForm job={data} onApplied={(application) => existing.setData(application)} />
              )}

              {isSeeker && (
                <button
                  type="button"
                  className={`button button-outline full save-wide${saved ? " is-saved" : ""}`}
                  onClick={() => toggleSaved(data.id)}
                  aria-pressed={saved}
                >
                  <BookmarkIcon filled={saved} /> {saved ? "Saved" : "Save job"}
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function AppliedSummary({ application }: { application: Application }) {
  return (
    <div className="applied-summary">
      <span className="applied-check">
        <CheckIcon />
      </span>
      <h2>You&apos;ve applied</h2>
      <p className="apply-note">
        Sent {formatDate(application.created_at)}. Current status: <StatusBadge status={application.status} />
      </p>
      <Link className="button button-dark full" href="/dashboard/applications">
        Track my applications
      </Link>
    </div>
  );
}

function ApplyForm({ job, onApplied }: { job: Job; onApplied: (application: Application) => void }) {
  const { user } = useAuth();
  const builtResume = useAsync(() => api.resume.get(), []);
  const [source, setSource] = useState<"resume" | "link" | null>(null);
  const [resumeUrl, setResumeUrl] = useState(user?.profile?.resume_url ?? "");
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hasResume = Boolean(builtResume.data);
  // Default to the built resume when there is one.
  const chosen = source ?? (hasResume ? "resume" : "link");

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      onApplied(
        await api.applications.apply(job.id, {
          resume_url: chosen === "link" ? resumeUrl.trim() : "",
          attach_resume: chosen === "resume",
          cover_letter: coverLetter.trim(),
        }),
      );
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="apply-form" onSubmit={submit}>
      <h2>Apply for this role</h2>
      <p className="apply-note">
        Applying as <strong>{user?.full_name}</strong>. Your profile is shared with {job.company.name}.
      </p>

      {builtResume.loading ? (
        <PageLoader label="Checking your resume…" />
      ) : (
        <fieldset className="cv-choice">
          <legend className="field-label">Your CV</legend>
          {hasResume && (
            <label className={`cv-option${chosen === "resume" ? " selected" : ""}`}>
              <input type="radio" name="cv" checked={chosen === "resume"} onChange={() => setSource("resume")} />
              <span>
                <strong>My Launchpad resume</strong>
                <span>
                  Updated {builtResume.data?.updated_at ? formatDate(builtResume.data.updated_at) : "recently"} ·{" "}
                  <Link href="/dashboard/resume" target="_blank">
                    Review
                  </Link>
                </span>
              </span>
            </label>
          )}
          <label className={`cv-option${chosen === "link" ? " selected" : ""}`}>
            <input type="radio" name="cv" checked={chosen === "link"} onChange={() => setSource("link")} />
            <span>
              <strong>Link to a CV file</strong>
              <span>Google Drive, Dropbox or any public link</span>
            </span>
          </label>
          {chosen === "link" && (
            <input
              type="url"
              className="cv-link-input"
              required
              aria-label="Link to your CV"
              placeholder="https://drive.google.com/…"
              value={resumeUrl}
              onChange={(event) => setResumeUrl(event.target.value)}
            />
          )}
          {!hasResume && (
            <p className="field-hint">
              No CV yet? <Link href="/dashboard/resume">Build one in a few minutes</Link>, then come back to apply.
            </p>
          )}
        </fieldset>
      )}

      <Field label="Cover letter (optional)" hint="A few lines on why you want this role.">
        <textarea rows={6} value={coverLetter} maxLength={3000} onChange={(event) => setCoverLetter(event.target.value)} />
      </Field>
      {error && <ErrorNotice message={error} />}
      <button type="submit" className="button button-dark full" disabled={submitting || builtResume.loading}>
        {submitting ? "Sending…" : "Submit application"}
      </button>
    </form>
  );
}
