import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { PageLoader } from "@/components/ui";
import { JobSearch } from "./JobSearch";

export const metadata: Metadata = {
  title: "Find jobs",
  description: "Search internships, National Service placements and graduate jobs across Ghana.",
};

export default function JobsPage() {
  return (
    <>
      <Suspense fallback={<PageLoader label="Loading jobs…" />}>
        <JobSearch />
      </Suspense>
      <SiteFooter />
    </>
  );
}
