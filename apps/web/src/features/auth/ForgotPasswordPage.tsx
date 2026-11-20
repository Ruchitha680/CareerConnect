import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { errorMessage } from "../../lib/api";
import { useAuth } from "./AuthProvider";

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const result = await forgotPassword(email.trim());
      setResetToken(result.token ?? null);
      setSubmitted(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card
        title="Reset your password"
        description="We will send a single-use reset link if the account exists."
      >
        {submitted ? (
          <>
            <Alert tone="success" title="Request received">
              If an account exists for that email, a reset link is on its way.
            </Alert>
            {resetToken ? (
              <Link
                to={`/reset-password?token=${encodeURIComponent(resetToken)}`}
                className="mt-4 block break-all text-sm text-indigo-600 dark:text-indigo-400"
              >
                Local development reset link: {resetToken}
              </Link>
            ) : null}
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <Alert tone="error" title="Request failed">
                {error}
              </Alert>
            ) : null}
            <Field
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        )}
        <Link
          to="/login"
          className="mt-4 inline-block text-sm text-indigo-600 dark:text-indigo-400"
        >
          Back to sign in
        </Link>
      </Card>
    </div>
  );
}
