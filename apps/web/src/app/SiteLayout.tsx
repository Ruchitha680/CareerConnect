import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";
import { useTheme } from "./ThemeProvider";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { status, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-indigo-600"
      >
        Skip to content
      </a>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400"
          >
            CareerConnect
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-2 text-sm">
            <NavLink
              to="/"
              end
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Home
            </NavLink>
            {status === "authenticated" ? (
              <>
                <NavLink
                  to="/dashboard"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/jobs"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Jobs
                </NavLink>
                <NavLink
                  to="/saved"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Saved
                </NavLink>
                <NavLink
                  to="/tracker"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Tracker
                </NavLink>
                <NavLink
                  to="/notifications"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Notifications
                </NavLink>
                <NavLink
                  to="/resume"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Resume
                </NavLink>
                <NavLink
                  to="/interview-prep"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Interview prep
                </NavLink>
                {user?.role === "RECRUITER" ? (
                  <>
                    <NavLink
                      to="/recruiter"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Recruiter
                    </NavLink>
                    <NavLink
                      to="/recruiter/postings"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Postings
                    </NavLink>
                    <NavLink
                      to="/recruiter/applicants"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Applicants
                    </NavLink>
                    <NavLink
                      to="/recruiter/interviews"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Interviews
                    </NavLink>
                  </>
                ) : null}
                {user?.role === "ADMIN" ? (
                  <>
                    <NavLink
                      to="/admin/moderation"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Moderation
                    </NavLink>
                    <NavLink
                      to="/admin/analytics"
                      className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Analytics
                    </NavLink>
                  </>
                ) : null}
              </>
            ) : null}
            {status === "anonymous" ? (
              <>
                <NavLink
                  to="/login"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Register
                </NavLink>
              </>
            ) : null}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg border border-slate-300 px-3 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-10">
        {children}
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        CareerConnect · Web app
      </footer>
    </div>
  );
}
