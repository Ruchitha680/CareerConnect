import type { ReactNode } from "react";

export interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  updated: string;
  intro: string;
  idPrefix: string;
  sections: LegalSection[];
  footer: ReactNode;
}

export function LegalPage({ title, updated, intro, idPrefix, sections, footer }: LegalPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Last updated: {updated}</p>
        <p className="mt-4 text-slate-600 dark:text-slate-300">{intro}</p>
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
                href={`#${idPrefix}-${index}`}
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
          <section key={section.title} id={`${idPrefix}-${index}`} className="scroll-mt-24">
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
        {footer}
      </footer>
    </div>
  );
}
