"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { DashboardHeading } from "@/components/DashboardShell";
import { JobForm } from "@/components/JobForm";
import { BackIcon } from "@/components/icons";
import { ErrorNotice, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/use-async";

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const job = useAsync(() => api.jobs.get(id), [id]);

  return (
    <>
      <Link href="/employer/jobs" className="back-link">
        <BackIcon /> Jobs & applicants
      </Link>
      <DashboardHeading title="Edit job" subtitle={job.data?.title} />
      {job.error ? (
        <ErrorNotice message={job.error} onRetry={job.reload} />
      ) : !job.data ? (
        <PageLoader />
      ) : (
        <JobForm
          initial={job.data}
          submitLabel="Save changes"
          onSubmit={async (input) => {
            await api.jobs.update(id, input);
            router.push("/employer/jobs");
          }}
        />
      )}
    </>
  );
}
