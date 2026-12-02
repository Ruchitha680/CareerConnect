import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";

const plans = [
  {
    name: "Starter",
    price: "Free",
    cadence: "forever",
    description: "Everything you need to organize a focused job search.",
    featured: false,
    cta: "Create account",
    to: "/register",
    features: [
      "Job search and saved roles",
      "Application tracker",
      "Resume scan with offline scoring",
      "Interview practice questions",
      "Email notifications",
    ],
  },
  {
    name: "Pro",
    price: "$9",
    cadence: "per month",
    description: "For active seekers who want deeper insights and faster prep.",
    featured: true,
    cta: "Start with Pro",
    to: "/register",
    features: [
      "Everything in Starter",
      "Unlimited resume analyses",
      "Advanced interview feedback",
      "Priority notifications",
      "Application insights and trends",
    ],
  },
  {
    name: "Teams",
    price: "Custom",
    cadence: "billed annually",
    description: "For recruiters and career teams hiring at scale.",
    featured: false,
    cta: "Contact sales",
    to: "/contact",
    features: [
      "Everything in Pro",
      "Recruiter workspace and postings",
      "Applicant pipeline management",
      "Team roles and permissions",
      "Admin analytics and moderation",
    ],
  },
];

const faqs = [
  {
    question: "Can I switch plans later?",
    answer: "Yes. You can upgrade or downgrade at any time and changes apply immediately.",
  },
  {
    question: "Is there a free trial?",
    answer: "The Starter plan is free forever, so you can explore the full workspace first.",
  },
  {
    question: "Do you offer student discounts?",
    answer: "Contact us from your student email and we will share available discounts.",
  },
];

export function PricingPage() {
  return (
    <div className="space-y-12">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Pricing
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Plans that grow with your search</h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
          Start free, upgrade when you need more. No hidden fees and cancel whenever you like.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-3xl border p-6 shadow-sm sm:p-8 ${
              plan.featured
                ? "border-brand-500 bg-white ring-2 ring-brand-500 dark:border-brand-400 dark:bg-slate-900"
                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              {plan.featured ? (
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  Most popular
                </span>
              ) : null}
            </div>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">{plan.cadence}</span>
            </p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{plan.description}</p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="mt-0.5 h-5 w-5 flex-none text-brand-600 dark:text-brand-400"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 0 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-slate-600 dark:text-slate-300">{feature}</span>
                </li>
              ))}
            </ul>
            <Link to={plan.to} className="mt-8">
              <Button variant={plan.featured ? "primary" : "secondary"} className="w-full">
                {plan.cta}
              </Button>
            </Link>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <h2 className="text-2xl font-bold">Pricing questions</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-sm font-semibold">{faq.question}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
