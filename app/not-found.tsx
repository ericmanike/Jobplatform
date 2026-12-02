import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="app-page">
      <SiteHeader />
      <div className="page-container page-narrow">
        <EmptyState
          title="This page doesn't exist."
          body="The link may be broken or the page may have moved."
          action={
            <Link className="button button-dark" href="/jobs">
              Browse jobs
            </Link>
          }
        />
      </div>
    </main>
  );
}
