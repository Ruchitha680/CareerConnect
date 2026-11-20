import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { errorMessage } from "../../lib/api";
import { useAuth } from "./AuthProvider";

export function VerifyEmailPage() {
  const { verifyEmail } = useAuth();
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (token.trim().length === 0) {
      setError("Enter the verification token");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await verifyEmail(token.trim());
      setDone(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Verify your email" description="Use the token from your registration message.">
        {done ? (
          <>
            <Alert tone="success" title="Email verified">
              Your account is ready. You can sign in now.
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
              <Alert tone="error" title="Verification failed">
                {error}
              </Alert>
            ) : null}
            <Field
              id="token"
              label="Verification token"
              value={token}
              onChange={setToken}
              error={error && token.trim().length === 0 ? error : undefined}
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Verifying…" : "Verify email"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
