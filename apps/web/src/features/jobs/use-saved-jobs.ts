import { useCallback, useEffect, useMemo, useState } from "react";
import { errorMessage } from "../../lib/api";
import type { Job } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { listSavedJobs, saveJob, unsaveJob } from "./jobs-api";

export function useSavedJobs() {
  const { accessToken, user } = useAuth();
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setSavedJobs(await listSavedJobs(user.id, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const savedIds = useMemo(() => new Set(savedJobs.map((job) => job.id)), [savedJobs]);

  const toggleSave = useCallback(
    async (jobId: string) => {
      if (!accessToken || !user) {
        return;
      }
      try {
        if (savedIds.has(jobId)) {
          await unsaveJob(jobId, user.id, accessToken);
        } else {
          await saveJob(jobId, user.id, accessToken);
        }
        await load();
      } catch (cause) {
        setError(errorMessage(cause));
      }
    },
    [accessToken, user, savedIds, load],
  );

  return { savedJobs, savedIds, loading, error, toggleSave, reload: load };
}
