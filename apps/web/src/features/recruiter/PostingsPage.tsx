import { useState, type FormEvent } from "react";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../auth/AuthProvider";
import {
  useCreateJobPostingMutation,
  useRecruiterPostingsQuery,
  useSetJobPostingStatusMutation,
} from "../graphql/workspace";

const emptyForm = {
  companyId: "",
  title: "",
  description: "",
  location: "",
  workMode: "REMOTE",
  employmentType: "FULL_TIME",
  experienceLevel: "MID",
  salaryMin: "0",
  salaryMax: "0",
  skills: "",
};

export function PostingsPage() {
  const { user } = useAuth();
  const recruiterId = user?.id ?? "";
  const { data, loading, error, refetch } = useRecruiterPostingsQuery({ recruiterId });
  const [createPosting, { loading: creating, error: createError }] = useCreateJobPostingMutation();
  const [setStatus, { error: statusError }] = useSetJobPostingStatusMutation();
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  if (!user) {
    return <ErrorState message="Sign in as a recruiter to manage postings." />;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    try {
      await createPosting({
        variables: {
          input: {
            companyId: form.companyId,
            recruiterId,
            title: form.title,
            description: form.description,
            location: form.location,
            workMode: form.workMode,
            employmentType: form.employmentType,
            experienceLevel: form.experienceLevel,
            salaryMin: Number(form.salaryMin),
            salaryMax: Number(form.salaryMax),
            status: "DRAFT",
            skills: form.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean),
          },
        },
      });
      setForm(emptyForm);
      setMessage("Posting saved as a draft.");
      await refetch();
    } catch {
      setMessage("");
    }
  }

  async function changeStatus(id: string, status: string) {
    await setStatus({ variables: { id, status } });
    await refetch();
  }

  const postings = data?.recruiterPostings ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job postings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Create drafts, publish them and close them when hiring is finished.
        </p>
      </div>

      {loading ? <Spinner label="Loading postings" /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {createError ? <ErrorState message={createError.message} /> : null}
      {statusError ? <ErrorState message={statusError.message} /> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      <Card title="New posting" description="Drafts stay private until you publish them">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => void submit(event)}>
          <Field
            id="companyId"
            label="Company ID"
            value={form.companyId}
            onChange={(companyId) => setForm({ ...form, companyId })}
            required
          />
          <Field
            id="title"
            label="Title"
            value={form.title}
            onChange={(title) => setForm({ ...form, title })}
            required
          />
          <Field
            id="location"
            label="Location"
            value={form.location}
            onChange={(location) => setForm({ ...form, location })}
            required
          />
          <Field
            id="skills"
            label="Skills (comma separated)"
            value={form.skills}
            onChange={(skills) => setForm({ ...form, skills })}
          />
          <Field
            id="salaryMin"
            label="Minimum salary"
            type="number"
            value={form.salaryMin}
            onChange={(salaryMin) => setForm({ ...form, salaryMin })}
          />
          <Field
            id="salaryMax"
            label="Maximum salary"
            type="number"
            value={form.salaryMax}
            onChange={(salaryMax) => setForm({ ...form, salaryMax })}
          />
          <div className="space-y-1">
            <label htmlFor="description" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={creating}>
              {creating ? "Saving…" : "Create draft"}
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Your postings" description="Status changes are sent through the Node BFF">
        {postings.length === 0 ? (
          <EmptyState title="No postings yet" description="Create your first draft above." />
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {postings.map((posting) => (
              <li
                key={posting.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{posting.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {posting.companyName} · {posting.location} · {posting.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for ${posting.title}`}
                    value={posting.status}
                    onChange={(event) => void changeStatus(posting.id, event.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
