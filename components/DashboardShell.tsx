"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Role } from "@/lib/types";
import { homeFor, useAuth } from "./AuthProvider";
import { SiteHeader } from "./SiteHeader";
import { BookmarkIcon, BuildingIcon, BriefcaseIcon, FileIcon, GridIcon, PlusIcon, ResumeIcon, UserIcon } from "./icons";
import { Avatar, PageLoader } from "./ui";

type NavItem = { label: string; href: string; icon: ReactNode; exact?: boolean };

const NAV: Record<Role, NavItem[]> = {
  job_seeker: [
    { label: "Overview", href: "/dashboard", icon: <GridIcon />, exact: true },
    { label: "Applications", href: "/dashboard/applications", icon: <FileIcon /> },
    { label: "Saved jobs", href: "/dashboard/saved", icon: <BookmarkIcon /> },
    { label: "Resume builder", href: "/dashboard/resume", icon: <ResumeIcon /> },
    { label: "Profile", href: "/dashboard/profile", icon: <UserIcon /> },
  ],
  employer: [
    { label: "Overview", href: "/employer", icon: <GridIcon />, exact: true },
    { label: "Jobs & applicants", href: "/employer/jobs", icon: <BriefcaseIcon /> },
    { label: "Post a job", href: "/employer/jobs/new", icon: <PlusIcon />, exact: true },
    { label: "Company profile", href: "/employer/company", icon: <BuildingIcon /> },
  ],
};

/** Signed-in area: checks the account type, then shows the sidebar and the page. */
export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // On phones the menu is a sideways strip; scroll it so the current page shows.
  useEffect(() => {
    const nav = navRef.current;
    const item = nav?.querySelector<HTMLElement>("a.active");
    if (!nav || !item || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = item.offsetLeft - nav.clientWidth / 2 + item.clientWidth / 2;
  }, [pathname]);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(homeFor(user.role));
  }, [ready, user, role, router, pathname]);

  const allowed = ready && user?.role === role;
  // Full-width workspaces (the resume builder) bring their own sidebar.
  const wide = pathname.startsWith("/dashboard/resume");
  const items = NAV[role];
  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  // "Post a job" also lives under /employer/jobs, so don't highlight both.
  const activeItem = [...items].reverse().find(isActive) ?? null;

  return (
    <div className="app-page">
      <SiteHeader />
      {!allowed ? (
        <PageLoader label={ready ? "Redirecting…" : "Loading your account…"} />
      ) : (
        <div className={`dashboard${wide ? " dashboard-wide" : ""}`}>
          {!wide && (
          <aside className="dashboard-side">
            <div className="dashboard-user">
              <Avatar name={user.full_name} />
              <div>
                <strong>{user.full_name}</strong>
                <span>{role === "employer" ? "Employer" : user.profile?.headline || "Job seeker"}</span>
              </div>
            </div>
            <nav className="dashboard-nav" aria-label="Dashboard" ref={navRef}>
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={item === activeItem ? "active" : undefined}
                  aria-current={item === activeItem ? "page" : undefined}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          )}
          <div className="dashboard-content">{children}</div>
        </div>
      )}
    </div>
  );
}

export function DashboardHeading({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="dashboard-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="dashboard-heading-actions">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const content = (
    <>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </>
  );
  return href ? (
    <Link className="stat-card" href={href}>
      {content}
    </Link>
  ) : (
    <div className="stat-card">{content}</div>
  );
}
