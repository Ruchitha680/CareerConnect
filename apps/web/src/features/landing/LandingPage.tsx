import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

export function LandingPage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-indigo-600 px-8 py-14 text-white dark:bg-indigo-900">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-200">
          CareerConnect
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight">
          Find the right role, track every step, prepare with confidence.
        </h1>
        <p className="mt-4 max-w-xl text-indigo-100">
          Search jobs, manage applications and practise interviews in one focused workspace.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/register">
            <Button variant="secondary">Create an account</Button>
          </Link>
          <Link to="/login">
            <Button className="bg-white text-indigo-700 hover:bg-indigo-50">Sign in</Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card title="Job search" description="Filter roles by location, work mode and skills.">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Search screens and filters arrive in the next phase.
          </p>
        </Card>
        <Card
          title="Application tracker"
          description="See every application from applied to offer."
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Status changes and interview dates are tracked in one place.
          </p>
        </Card>
        <Card title="AI preparation" description="Score resumes and practise interview questions.">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Offline scoring keeps the product usable without an API key.
          </p>
        </Card>
      </section>
    </div>
  );
}
