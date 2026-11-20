import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { useAuth } from "../auth/AuthProvider";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome{user ? `, ${user.fullName}` : ""}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Your workspace is ready. Feature cards arrive in the phases ahead.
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
        <EmptyState
          title="No applications yet"
          description="Applied roles will appear here once the tracker is built in Phase 7."
        />
        <EmptyState
          title="No saved jobs yet"
          description="Save interesting roles while browsing the job search screens."
        />
        <EmptyState
          title="No interviews yet"
          description="Scheduled interviews will be listed with date, mode and status."
        />
      </div>

      <Card
        title="Next step"
        description="Finish setting up your account before features are added."
      >
        <Link to="/verify-email">
          <Button variant="secondary">Verify an email token</Button>
        </Link>
      </Card>
    </div>
  );
}
