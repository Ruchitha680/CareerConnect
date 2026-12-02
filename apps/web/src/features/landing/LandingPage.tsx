import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

const stats = [
  { value: "3", label: "Role-based workspaces" },
  { value: "9+", label: "Core product pages" },
  { value: "1", label: "Unified career hub" },
];

const steps = [
  {
    title: "Discover",
    description: "Search and filter jobs by skills, location, salary, and work mode.",
  },
  {
    title: "Track",
    description: "Save roles, apply, and follow every application status and interview.",
  },
  {
    title: "Prepare",
    description: "Analyze resumes and practice interview questions with actionable feedback.",
  },
];

const testimonials = [
  {
    quote:
      "I stopped juggling spreadsheets and finally had one place for every application, note, and interview.",
    name: "Priya S.",
    role: "Product designer",
  },
  {
    quote:
      "The resume scan caught gaps I had been missing for months. I tailored faster and got more replies.",
    name: "Marcus L.",
    role: "Backend engineer",
  },
  {
    quote:
      "Interview practice with instant feedback made my first technical rounds far less nerve-wracking.",
    name: "Ananya R.",
    role: "New grad, data science",
  },
];

export function LandingPage() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 px-5 py-10 text-white dark:from-brand-900 dark:to-slate-900 sm:px-8 sm:py-14 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
              CareerConnect
            </p>
            <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Find the right role, track every step, prepare with confidence.
            </h1>
            <p className="mt-4 max-w-xl text-base text-brand-100 sm:text-lg">
              Search jobs, manage applications, analyze resumes, and practise interviews in one
              focused workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="onDark">Create an account</Button>
              </Link>
              <Link to="/login">
                <Button variant="onDark">Sign in</Button>
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-semibold text-white underline-offset-4 hover:underline"
              >
                Explore features
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
              >
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-brand-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            How it works
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            A simple flow from search to offer
          </h2>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <Card key={step.title} title={`${i + 1}. ${step.title}`}>
              <p className="text-sm text-slate-600 dark:text-slate-300">{step.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            to: "/jobs",
            title: "Job search",
            description: "Filter roles by location, work mode and skills.",
            body: "Real search with saved jobs and quick apply.",
          },
          {
            to: "/tracker",
            title: "Application tracker",
            description: "See every application from applied to offer.",
            body: "Status changes, notes, and interview dates in one place.",
          },
          {
            to: "/resume",
            title: "AI preparation",
            description: "Score resumes and practise interview questions.",
            body: "Offline scoring keeps the product usable without an API key.",
          },
          {
            to: "/features",
            title: "Built for teams",
            description: "Recruiter and admin workspaces.",
            body: "Manage postings, applicants, moderation, and analytics.",
          },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Card
              title={item.title}
              description={item.description}
              className="h-full transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
            >
              <p className="text-sm text-slate-600 dark:text-slate-300">{item.body}</p>
            </Card>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Loved by seekers
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Built around real job searches</h2>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60"
            >
              <blockquote className="text-sm text-slate-700 dark:text-slate-200">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {testimonial.name}
                </span>
                <span className="block text-slate-500 dark:text-slate-400">{testimonial.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">Ready to organize your job search?</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Create your account or sign in to access your workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register">
              <Button>Get started</Button>
            </Link>
            <Link to="/pricing">
              <Button variant="secondary">See pricing</Button>
            </Link>
            <Link to="/resources">
              <Button variant="secondary">Career guides</Button>
            </Link>
            <Link to="/contact">
              <Button variant="secondary">Contact us</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
