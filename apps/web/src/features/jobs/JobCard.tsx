import { Link } from "react-router-dom";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { formatSalaryRange, humanize } from "../../lib/format";
import type { Job } from "../../types/jobs";

interface JobCardProps {
  job: Job;
  saved?: boolean;
  onToggleSave?: (jobId: string) => void;
  saving?: boolean;
}

export function JobCard({ job, saved = false, onToggleSave, saving = false }: JobCardProps) {
  const summary =
    job.description.length > 180 ? `${job.description.slice(0, 180)}…` : job.description;

  return (
    <Card
      title={job.title}
      description={`${job.companyName} · ${job.location || "Location flexible"}`}
    >
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <Badge tone="brand">{humanize(job.workMode)}</Badge>
        <Badge>{humanize(job.employmentType)}</Badge>
        <Badge>{humanize(job.experienceLevel)}</Badge>
      </div>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{summary}</p>
      <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
        {formatSalaryRange(job)}
      </p>
      {job.skills.length > 0 ? (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Skills: {job.skills.join(", ")}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/jobs/${job.id}`}>
          <Button variant="secondary">View details</Button>
        </Link>
        <Link to={`/companies/${job.companyId}`}>
          <Button variant="ghost">View company</Button>
        </Link>
        {onToggleSave ? (
          <Button onClick={() => onToggleSave(job.id)} disabled={saving} variant="ghost">
            {saved ? "Saved" : "Save job"}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
