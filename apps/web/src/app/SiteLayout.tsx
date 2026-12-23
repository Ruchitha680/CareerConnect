import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
  }`;

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${
    isActive
      ? "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
  }`;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { status, user } = useAuth();
  const cls = onNavigate ? mobileLinkClass : navLinkClass;
  const click = onNavigate ? { onClick: onNavigate } : {};

  return (
    <>
      <NavLink to="/" end className={cls} {...click}>
        Home
      </NavLink>
      <NavLink to="/features" className={cls} {...click}>
        Features
      </NavLink>
      <NavLink to="/pricing" className={cls} {...click}>
        Pricing
      </NavLink>
      <NavLink to="/resources" className={cls} {...click}>
        Resources
      </NavLink>
      <NavLink to="/about" className={cls} {...click}>
        About
      </NavLink>
      <NavLink to="/contact" className={cls} {...click}>
        Contact
      </NavLink>
      {status === "authenticated" ? (
        <>
          <NavLink to="/dashboard" className={cls} {...click}>
            Dashboard
          </NavLink>
          <NavLink to="/jobs" className={cls} {...click}>
            Jobs
          </NavLink>
          <NavLink to="/saved" className={cls} {...click}>
            Saved
          </NavLink>
          <NavLink to="/tracker" className={cls} {...click}>
            Tracker
          </NavLink>
          <NavLink to="/notifications" className={cls} {...click}>
            Notifications
          </NavLink>
          <NavLink to="/resume" className={cls} {...click}>
            Resume
          </NavLink>
          <NavLink to="/interview-prep" className={cls} {...click}>
            Interview prep
          </NavLink>
          <NavLink to="/profile" className={cls} {...click}>
            Profile
          </NavLink>
          {user?.role === "RECRUITER" ? (
            <>
              <NavLink to="/recruiter" className={cls} {...click}>
                Recruiter
              </NavLink>
              <NavLink to="/recruiter/postings" className={cls} {...click}>
                Postings
              </NavLink>
              <NavLink to="/recruiter/applicants" className={cls} {...click}>
                Applicants
              </NavLink>
              <NavLink to="/recruiter/interviews" className={cls} {...click}>
                Interviews
              </NavLink>
            </>
          ) : null}
          {user?.role === "ADMIN" ? (
            <>
              <NavLink to="/admin/moderation" className={cls} {...click}>
                Moderation
              </NavLink>
              <NavLink to="/admin/analytics" className={cls} {...click}>
                Analytics
              </NavLink>
            </>
          ) : null}
        </>
      ) : (
        <>
          <NavLink to="/login" className={cls} {...click}>
            Sign in
          </NavLink>
          <NavLink to="/register" className={cls} {...click}>
            Register
          </NavLink>
        </>
      )}
    </>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-brand-600"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-brand-600 dark:text-brand-400"
          >
            CareerConnect
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden max-w-[calc(100%-12rem)] flex-wrap items-center justify-end gap-1 lg:flex"
          >
            <NavLinks />
          </nav>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
        {menuOpen ? (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              <NavLinks onNavigate={() => setMenuOpen(false)} />
            </div>
          </nav>
        ) : null}
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      >
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold text-brand-600 dark:text-brand-400">CareerConnect</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Search jobs, track applications, and prepare for interviews in one workspace.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Product</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Link to="/features" className="hover:text-brand-600">
                Features
              </Link>
              <Link to="/pricing" className="hover:text-brand-600">
                Pricing
              </Link>
              <Link to="/resources" className="hover:text-brand-600">
                Resources
              </Link>
              <Link to="/jobs" className="hover:text-brand-600">
                Jobs
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Company</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Link to="/about" className="hover:text-brand-600">
                About
              </Link>
              <Link to="/contact" className="hover:text-brand-600">
                Contact
              </Link>
              <Link to="/faq" className="hover:text-brand-600">
                FAQ
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Account</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Link to="/login" className="hover:text-brand-600">
                Sign in
              </Link>
              <Link to="/register" className="hover:text-brand-600">
                Register
              </Link>
              <Link to="/dashboard" className="hover:text-brand-600">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
            <p>CareerConnect · Web app</p>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="hover:text-brand-600">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-brand-600">
                Terms
              </Link>
              <Link to="/faq" className="hover:text-brand-600">
                Help
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
