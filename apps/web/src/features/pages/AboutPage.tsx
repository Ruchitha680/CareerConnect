import { Card } from "../../components/ui/Card";

const values = [
  {
    title: "Clarity",
    description:
      "Simple workflows that help you focus on the next right action instead of managing tools.",
  },
  {
    title: "Reliability",
    description:
      "Core features work with local services and clear states, so you always know what's happening.",
  },
  {
    title: "Accessibility",
    description:
      "Keyboard-friendly, responsive layouts and readable interfaces across devices and themes.",
  },
];

export function AboutPage() {
  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            About CareerConnect
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Built to make job searching manageable
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            CareerConnect is a career management platform where job seekers can discover roles,
            track applications, analyze resumes, and practice interviews. Recruiters and admins get
            dedicated workspaces for hiring and moderation.
          </p>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            The platform is designed as a practical monorepo with web, mobile, API, and AI services
            working together through clear contracts.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h2 className="text-lg font-semibold">At a glance</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Platform</dt>
              <dd className="mt-1 font-semibold">Web + Mobile + APIs</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Users</dt>
              <dd className="mt-1 font-semibold">Seekers, Recruiters, Admins</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <dt className="text-sm text-slate-500 dark:text-slate-400">AI</dt>
              <dd className="mt-1 font-semibold">Offline resume & interview tools</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Design</dt>
              <dd className="mt-1 font-semibold">Responsive & accessible</dd>
            </div>
          </dl>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-bold">What we value</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {values.map((value) => (
            <Card key={value.title} title={value.title}>
              <p className="text-sm text-slate-600 dark:text-slate-300">{value.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
