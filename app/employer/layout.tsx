import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { PageLoader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Employer dashboard",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageLoader label="Loading your account…" />}>
      <DashboardShell role="employer">{children}</DashboardShell>
    </Suspense>
  );
}
