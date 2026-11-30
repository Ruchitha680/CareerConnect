import { useState } from "react";
import type { FormEvent } from "react";
import { ROLES } from "@careerconnect/shared-types";
import type { Role } from "@careerconnect/shared-types";
import { Link } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { errorMessage } from "../../lib/api";
import { AuthShell } from "./AuthShell";
import { useAuth } from "./AuthProvider";

const roleLabels: Record<Role, string> = {
  JOB_SEEKER: "Job seeker",
  RECRUITER: "Recruiter",
  ADMIN: "Admin",
};

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  submit?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("JOB_SEEKER");
  const [errors, setErrors] = useState<FormErrors>({});
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (password.length < 12) {
      nextErrors.password = "Password must be at least 12 characters";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(nextErrors);
    if (
      nextErrors.fullName ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      setVerificationToken(result.verificationToken ?? null);
    } catch (cause) {
      setErrors({ submit: errorMessage(cause) });
    } finally {
      setSubmitting(false);
    }
  }

  if (verificationToken !== null) {
    return (
      <AuthShell>
        <Card title="Account created" className="w-full shadow-lg">
          <Alert tone="success" title="Check your email">
            We created your account. Verify your email before signing in.
          </Alert>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Local development returns the token in the response:
          </p>
          <Link
            className="mt-2 block break-all text-sm text-brand-600 dark:text-brand-300"
            to={`/verify-email?token=${encodeURIComponent(verificationToken)}`}
          >
            Verify {verificationToken}
          </Link>
          <Link
            to="/login"
            className="mt-4 inline-block text-sm text-brand-600 dark:text-brand-300"
          >
            Back to sign in
          </Link>
        </Card>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Card
        title="Create your account"
        description="Choose the role that matches how you will use CareerConnect."
        className="w-full shadow-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errors.submit ? (
            <Alert tone="error" title="Registration failed">
              {errors.submit}
            </Alert>
          ) : null}
          <Field
            id="fullName"
            label="Full name"
            value={fullName}
            onChange={setFullName}
            autoComplete="name"
            error={errors.fullName}
            required
          />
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
            autoComplete="new-password"
            error={errors.password}
            required
          />
          <Field
            id="confirmPassword"
            label="Confirm password"
            type="password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            error={errors.confirmPassword}
            required
          />
          <div className="space-y-1">
            <label
              htmlFor="role"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Role
            </label>
            <select
              id="role"
              name="role"
              value={role}
              onChange={(event) => setRole(event.target.value as Role)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {ROLES.map((option) => (
                <option key={option} value={option}>
                  {roleLabels[option]}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Already registered?{" "}
          <Link to="/login" className="text-brand-600 dark:text-brand-300">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthShell>
  );
}
