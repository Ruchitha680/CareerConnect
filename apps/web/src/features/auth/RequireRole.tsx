import { Navigate, Outlet } from "react-router-dom";
import type { Role } from "@careerconnect/shared-types";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "./AuthProvider";

export function RequireRole({ roles }: { roles: Role[] }) {
  const { status, user } = useAuth();

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <Spinner label="Checking your role…" />
      </div>
    );
  }

  if (status === "anonymous") {
    return <Navigate to="/login" replace />;
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
