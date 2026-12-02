"use client";

import Link from "next/link";
import { daysLeft, formatSalary, timeAgo } from "@/lib/format";
import type { Job } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { ArrowIcon, BookmarkIcon, PinIcon } from "./icons";
import { CompanyLogo } from "./ui";

export type JobCardProps = {
  job: Job;
  /** "grid" is the tall card used on the home page; "row" is the wide card used in search results. */
  layout?: "grid" | "row";
  /** How many skill tags to show after the job type. */
  maxTags?: number;
  /** Show the bookmark button (hidden automatically for employers). */
  showSave?: boolean;
  className?: string;
};

export function JobCard({ job, layout = "grid", maxTags = 2, showSave = true, className }: JobCardProps) {
  const { user, savedIds, toggleSaved } = useAuth();
  const saved = savedIds.has(job.id);
  const canSave = showSave && user?.role !== "employer";
  const remaining = daysLeft(job.deadline);
  const href = `/jobs/${job.id}`;

  return (
    <article className={["job-card", layout === "row" ? "job-card-row" : "", className].filter(Boolean).join(" ")}>
      <div className="job-card-top">
        <CompanyLogo company={job.company} />
        {canSave && (
          <button
            className={`save-button${saved ? " is-saved" : ""}`}
            type="button"
            onClick={() => toggleSaved(job.id)}
            aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
            aria-pressed={saved}
          >
            <BookmarkIcon filled={saved} />
          </button>
        )}
      </div>
      <div className="job-card-body">
        <p className="company-name">
          {job.company.name} · <span>{timeAgo(job.created_at)}</span>
        </p>
        <h3>
          <Link href={href} className="job-card-title">
            {job.title}
          </Link>
        </h3>
        <p className="job-location">
          <PinIcon />
          {job.location} · {job.work_mode}
        </p>
        <div className="job-tags">
          <span className="tag-type">{job.job_type}</span>
          {job.skills.slice(0, maxTags).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      <div className="job-card-bottom">
        <span className="job-pay">{formatSalary(job)}</span>
        {remaining !== null && remaining <= 7 && remaining >= 0 ? (
          <span className="closing-soon">{remaining === 0 ? "Closes today" : `${remaining}d left`}</span>
        ) : (
          <Link href={href} className="job-link" aria-hidden="true" tabIndex={-1}>
            View role <ArrowIcon />
          </Link>
        )}
      </div>
    </article>
  );
}
