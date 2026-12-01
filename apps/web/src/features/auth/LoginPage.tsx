import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { errorMessage } from "../../lib/api";
import { AuthShell } from "./AuthShell";
import { useAuth } from "./AuthProvider";

interface FormErrors {
  email?: string;
  password?: string;
  submit?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const destination = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (password.length === 0) {
      nextErrors.password = "Enter your password";
    }
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(destination, { replace: true });
    } catch (error) {
      setErrors({ submit: errorMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <Card
        title="Welcome back"
        description="Sign in to continue to CareerConnect."
        className="w-full shadow-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errors.submit ? (
            <Alert tone="error" title="Sign in failed">
              {errors.submit}
            </Alert>
          ) : null}
          <Field
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            error={errors.email}
            required
          />
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            error={errors.password}
            revealable
            required
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <div className="mt-4 flex justify-between text-sm text-brand-600 dark:text-brand-400">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Create an account</Link>
        </div>
      </Card>
    </AuthShell>
  );
}
