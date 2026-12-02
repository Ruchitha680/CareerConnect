import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

const features = [
  {
    title: "Smart job search",
    description:
      "Filter by keyword, location, work mode, salary, and skills to find relevant roles fast.",
  },
  {
    title: "Saved jobs",
    description:
      "Bookmark roles and come back later. Your saved list stays synced across sessions.",
  },
  {
    title: "Application tracker",
    description: "Track every application status, interview date, and note in one organized view.",
  },
  {
    title: "Resume analysis",
    description:
      "Upload your PDF resume for offline skill extraction, scoring, and actionable suggestions.",
  },
  {
    title: "Interview prep",
    description:
      "Generate practice questions by category and level, then get feedback on your answers.",
  },
  {
    title: "Notifications",
    description: "Stay on top of application updates, interview reminders, and system messages.",
  },
  {
    title: "Recruiter workspace",
    description: "Post jobs, review applicants, and manage interviews with role-based access.",
  },
  {
    title: "Admin tools",
    description: "Moderation and analytics pages help keep the platform healthy and informed.",
  },
  {
    title: "Responsive by design",
    description:
      "A clean experience on mobile, tablet, and desktop with accessible navigation and controls.",
  },
];

export function FeaturesPage() {
  return (
    <div className="space-y-10">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Features
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Everything you need for your job search
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
          CareerConnect brings search, tracking, preparation, and collaboration into one focused
          platform.
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} title={feature.title}>
            <p className="text-sm text-slate-600 dark:text-slate-300">{feature.description}</p>
          </Card>
        ))}
      </section>
      <section className="rounded-2xl bg-brand-600 px-6 py-10 text-center text-white dark:bg-brand-900">
        <h2 className="text-2xl font-bold">Ready to get started?</h2>
        <p className="mt-2 text-brand-100">Create an account and explore the full workspace.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/register">
            <Button variant="onDark">Create account</Button>
          </Link>
          <Link to="/jobs">
            <Button variant="onDark">Browse jobs</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
