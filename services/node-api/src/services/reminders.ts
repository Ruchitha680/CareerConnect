import type { InterviewRecord } from "./java-service";

export function findDueReminders(
  interviews: InterviewRecord[],
  now: Date,
  windowMinutes = 60,
): InterviewRecord[] {
  const from = now.getTime();
  const until = from + windowMinutes * 60 * 1000;
  return interviews.filter((interview) => {
    if (interview.status !== "SCHEDULED") {
      return false;
    }
    const scheduled = new Date(interview.scheduledAt).getTime();
    return Number.isFinite(scheduled) && scheduled > from && scheduled <= until;
  });
}
