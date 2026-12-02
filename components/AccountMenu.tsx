"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "./AuthProvider";
import { BookmarkIcon, BuildingIcon, FileIcon, GridIcon, LogoutIcon, PlusIcon, ResumeIcon, UserIcon } from "./icons";
import { Avatar } from "./ui";

/** The signed-in user's avatar in the header; opens a menu with their pages and Sign out. */
export function AccountMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus the first item so keyboard users land inside the menu.
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();

    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const items =
    user.role === "employer"
      ? [
          { label: "Dashboard", href: "/employer", icon: <GridIcon /> },
          { label: "Jobs & applicants", href: "/employer/jobs", icon: <FileIcon /> },
          { label: "Post a job", href: "/employer/jobs/new", icon: <PlusIcon /> },
          { label: "Company profile", href: "/employer/company", icon: <BuildingIcon /> },
        ]
      : [
          { label: "Dashboard", href: "/dashboard", icon: <GridIcon /> },
          { label: "My applications", href: "/dashboard/applications", icon: <FileIcon /> },
          { label: "Saved jobs", href: "/dashboard/saved", icon: <BookmarkIcon /> },
          { label: "Resume builder", href: "/dashboard/resume", icon: <ResumeIcon /> },
          { label: "My profile", href: "/dashboard/profile", icon: <UserIcon /> },
        ];

  // Up/Down arrows move between menu items; Home/End jump to the ends.
  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const entries = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: entries.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      entries[(moves[event.key]! + entries.length) % entries.length]?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const close = () => setOpen(false);

  return (
    <div className="account-menu" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`account-trigger${open ? " is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <Avatar name={user.full_name} size={34} />
        <span className="header-account-text">
          <strong>{user.full_name.split(" ")[0]}</strong>
          <span>{user.role === "employer" ? "Employer" : "Job seeker"}</span>
        </span>
        <svg className="account-caret" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="m5.5 7.8 4.5 4.4 4.5-4.4" />
        </svg>
        <span className="sr-only">Account menu</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label="Account"
            className="account-dropdown"
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <div className="account-dropdown-head">
              <Avatar name={user.full_name} size={40} />
              <div>
                <strong>{user.full_name}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <div className="account-dropdown-items">
              {items.map((item) => (
                <Link key={item.href} href={item.href} role="menuitem" onClick={close}>
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              role="menuitem"
              className="account-signout"
              onClick={() => {
                close();
                logout();
              }}
            >
              <LogoutIcon />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
