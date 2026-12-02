import { Link } from "react-router-dom";

const sections = [
  {
    title: "Acceptance of terms",
    body: [
      "By creating an account or using CareerConnect, you agree to these terms. If you do not agree, please do not use the platform.",
    ],
  },
  {
    title: "Your account",
    body: [
      "You are responsible for keeping your login credentials secure and for activity that happens under your account.",
      "You must provide accurate information and be old enough to enter into a binding agreement in your region.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "Do not post false, misleading, or discriminatory job listings, spam other users, or attempt to disrupt the service.",
      "Do not scrape, reverse engineer, or misuse the platform, and respect the rights of employers, recruiters, and other job seekers.",
    ],
  },
  {
    title: "Job listings and third-party content",
    body: [
      "Job postings may come from employers and recruiters. We review reports but do not guarantee the accuracy of every listing.",
      "Always verify role details, compensation, and company information before applying or accepting an offer.",
    ],
  },
  {
    title: "Resume and interview tools",
    body: [
      "Resume analysis and interview feedback are guidance tools. They do not guarantee interviews, offers, or employment outcomes.",
      "You retain ownership of the content you upload and grant us permission to process it to provide these features.",
    ],
  },
  {
    title: "Subscriptions and billing",
    body: [
      "Paid plans renew automatically until cancelled. Prices and plan features may change with notice before your next billing cycle.",
      "You can cancel at any time; access continues until the end of the current billing period.",
    ],
  },
  {
    title: "Termination",
    body: [
      "You may close your account at any time. We may suspend or terminate accounts that violate these terms or put other users at risk.",
    ],
  },
  {
    title: "Limitation of liability",
    body: [
      "The platform is provided on an as-is basis. To the extent permitted by law, CareerConnect is not liable for indirect or consequential damages arising from your use of the service.",
    ],
  },
  {
    title: "Contact",
    body: ["Questions about these terms can be sent through our contact page."],
  },
];

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2, 2026
        </p>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          These terms govern your use of CareerConnect. Please read them carefully before using the
          platform.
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
                href={`#terms-${index}`}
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
          <section key={section.title} id={`terms-${index}`} className="scroll-mt-24">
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
        See also our{" "}
        <Link
          to="/privacy"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Privacy Policy
        </Link>{" "}
        or{" "}
        <Link
          to="/contact"
          className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          contact us
        </Link>{" "}
        with any questions.
      </footer>
    </div>
  );
}
