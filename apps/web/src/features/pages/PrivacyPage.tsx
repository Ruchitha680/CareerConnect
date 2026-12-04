import { Link } from "react-router-dom";
import { LegalPage } from "./LegalPage";

const sections = [
  {
    title: "Information we collect",
    body: [
      "Account details such as your name, email address, and role. This lets you sign in and personalizes your workspace.",
      "Profile and job-search activity, including saved jobs, applications, interview notes, and resume uploads you choose to add.",
      "Usage data such as pages visited and actions taken, used in aggregate to improve reliability and the experience.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "To provide core features like job search, application tracking, resume analysis, and interview preparation.",
      "To send notifications you request, such as application updates and interview reminders.",
      "To keep the platform safe by detecting abuse, reviewing reported postings, and enforcing our terms.",
    ],
  },
  {
    title: "Resume and AI processing",
    body: [
      "Resume analysis runs against your uploaded file to extract skills and generate suggestions. Results are stored with your workspace so you can revisit them.",
      "Offline scoring is designed so core preparation features remain usable without sharing more data than necessary.",
    ],
  },
  {
    title: "Sharing and disclosure",
    body: [
      "We do not sell your personal information. We share data only with service providers needed to run the product, or when required by law.",
      "Recruiters only see the application information you submit to their postings through the platform.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can update your profile, delete saved jobs, remove resumes, and manage notification preferences from your account.",
      "You may request export or deletion of your account data by contacting support.",
    ],
  },
  {
    title: "Security",
    body: [
      "We use access controls, role-based permissions, and encrypted connections to protect your data. No system is perfectly secure, so please use a strong unique password.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this policy as the product evolves. Significant changes will be communicated through the platform or by email.",
    ],
  },
];

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2, 2026"
      intro="This policy explains what information CareerConnect collects, how we use it, and the choices you have. We aim to collect only what we need to run your job search."
      idPrefix="privacy"
      sections={sections}
      footer={
        <>
          Questions about your data? Visit the{" "}
          <Link
            to="/contact"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            contact page
          </Link>{" "}
          or read our{" "}
          <Link
            to="/terms"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Terms of Service
          </Link>
          .
        </>
      }
    />
  );
}
