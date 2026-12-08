import type { ReactNode } from "react";

const highlights = [
  {
    image: "/images/job-search.svg",
    title: "Roles that fit",
    description: "Search by skill, location and work mode.",
  },
  {
    image: "/images/job-tracker.svg",
    title: "Every step tracked",
    description: "Follow applications from applied to offer.",
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
      <section
        aria-label="CareerConnect highlights"
        className="relative overflow-hidden rounded-3xl border border-brand-800 bg-brand-900 p-6 text-white shadow-lg sm:p-8"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-center bg-cover opacity-40"
          style={{ backgroundImage: "url(/images/jobs-backdrop.svg)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-brand-950/90 via-brand-950/75 to-brand-950/95"
        />
        <div className="relative flex min-h-56 flex-col justify-between gap-6 lg:min-h-[34rem]">
          <div className="max-w-md rounded-2xl border border-white/10 bg-brand-950/45 p-5 shadow-lg backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-200">
              CareerConnect
            </p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Your next opportunity, organised.
            </h2>
            <p className="mt-2 text-sm text-brand-100 sm:text-base">
              Search jobs, follow applications and prepare for interviews in one calm workspace.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
            {highlights.map((highlight) => (
              <div
                key={highlight.title}
                className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"
              >
                <img
                  src={highlight.image}
                  alt=""
                  aria-hidden="true"
                  className="h-12 w-12 rounded-xl opacity-80"
                />
                <h3 className="mt-3 text-sm font-semibold">{highlight.title}</h3>
                <p className="mt-1 text-xs text-brand-100">{highlight.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}
