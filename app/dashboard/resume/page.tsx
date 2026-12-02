"use client";

import { useAuth } from "@/components/AuthProvider";
import { DashboardHeading } from "@/components/DashboardShell";
import { ErrorNotice, PageLoader } from "@/components/ui";
import { api } from "@/lib/api";
import { resumeFromProfile } from "@/lib/resume";
import { useAsync } from "@/lib/use-async";
import { ResumeBuilder } from "./ResumeBuilder";

export default function ResumePage() {
  const { user } = useAuth();
  const saved = useAsync(() => api.resume.get(), []);

  if (saved.error) {
    return (
      <>
        <DashboardHeading title="Resume builder" />
        <ErrorNotice message={saved.error} onRetry={saved.reload} />
      </>
    );
  }
  if (saved.loading || !user) return <PageLoader label="Loading your resume…" />;

  // First visit: start from the profile so they don't retype everything.
  return <ResumeBuilder initial={saved.data ?? resumeFromProfile(user)} isNew={!saved.data} />;
}
