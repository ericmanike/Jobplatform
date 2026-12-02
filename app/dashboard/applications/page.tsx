"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardHeading } from "@/components/DashboardShell";
import { FileIcon } from "@/components/icons";
import { CompanyLogo, EmptyState, ErrorNotice, PageLoader, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDate, formatSalary } from "@/lib/format";
import type { Application } from "@/lib/types";
import { errorMessage, useAsync } from "@/lib/use-async";

const TABS = [
  { label: "All", match: () => true },
  { label: "Active", match: (a: Application) => ["submitted", "reviewing", "shortlisted"].includes(a.status) },
  { label: "Interviews & offers", match: (a: Application) => ["interview", "offered"].includes(a.status) },
  { label: "Closed", match: (a: Application) => ["rejected", "withdrawn"].includes(a.status) },
];

const STEPS = ["submitted", "reviewing", "shortlisted", "interview", "offered"] as const;

export default function ApplicationsPage() {
  const applications = useAsync(() => api.applications.mine(), []);
  const [tab, setTab] = useState(0);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function withdraw(id: string) {
    setError("");
    try {
      await api.applications.withdraw(id);
      setConfirming(null);
      applications.reload();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  const list = applications.data ?? [];
  const visible = list.filter(TABS[tab]!.match);

  return (
    <>
      <DashboardHeading title="My applications" subtitle="Follow each application from submitted to offer." />

      <div className="tabs" role="tablist">
        {TABS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            aria-selected={tab === index}
            className={`category-chip${tab === index ? " selected" : ""}`}
            onClick={() => setTab(index)}
          >
            {item.label} <span className="tab-count">{list.filter(item.match).length}</span>
          </button>
        ))}
      </div>

      {error && <ErrorNotice message={error} />}

      {applications.error ? (
        <ErrorNotice message={applications.error} onRetry={applications.reload} />
      ) : !applications.data ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<FileIcon />}
          title={list.length ? "Nothing here right now." : "No applications yet."}
          body={list.length ? "Try another tab." : "When you apply for a job, you can track it here."}
          action={
            <Link className="button button-dark" href="/jobs">
              Browse jobs
            </Link>
          }
        />
      ) : (
        <div className="application-list">
          {visible.map((application) => {
            const stepIndex = STEPS.indexOf(application.status as (typeof STEPS)[number]);
            const ended = application.status === "rejected" || application.status === "withdrawn";
            return (
              <article key={application.id} className="panel application-card">
                <div className="application-top">
                  <CompanyLogo company={application.job.company} size={46} />
                  <div className="application-main">
                    <Link href={`/jobs/${application.job.id}`} className="application-title">
                      {application.job.title}
                    </Link>
                    <span>
                      {application.job.company.name} · {application.job.location} · {formatSalary(application.job)}
                    </span>
                    <span>
                      Applied {formatDate(application.created_at)} · Updated {formatDate(application.updated_at)}
                    </span>
                  </div>
                  <StatusBadge status={application.status} />
                </div>

                {!ended && (
                  <ol className="progress-steps" aria-label="Application progress">
                    {STEPS.map((step, index) => (
                      <li key={step} className={index <= stepIndex ? "done" : undefined}>
                        <span>{step === "offered" ? "Offer" : step === "reviewing" ? "In review" : step[0]!.toUpperCase() + step.slice(1)}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {!ended && (
                  <div className="application-actions">
                    {confirming === application.id ? (
                      <>
                        <span>Withdraw this application? The employer will no longer see it.</span>
                        <button type="button" className="button button-danger" onClick={() => withdraw(application.id)}>
                          Yes, withdraw
                        </button>
                        <button type="button" className="button button-outline" onClick={() => setConfirming(null)}>
                          Keep it
                        </button>
                      </>
                    ) : (
                      <button type="button" className="link-button danger" onClick={() => setConfirming(application.id)}>
                        Withdraw application
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
