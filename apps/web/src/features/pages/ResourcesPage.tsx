import { useMemo, useState } from "react";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";

interface Article {
  title: string;
  category: string;
  summary: string;
  readTime: string;
}

const articles: Article[] = [
  {
    title: "How to tailor your resume for every application",
    category: "Resumes",
    summary:
      "Match keywords, mirror the job description, and keep the layout easy to scan for recruiters.",
    readTime: "6 min read",
  },
  {
    title: "A weekly routine that keeps your job search moving",
    category: "Strategy",
    summary:
      "Block time for discovery, applications, follow-ups, and interview prep without burning out.",
    readTime: "5 min read",
  },
  {
    title: "Answering behavioral questions with the STAR method",
    category: "Interviews",
    summary:
      "Structure stories around situation, task, action, and result to sound clear and confident.",
    readTime: "7 min read",
  },
  {
    title: "Reading a job posting like a recruiter",
    category: "Strategy",
    summary:
      "Separate must-haves from nice-to-haves and spot the signals that tell you what a team really needs.",
    readTime: "4 min read",
  },
  {
    title: "Negotiating your offer without the awkwardness",
    category: "Offers",
    summary:
      "Research ranges, anchor politely, and make a case built on impact rather than emotion.",
    readTime: "8 min read",
  },
  {
    title: "Building a portfolio that supports your resume",
    category: "Resumes",
    summary:
      "Show proof of work with short case studies that highlight the decisions you made and why.",
    readTime: "6 min read",
  },
  {
    title: "Using your network without feeling transactional",
    category: "Networking",
    summary:
      "Reach out with context, lead with curiosity, and make it easy for people to help you.",
    readTime: "5 min read",
  },
  {
    title: "What to do in the week between interviews",
    category: "Interviews",
    summary:
      "Follow up thoughtfully, review your notes, and keep preparing without over-indexing on one role.",
    readTime: "4 min read",
  },
];

const categories = ["All", "Strategy", "Resumes", "Interviews", "Offers", "Networking"];

export function ResourcesPage() {
  const [active, setActive] = useState("All");

  const visible = useMemo(
    () => (active === "All" ? articles : articles.filter((article) => article.category === active)),
    [active],
  );

  return (
    <div className="space-y-10">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Resources
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Career guides and playbooks</h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
          Practical, no-fluff advice for searching, applying, interviewing, and negotiating.
        </p>
      </section>

      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-10 text-white dark:from-brand-900 dark:to-slate-900 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
          Featured guide
        </p>
        <h2 className="mt-2 max-w-2xl text-2xl font-bold sm:text-3xl">
          The complete guide to organizing a 30-day job search
        </h2>
        <p className="mt-3 max-w-2xl text-brand-100">
          A week-by-week plan covering discovery, applications, follow-ups, and interview
          preparation so nothing slips through the cracks.
        </p>
        <p className="mt-4 text-sm text-brand-200">12 min read · Strategy</p>
      </section>

      <section>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter resources by category"
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={active === category}
              onClick={() => setActive(category)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                active === category
                  ? "bg-brand-600 text-white dark:bg-brand-500"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((article) => (
            <Card key={article.title} title={article.title} description={article.summary}>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {article.category}
                </span>
                <span>{article.readTime}</span>
              </div>
            </Card>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No resources yet"
              description="We are still writing guides for this category. Try another one."
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
