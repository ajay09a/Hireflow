"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import LogoutButton from "@/components/LogoutButton";

export default function Navbar() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const getLinkClass = (href: string) =>
  `text-sm font-medium transition-colors ${
    pathname === href || pathname.startsWith(`${href}/`)
      ? "text-primary"
      : "text-muted hover:text-primary"
  }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 text-foreground backdrop-blur-md">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight" onClick={closeMenu}>
          HireFlow<span className="text-primary">.</span>
        </Link>

        <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="navbar-links"
            className="rounded-lg border border-border p-2 md:hidden"
            >
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
            >
                {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
                )}
            </svg>
        </button>

        <div id="navbar-links"
            className={`${
                menuOpen ? "flex" : "hidden"
            } absolute left-0 right-0 top-full flex-col gap-6
            border-b border-border bg-background p-6
            md:static md:flex md:flex-row md:items-center
            md:border-0 md:bg-transparent md:p-0`}
        >
          <Link href="/jobs" className={getLinkClass("/jobs")} onClick={closeMenu}>Jobs</Link>

          {!isLoading && (
            isAuthenticated && user ? (
              <>
                <Link href={`/${user.role}/dashboard`} className={getLinkClass(`/${user.role}/dashboard`)} onClick={closeMenu}>
                  Dashboard
                </Link>

                {user.role === "recruiter" && (
                  <Link href="/recruiter/jobs/create" className={getLinkClass("/recruiter/jobs/create")} onClick={closeMenu}>
                    Post Job
                  </Link>
                )}

                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className={getLinkClass("/login")} onClick={closeMenu}>Login</Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                  onClick={closeMenu}
                >
                  Register
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}