import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { PageLoader } from "@/components/ui";
import { JobDetail } from "./JobDetail";

export default function JobPage() {
  return (
    <>
      <Suspense fallback={<PageLoader label="Loading job…" />}>
        <JobDetail />
      </Suspense>
      <SiteFooter />
    </>
  );
}
