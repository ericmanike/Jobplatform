import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_LABELS } from "@/lib/constants";
import { initials as toInitials } from "@/lib/format";
import type { ApplicationStatus, Company, JobStatus } from "@/lib/types";
import { SearchIcon } from "./icons";

export function Brand({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link className={`brand ${className}`.trim()} href={href} aria-label="Launchpad home">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span>launchpad</span>
    </Link>
  );
}

export function CompanyLogo({ company, size = 44 }: { company: Pick<Company, "name" | "logo_initials" | "logo_color">; size?: number }) {
  return (
    <span
      className="company-logo"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        background: company.logo_color || "var(--ink)",
      }}
    >
      {company.logo_initials || toInitials(company.name)}
    </span>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {toInitials(name) || "?"}
    </span>
  );
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <span className={`status-badge status-${status}`}>{STATUS_LABELS[status]}</span>;
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const label = status === "open" ? "Open" : status === "closed" ? "Closed" : "Draft";
  return <span className={`status-badge job-status-${status}`}>{label}</span>;
}

export function EmptyState({
  title,
  body,
  action,
  icon = <SearchIcon />,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="empty-results">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="spinner" role="status">
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="page-loader">
      <Spinner label={label} />
      <span>{label}</span>
    </div>
  );
}

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="notice notice-error" role="alert">
      <span style={{ whiteSpace: "pre-line" }}>{message}</span>
      {onRetry && (
        <button type="button" className="link-button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="skeleton-card" aria-hidden="true">
          <span className="skeleton skeleton-circle" />
          <span className="skeleton skeleton-line short" />
          <span className="skeleton skeleton-line" />
          <span className="skeleton skeleton-line medium" />
        </div>
      ))}
    </>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`field ${className}`.trim()}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}
