import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import type { Company, CompanyReviews, Job } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { JobCard } from "../jobs/JobCard";
import { searchJobs } from "../jobs/jobs-api";
import { useSavedJobs } from "../jobs/use-saved-jobs";
import {
  createCompanyReview,
  deleteMyCompanyReview,
  getCompany,
  listCompanyReviews,
  updateMyCompanyReview,
} from "./company-api";

const RATING_OPTIONS = [5, 4, 3, 2, 1];

function ratingLabel(reviewCount: number) {
  return reviewCount === 1 ? "1 review" : `${reviewCount} reviews`;
}

export function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const saved = useSavedJobs();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [reviews, setReviews] = useState<CompanyReviews | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState("5");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken || !id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [companyResult, jobsResult, reviewsResult] = await Promise.all([
        getCompany(id, accessToken),
        searchJobs({ companyId: id, page: 0, size: 9 }, accessToken),
        listCompanyReviews(id, accessToken),
      ]);
      setCompany(companyResult);
      setJobs(jobsResult.content);
      setReviews(reviewsResult);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    void load();
  }, [load]);

  const refreshReviews = useCallback(async () => {
    if (!accessToken || !id) {
      return;
    }
    try {
      setReviews(await listCompanyReviews(id, accessToken));
    } catch (cause) {
      setFormError(errorMessage(cause));
    }
  }, [accessToken, id]);

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !user || !id) {
      return;
    }
    if (!reviewBody.trim()) {
      setFormError("Write a short review before submitting.");
      return;
    }
    setFormError(null);
    setSubmitted(false);
    setSubmitting(true);
    try {
      await createCompanyReview(
        id,
        {
          rating: Number(rating),
          title: reviewTitle.trim(),
          body: reviewBody.trim(),
        },
        accessToken,
      );
      setReviewTitle("");
      setReviewBody("");
      setRating("5");
      setSubmitted(true);
      await refreshReviews();
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || saved.loading) {
    return <Spinner label="Loading company" />;
  }

  if (error || !company) {
    return (
      <ErrorState message={error ?? "This company is not available."} onRetry={() => void load()} />
    );
  }

  const isSeeker = user?.role === "JOB_SEEKER";
  const myReview = reviews?.reviews.find((r) => r.seekerId === user?.id) ?? null;
  const canReview = Boolean(reviews && user && !myReview);

  return (
    <div className="space-y-6">
      <div>
        <Link to="/jobs" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
          ← Back to jobs
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={`${company.name} logo`}
              className="h-16 w-16 rounded-xl object-cover"
            />
          ) : null}
          <div>
            <h1 className="text-2xl font-bold">{company.name}</h1>
            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {company.website}
              </a>
            ) : null}
            {reviews && reviews.reviewCount > 0 ? (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-amber-500">
                  {reviews.averageRating.toFixed(1)} ★
                </span>{" "}
                · {ratingLabel(reviews.reviewCount)}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <Card title="About the company">
        <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
          {company.description || "No company description yet."}
        </p>
      </Card>

      <Card title="Reviews">
        <div className="space-y-5">
          {reviews && reviews.reviewCount === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No reviews yet. Be the first to share your experience.
            </p>
          ) : (
            <ul className="space-y-4">
              {reviews?.reviews.map((review) => (
                <li
                  key={review.id}
                  className="border-b border-slate-200 pb-4 last:border-b-0 last:pb-0 dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {review.title || "Anonymous review"}
                    </h3>
                    <span className="text-sm font-semibold text-amber-500">
                      {review.rating} / 5 ★
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                    {review.body}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {isSeeker ? (
            submitted ? (
              <Alert tone="success" title="Review submitted">
                <p>Thanks for sharing your experience.</p>
              </Alert>
            ) : canReview ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label
                    htmlFor="rating"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Rating
                  </label>
                  <select
                    id="rating"
                    value={rating}
                    onChange={(event) => setRating(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
                  >
                    {RATING_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option} {option === 1 ? "star" : "stars"}
                      </option>
                    ))}
                  </select>
                </div>
                <Field
                  id="reviewTitle"
                  label="Title (optional)"
                  value={reviewTitle}
                  onChange={setReviewTitle}
                  placeholder="Great place to grow"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="reviewBody"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Your review
                  </label>
                  <textarea
                    id="reviewBody"
                    value={reviewBody}
                    onChange={(event) => setReviewBody(event.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
                  />
                </div>
                {formError ? (
                  <Alert tone="error" title="Review not submitted">
                    <p>{formError}</p>
                  </Alert>
                ) : null}
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit review"}
                </Button>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  You have already reviewed this company.
                </p>
                {editing && myReview ? (
                  <form
                    className="space-y-4"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      if (!accessToken || !id) return;
                      if (!reviewBody.trim()) {
                        setFormError("Write a short review before submitting.");
                        return;
                      }
                      setFormError(null);
                      setSubmitting(true);
                      try {
                        await updateMyCompanyReview(
                          id,
                          {
                            rating: Number(rating),
                            title: reviewTitle.trim(),
                            body: reviewBody.trim(),
                          },
                          accessToken,
                        );
                        setEditing(false);
                        setSubmitted(false);
                        await refreshReviews();
                      } catch (cause) {
                        setFormError(errorMessage(cause));
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                  >
                    <div className="space-y-1">
                      <label
                        htmlFor="editRating"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                      >
                        Rating
                      </label>
                      <select
                        id="editRating"
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        {RATING_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option} {option === 1 ? "star" : "stars"}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Field
                      id="editReviewTitle"
                      label="Title (optional)"
                      value={reviewTitle}
                      onChange={setReviewTitle}
                    />
                    <div className="space-y-1">
                      <label
                        htmlFor="editReviewBody"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                      >
                        Your review
                      </label>
                      <textarea
                        id="editReviewBody"
                        value={reviewBody}
                        onChange={(e) => setReviewBody(e.target.value)}
                        rows={4}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                    {formError ? (
                      <Alert tone="error" title="Review not updated">
                        <p>{formError}</p>
                      </Alert>
                    ) : null}
                    <div className="flex gap-2">
                      <Button type="submit" disabled={submitting}>
                        {submitting ? "Saving…" : "Save changes"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setEditing(false);
                          setFormError(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (!myReview) return;
                        setRating(String(myReview.rating));
                        setReviewTitle(myReview.title ?? "");
                        setReviewBody(myReview.body);
                        setSubmitted(false);
                        setFormError(null);
                        setEditing(true);
                      }}
                    >
                      Edit my review
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={deleting}
                      onClick={async () => {
                        if (!accessToken || !id) return;
                        setFormError(null);
                        setDeleting(true);
                        try {
                          await deleteMyCompanyReview(id, accessToken);
                          setSubmitted(false);
                          setEditing(false);
                          await refreshReviews();
                        } catch (cause) {
                          setFormError(errorMessage(cause));
                        } finally {
                          setDeleting(false);
                        }
                      }}
                    >
                      {deleting ? "Deleting…" : "Delete my review"}
                    </Button>
                  </div>
                )}
              </div>
            )
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Switch to a job-seeker account to write a review.
            </p>
          )}
        </div>
      </Card>

      <div>
        <h2 className="text-lg font-semibold">Open roles</h2>
        {saved.error ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{saved.error}</p>
        ) : null}
        {jobs.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No open roles right now"
              description="This company has no published jobs at the moment."
            />
          </div>
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                saved={saved.savedIds.has(job.id)}
                onToggleSave={(jobId) => void saved.toggleSave(jobId)}
                saving={saved.loading}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
