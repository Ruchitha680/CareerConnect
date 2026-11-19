export function humanize(value: string): string {
  return value.replaceAll("_", " ").toLowerCase();
}

export function formatSalaryRange(job: {
  salaryMin: number | null;
  salaryMax: number | null;
}): string {
  if (job.salaryMin === null && job.salaryMax === null) {
    return "Salary not disclosed";
  }

  const formatter = new Intl.NumberFormat("en-IN");
  if (job.salaryMin !== null && job.salaryMax !== null) {
    return `${formatter.format(job.salaryMin)} – ${formatter.format(job.salaryMax)}`;
  }
  if (job.salaryMin !== null) {
    return `From ${formatter.format(job.salaryMin)}`;
  }
  if (job.salaryMax !== null) {
    return `Up to ${formatter.format(job.salaryMax)}`;
  }
  return "Salary not disclosed";
}

export function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : "Not set";
}

export function formatDateTime(value: string): string {
  return value ? value.replace("T", " ").slice(0, 16) : "Not set";
}
