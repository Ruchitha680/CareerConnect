import { Link } from "react-router-dom";
import { LegalPage } from "./LegalPage";

const sections = [
  {
    title: "Acceptance of terms",
    body: [
      "By creating an account or using CareerConnect, you agree to these terms. If you do not agree, please do not use the platform.",
    ],
  },
  {
    title: "Your account",
    body: [
      "You are responsible for keeping your login credentials secure and for activity that happens under your account.",
      "You must provide accurate information and be old enough to enter into a binding agreement in your region.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "Do not post false, misleading, or discriminatory job listings, spam other users, or attempt to disrupt the service.",
      "Do not scrape, reverse engineer, or misuse the platform, and respect the rights of employers, recruiters, and other job seekers.",
    ],
  },
  {
    title: "Job listings and third-party content",
    body: [
      "Job postings may come from employers and recruiters. We review reports but do not guarantee the accuracy of every listing.",
      "Always verify role details, compensation, and company information before applying or accepting an offer.",
    ],
  },
  {
    title: "Resume and interview tools",
    body: [
      "Resume analysis and interview feedback are guidance tools. They do not guarantee interviews, offers, or employment outcomes.",
      "You retain ownership of the content you upload and grant us permission to process it to provide these features.",
    ],
  },
  {
    title: "Subscriptions and billing",
    body: [
      "Paid plans renew automatically until cancelled. Prices and plan features may change with notice before your next billing cycle.",
      "You can cancel at any time; access continues until the end of the current billing period.",
    ],
  },
  {
    title: "Termination",
    body: [
      "You may close your account at any time. We may suspend or terminate accounts that violate these terms or put other users at risk.",
    ],
  },
  {
    title: "Limitation of liability",
    body: [
      "The platform is provided on an as-is basis. To the extent permitted by law, CareerConnect is not liable for indirect or consequential damages arising from your use of the service.",
    ],
  },
  {
    title: "Contact",
    body: ["Questions about these terms can be sent through our contact page."],
  },
];

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 2, 2026"
      intro="These terms govern your use of CareerConnect. Please read them carefully before using the platform."
      idPrefix="terms"
      sections={sections}
      footer={
        <>
          See also our{" "}
          <Link
            to="/privacy"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Privacy Policy
          </Link>{" "}
          or{" "}
          <Link
            to="/contact"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            contact us
          </Link>{" "}
          with any questions.
        </>
      }
    />
  );
}
