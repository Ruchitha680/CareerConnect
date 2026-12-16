import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { errorMessage } from "../../lib/api";
import { useAuth } from "./AuthProvider";

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (token.trim().length === 0) {
      setError("Enter the reset token");
      return;
    }
    if (password.length < 12) {
      setError("Password must be at least 12 characters");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await resetPassword(token.trim(), password);
      setDone(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Choose a new password" description="Use at least 12 characters.">
        {done ? (
          <>
            <Alert tone="success" title="Password updated">
              Sign in with your new password.
            </Alert>
            <Link
              to="/login"
              className="mt-4 inline-block text-sm text-indigo-600 dark:text-indigo-400"
            >
              Go to sign in
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <Alert tone="error" title="Reset failed">
                {error}
              </Alert>
            ) : null}
            <Field id="token" label="Reset token" value={token} onChange={setToken} required />
            <Field
              id="password"
              label="New password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              revealable
              required
            />
            <Field
              id="confirmation"
              label="Confirm password"
              type="password"
              value={confirmation}
              onChange={setConfirmation}
              autoComplete="new-password"
              revealable
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Updating…" : "Update password"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
