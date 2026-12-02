"use client";

import Link from "next/link";
import { AccountMenu } from "./AccountMenu";
import { useAuth } from "./AuthProvider";
import { MobileMenu, type NavLink } from "./MobileMenu";
import { Brand } from "./ui";

export type HeaderSection = "jobs" | "internships" | "service" | "employers";

export function navLinksFor(active?: HeaderSection): NavLink[] {
  return [
    { label: "Find jobs", href: "/jobs", active: active === "jobs" },
    { label: "Internships", href: "/jobs?job_type=Internship", active: active === "internships" },
    { label: "National Service", href: "/jobs?job_type=National+Service", active: active === "service" },
    { label: "For employers", href: "/employers", active: active === "employers" },
  ];
}

export function SiteHeader({ active }: { active?: HeaderSection }) {
  const { user, ready } = useAuth();
  const links = navLinksFor(active);

  return (
    <header className="site-header">
      <Brand />

      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className={link.active ? "nav-active" : undefined}
            aria-current={link.active ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        {!ready ? (
          <span className="header-placeholder" aria-hidden="true" />
        ) : user ? (
          <AccountMenu />
        ) : (
          <>
            <Link className="sign-in" href="/login">
              Sign in
            </Link>
            <Link className="button button-dark header-cta" href="/register">
              Join for free
            </Link>
          </>
        )}
        <MobileMenu links={links} />
      </div>
    </header>
  );
}
