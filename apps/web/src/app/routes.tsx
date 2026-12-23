import { Route, Routes } from "react-router-dom";
import { AdminAnalyticsPage } from "../features/admin/AdminAnalyticsPage";
import { AdminModerationPage } from "../features/admin/AdminModerationPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { InterviewPrepPage } from "../features/interview/InterviewPrepPage";
import { InterviewSessionPage } from "../features/interview/InterviewSessionPage";
import { ForgotPasswordPage } from "../features/auth/ForgotPasswordPage";
import { LoginPage } from "../features/auth/LoginPage";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { RequireRole } from "../features/auth/RequireRole";
import { RegisterPage } from "../features/auth/RegisterPage";
import { ResetPasswordPage } from "../features/auth/ResetPasswordPage";
import { VerifyEmailPage } from "../features/auth/VerifyEmailPage";
import { CompanyProfilePage } from "../features/companies/CompanyProfilePage";
import { JobDetailsPage } from "../features/jobs/JobDetailsPage";
import { JobsPage } from "../features/jobs/JobsPage";
import { SavedJobsPage } from "../features/jobs/SavedJobsPage";
import { LandingPage } from "../features/landing/LandingPage";
import { NotificationsPage } from "../features/notifications/NotificationsPage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { AboutPage } from "../features/pages/AboutPage";
import { ContactPage } from "../features/pages/ContactPage";
import { FaqPage } from "../features/pages/FaqPage";
import { FeaturesPage } from "../features/pages/FeaturesPage";
import { PricingPage } from "../features/pages/PricingPage";
import { PrivacyPage } from "../features/pages/PrivacyPage";
import { ResourcesPage } from "../features/pages/ResourcesPage";
import { TermsPage } from "../features/pages/TermsPage";
import { ApplicantsPage } from "../features/recruiter/ApplicantsPage";
import { InterviewsPage } from "../features/recruiter/InterviewsPage";
import { PostingsPage } from "../features/recruiter/PostingsPage";
import { RecruiterDashboardPage } from "../features/recruiter/RecruiterDashboardPage";
import { ResumeAnalysisPage } from "../features/resume/ResumeAnalysisPage";
import { ResumePage } from "../features/resume/ResumePage";
import { ApplicationDetailPage } from "../features/tracker/ApplicationDetailPage";
import { TrackerPage } from "../features/tracker/TrackerPage";
import { NotFoundPage } from "./NotFoundPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/resources" element={<ResourcesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/companies/:id" element={<CompanyProfilePage />} />
        <Route path="/saved" element={<SavedJobsPage />} />
        <Route path="/tracker" element={<TrackerPage />} />
        <Route path="/tracker/:id" element={<ApplicationDetailPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/resume/:id" element={<ResumeAnalysisPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/interview-prep" element={<InterviewPrepPage />} />
        <Route path="/interview-prep/:id" element={<InterviewSessionPage />} />
        <Route element={<RequireRole roles={["RECRUITER"]} />}>
          <Route path="/recruiter" element={<RecruiterDashboardPage />} />
          <Route path="/recruiter/postings" element={<PostingsPage />} />
          <Route path="/recruiter/applicants" element={<ApplicantsPage />} />
          <Route path="/recruiter/interviews" element={<InterviewsPage />} />
        </Route>
        <Route element={<RequireRole roles={["ADMIN"]} />}>
          <Route path="/admin/moderation" element={<AdminModerationPage />} />
          <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
