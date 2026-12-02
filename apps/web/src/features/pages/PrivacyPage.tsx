import { Link } from "react-router-dom";

const sections = [
  {
    title: "Information we collect",
    body: [
      "Account details such as your name, email address, and role. This lets you sign in and personalizes your workspace.",
      "Profile and job-search activity, including saved jobs, applications, interview notes, and resume uploads you choose to add.",
      "Usage data such as pages visited and actions taken, used in aggregate to improve reliability and the experience.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "To provide core features like job search, application tracking, resume analysis, and interview preparation.",
      "To send notifications you request, such as application updates and interview reminders.",
      "To keep the platform safe by detecting abuse, reviewing reported postings, and enforcing our terms.",
    ],
  },
  {
    title: "Resume and AI processing",
    body: [
      "Resume analysis runs against your uploaded file to extract skills and generate suggestions. Results are stored with your workspace so you can revisit them.",
      "Offline scoring is designed so core preparation features remain usable without sharing more data than necessary.",
    ],
  },
  {
    title: "Sharing and disclosure",
    body: [
      "We do not sell your personal information. We share data only with service providers needed to run the product, or when required by law.",
      "Recruiters only see the application information you submit to their postings through the platform.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can update your profile, delete saved jobs, remove resumes, and manage notification preferences from your account.",
      "You may request export or deletion of your account data by contacting support.",
    ],
  },
  {
    title: "Security",
    body: [
      "We use access controls, role-based permissions, and encrypted connections to protect your data. No system is perfectly secure, so please use a strong unique password.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this policy as the product evolves. Significant changes will be communicated through the platform or by email.",
    ],
  },
];

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2, 2026
        </p>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          This policy explains what information CareerConnect collects, how we use it, and the
          choices you have. We aim to collect only what we need to run your job search.
        </p>
      </header>

      <nav
        aria-label="On this page"
        className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <p className="text-sm font-semibold">On this page</p>
        <ol className="mt-2 grid gap-1 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.title}>
              <a
                href={`#privacy-${index}`}
                className="hover:text-brand-600 dark:hover:text-brand-300"
              >
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-8">
        {sections.map((section, index) => (
          <section key={section.title} id={`privacy-${index}`} className="scroll-mt-24">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <footer className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        Questions about your data? Visit the{" "}
        <Link
          to="/contact"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          contact page
        </Link>{" "}
        or read our{" "}
        <Link
          to="/terms"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Terms of Service
        </Link>
        .
      </footer>
    </div>
  );
}
