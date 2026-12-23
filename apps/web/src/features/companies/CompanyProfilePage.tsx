import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field, SelectField, TextareaField } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDate } from "../../lib/format";
import type { Company, CompanyReview, CompanyReviews, Job } from "../../types/jobs";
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

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span
      aria-label={`${rating} out of 5 stars`}
      className="text-sm tracking-wide text-amber-500 dark:text-amber-400"
    >
      {"★".repeat(rating)}
      {"☆".repeat(Math.max(0, 5 - rating))}
    </span>
  );
}

interface ReviewFormProps {
  mode: "create" | "edit";
  rating: string;
  onRatingChange: (value: string) => void;
  title: string;
  onTitleChange: (value: string) => void;
  body: string;
  onBodyChange: (value: string) => void;
  submitting: boolean;
  error: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel?: () => void;
}

function ReviewForm({
  mode,
  rating,
  onRatingChange,
  title,
  onTitleChange,
  body,
  onBodyChange,
  submitting,
  error,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  return (
    <section className="rounded-xl border border-brand-100 bg-brand-50/50 p-5 dark:border-brand-950 dark:bg-brand-950/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          {mode === "create" ? "Share your experience" : "Edit your review"}
        </h3>
        <StarDisplay rating={Number(rating) || 0} />
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <SelectField id="rating" label="Rating" value={rating} onChange={onRatingChange}>
          {RATING_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option} {option === 1 ? "star" : "stars"}
            </option>
          ))}
        </SelectField>
        <Field
          id="reviewTitle"
          label="Title (optional)"
          value={title}
          onChange={onTitleChange}
          placeholder="Great place to grow"
        />
        <TextareaField
          id="reviewBody"
          label="Your review"
          value={body}
          onChange={onBodyChange}
          rows={4}
          placeholder="What was it like to work here?"
        />
        {error ? (
          <Alert
            tone="error"
            title={mode === "create" ? "Review not submitted" : "Review not updated"}
          >
            <p>{error}</p>
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={submitting}>
            {submitting
              ? mode === "create"
                ? "Submitting…"
                : "Saving…"
              : mode === "create"
                ? "Submit review"
                : "Save changes"}
          </Button>
          {onCancel ? (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}

function ReviewItem({ review, isMine }: { review: CompanyReview; isMine: boolean }) {
  return (
    <li className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {review.title || "Anonymous review"}
            </h3>
            {isMine ? <Badge tone="brand">Your review</Badge> : null}
          </div>
          {review.createdAt ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatDate(review.createdAt)}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <StarDisplay rating={review.rating} />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {review.rating} / 5
          </span>
        </div>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
        {review.body}
      </p>
    </li>
  );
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

  const myReview = reviews?.reviews.find((r) => r.seekerId === user?.id) ?? null;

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
      if (editing && myReview) {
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
      } else {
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
      }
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
  const canReview = Boolean(reviews && user && !myReview);

  return (
    <div className="space-y-6">
      <Link
        to="/jobs"
        className="inline-block text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
      >
        ← Back to jobs
      </Link>

      <Card className="overflow-hidden p-0">
        <div className="bg-gradient-to-br from-brand-50 via-white to-brand-100/40 p-6 dark:from-brand-950/60 dark:via-slate-900 dark:to-slate-900">
          <div className="flex flex-wrap items-center gap-5">
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={`${company.name} logo`}
                className="h-20 w-20 rounded-2xl border border-slate-200 object-cover shadow-sm dark:border-slate-700"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white shadow-sm"
              >
                {initials(company.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{company.name}</h1>
              {company.website ? (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
                >
                  {company.website}
                  <span aria-hidden="true" className="ml-1">
                    ↗
                  </span>
                </a>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {reviews && reviews.reviewCount > 0 ? (
                  <>
                    <Badge tone="warning">
                      <span className="text-amber-700 dark:text-amber-300">
                        {reviews.averageRating.toFixed(1)} ★
                      </span>
                    </Badge>
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      {ratingLabel(reviews.reviewCount)}
                    </span>
                  </>
                ) : (
                  <Badge tone="brand">New on CareerConnect</Badge>
                )}
                <Badge>
                  {jobs.length} {jobs.length === 1 ? "open role" : "open roles"}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card title="About the company">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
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
            <ul className="space-y-3">
              {reviews?.reviews.map((review) => (
                <ReviewItem key={review.id} review={review} isMine={review.seekerId === user?.id} />
              ))}
            </ul>
          )}

          {isSeeker ? (
            submitted && canReview ? (
              <Alert tone="success" title="Review submitted">
                <p>Thanks for sharing your experience.</p>
              </Alert>
            ) : editing && myReview ? (
              <ReviewForm
                mode="edit"
                rating={rating}
                onRatingChange={setRating}
                title={reviewTitle}
                onTitleChange={setReviewTitle}
                body={reviewBody}
                onBodyChange={setReviewBody}
                submitting={submitting}
                error={formError}
                onSubmit={handleReviewSubmit}
                onCancel={() => {
                  setEditing(false);
                  setFormError(null);
                }}
              />
            ) : canReview ? (
              <ReviewForm
                mode="create"
                rating={rating}
                onRatingChange={setRating}
                title={reviewTitle}
                onTitleChange={setReviewTitle}
                body={reviewBody}
                onBodyChange={setReviewBody}
                submitting={submitting}
                error={formError}
                onSubmit={handleReviewSubmit}
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  You have already reviewed this company.
                </p>
                {formError ? (
                  <Alert tone="error" title="Review not updated">
                    <p>{formError}</p>
                  </Alert>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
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
