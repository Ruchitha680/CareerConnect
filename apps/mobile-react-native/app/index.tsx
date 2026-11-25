import { useEffect } from "react";
import { Redirect, useRouter } from "expo-router";
import { LoadingState } from "../src/components/ui";
import { useAuth } from "../src/features/auth/AuthProvider";

export default function IndexScreen() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/(app)/jobs");
    } else if (status === "anonymous") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <LoadingState message="Restoring your session..." />;
  }
  return <Redirect href={status === "authenticated" ? "/(app)/jobs" : "/login"} />;
}
