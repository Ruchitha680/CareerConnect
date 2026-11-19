import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { useAuth } from "../auth/AuthProvider";

const actions = [
  {
    to: "/jobs",
    title: "Job search",
    description: "Filter real jobs by keyword, location, skills and work mode.",
    label: "Browse jobs",
  },
  {
    to: "/tracker",
    title: "Application tracker",
    description: "Review statuses, notes and scheduled interview dates.",
    label: "Open tracker",
  },
  {
    to: "/saved",
    title: "Saved jobs",
    description: "Return to the roles you saved while browsing.",
    label: "View saved jobs",
  },
];

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome{user ? `, ${user.fullName}` : ""}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Your workspace is ready. Start from one of the actions below.
        </p>
        {user ? (
          <span className="mt-3 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {user.role.replace("_", " ")}
          </span>
        ) : null}
      </div>

      {user && !user.emailVerified ? (
        <ErrorState message="Your email is not verified yet. Verification keeps account recovery reliable." />
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Card key={action.to} title={action.title} description={action.description}>
            <Link to={action.to}>
              <Button variant="secondary">{action.label}</Button>
            </Link>
          </Card>
        ))}
      </div>

      <Card
        title="Keep your account ready"
        description="Use the verification page when you need to consume another local token."
      >
        <Link to="/verify-email">
          <Button variant="secondary">Verify an email token</Button>
        </Link>
      </Card>
    </div>
  );
}
