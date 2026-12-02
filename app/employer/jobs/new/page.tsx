"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardHeading } from "@/components/DashboardShell";
import { JobForm } from "@/components/JobForm";
import { BackIcon } from "@/components/icons";
import { api } from "@/lib/api";

export default function NewJobPage() {
  const router = useRouter();

  return (
    <>
      <Link href="/employer/jobs" className="back-link">
        <BackIcon /> Jobs & applicants
      </Link>
      <DashboardHeading title="Post a job" subtitle="Clear, specific posts get better applicants." />
      <JobForm
        submitLabel="Publish job"
        onSubmit={async (input) => {
          await api.jobs.create(input);
          router.push("/employer/jobs");
        }}
      />
    </>
  );
}
