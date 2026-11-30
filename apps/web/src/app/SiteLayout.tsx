import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";

const navLinkClass =
  "rounded-lg px-2.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 sm:px-3 sm:text-sm";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-brand-600"
      >
        Skip to content
      </a>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-4">
          <Link
            to="/"
            className="text-base font-bold tracking-tight text-brand-600 dark:text-brand-400 sm:text-lg"
          >
            CareerConnect
          </Link>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            {status === "authenticated" ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/jobs" className={navLinkClass}>
                  Jobs
                </NavLink>
                <NavLink to="/saved" className={navLinkClass}>
                  Saved
                </NavLink>
                <NavLink to="/tracker" className={navLinkClass}>
                  Tracker
                </NavLink>
                <NavLink to="/notifications" className={navLinkClass}>
                  Notifications
                </NavLink>
                <NavLink to="/resume" className={navLinkClass}>
                  Resume
                </NavLink>
                <NavLink to="/interview-prep" className={navLinkClass}>
                  Interview prep
                </NavLink>
                {user?.role === "RECRUITER" ? (
                  <>
                    <NavLink to="/recruiter" className={navLinkClass}>
                      Recruiter
                    </NavLink>
                    <NavLink to="/recruiter/postings" className={navLinkClass}>
                      Postings
                    </NavLink>
                    <NavLink to="/recruiter/applicants" className={navLinkClass}>
                      Applicants
                    </NavLink>
                    <NavLink to="/recruiter/interviews" className={navLinkClass}>
                      Interviews
                    </NavLink>
                  </>
                ) : null}
                {user?.role === "ADMIN" ? (
                  <>
                    <NavLink to="/admin/moderation" className={navLinkClass}>
                      Moderation
                    </NavLink>
                    <NavLink to="/admin/analytics" className={navLinkClass}>
                      Analytics
                    </NavLink>
                  </>
                ) : null}
              </>
            ) : null}
            {status === "anonymous" ? (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Sign in
                </NavLink>
                <NavLink to="/register" className={navLinkClass}>
                  Register
                </NavLink>
              </>
            ) : null}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {children}
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        CareerConnect · Web app
      </footer>
    </div>
  );
}
