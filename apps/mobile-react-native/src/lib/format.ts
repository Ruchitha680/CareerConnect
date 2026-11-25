export function formatSalary(min: number | null, max: number | null): string {
  if (min === null && max === null) {
    return "Not specified";
  }
  const compact = (value: number) => `$${Math.round(value / 1000)}k`;
  if (min !== null && max !== null) {
    return `${compact(min)} - ${compact(max)}`;
  }
  return compact((min ?? max) as number);
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "Not scheduled";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
