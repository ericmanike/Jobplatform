"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { homeFor, useAuth } from "./AuthProvider";

export type NavLink = { label: string; href: string; active?: boolean };

export function MobileMenu({ links }: { links: NavLink[] }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    // Close if the screen grows past the breakpoint where the desktop nav returns.
    const desktop = window.matchMedia("(min-width: 1101px)");
    function onChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    // Stop the page behind the menu from scrolling, and move focus into the menu.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onChange);
    };
  }, [open]);

  const close = () => setOpen(false);
  const closeAndRefocus = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`menu-toggle${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                id={panelId}
                className="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="mobile-menu-top">
                  <span className="mobile-menu-title">Menu</span>
                  <button
                    ref={closeRef}
                    type="button"
                    className="menu-toggle is-open"
                    aria-label="Close menu"
                    onClick={closeAndRefocus}
                  >
                    <span />
                    <span />
                    <span />
                  </button>
                </div>

                <nav className="mobile-menu-links" aria-label="Mobile navigation">
                  {[...(user ? [{ label: "My dashboard", href: homeFor(user.role) }] : []), ...links].map(
                    (link: NavLink, index) => (
                      <motion.div
                        key={link.href + link.label}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.12 + index * 0.06, duration: 0.3 }}
                      >
                        <Link
                          href={link.href}
                          className={link.active ? "nav-active" : undefined}
                          aria-current={link.active ? "page" : undefined}
                          onClick={close}
                        >
                          {link.label}
                        </Link>
                      </motion.div>
                    ),
                  )}
                </nav>

                <div className="mobile-menu-actions">
                  {user ? (
                    <button
                      type="button"
                      className="button mobile-sign-in"
                      onClick={() => {
                        close();
                        logout();
                      }}
                    >
                      Sign out
                    </button>
                  ) : (
                    <>
                      <Link className="button mobile-sign-in" href="/login" onClick={close}>
                        Sign in
                      </Link>
                      <Link className="button button-dark" href="/register" onClick={close}>
                        Join for free
                      </Link>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
