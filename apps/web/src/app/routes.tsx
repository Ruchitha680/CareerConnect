import { Route, Routes } from "react-router-dom";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { InterviewPrepPage } from "../features/interview/InterviewPrepPage";
import { InterviewSessionPage } from "../features/interview/InterviewSessionPage";
import { ForgotPasswordPage } from "../features/auth/ForgotPasswordPage";
import { LoginPage } from "../features/auth/LoginPage";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { RegisterPage } from "../features/auth/RegisterPage";
import { ResetPasswordPage } from "../features/auth/ResetPasswordPage";
import { VerifyEmailPage } from "../features/auth/VerifyEmailPage";
import { JobDetailsPage } from "../features/jobs/JobDetailsPage";
import { JobsPage } from "../features/jobs/JobsPage";
import { SavedJobsPage } from "../features/jobs/SavedJobsPage";
import { LandingPage } from "../features/landing/LandingPage";
import { ResumeAnalysisPage } from "../features/resume/ResumeAnalysisPage";
import { ResumePage } from "../features/resume/ResumePage";
import { ApplicationDetailPage } from "../features/tracker/ApplicationDetailPage";
import { TrackerPage } from "../features/tracker/TrackerPage";
import { NotFoundPage } from "./NotFoundPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/saved" element={<SavedJobsPage />} />
        <Route path="/tracker" element={<TrackerPage />} />
        <Route path="/tracker/:id" element={<ApplicationDetailPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/resume/:id" element={<ResumeAnalysisPage />} />
        <Route path="/interview-prep" element={<InterviewPrepPage />} />
        <Route path="/interview-prep/:id" element={<InterviewSessionPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
