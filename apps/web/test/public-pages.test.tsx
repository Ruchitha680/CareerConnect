import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { FaqPage } from "../src/features/pages/FaqPage";
import { PricingPage } from "../src/features/pages/PricingPage";
import { PrivacyPage } from "../src/features/pages/PrivacyPage";
import { ResourcesPage } from "../src/features/pages/ResourcesPage";
import { TermsPage } from "../src/features/pages/TermsPage";

function renderPage(element: ReactNode) {
  return render(<MemoryRouter>{element}</MemoryRouter>);
}

test("pricing page lists plans and the popular plan", () => {
  renderPage(<PricingPage />);

  expect(screen.getByRole("heading", { name: /plans that grow/i })).toBeInTheDocument();
  expect(screen.getByText("Starter")).toBeInTheDocument();
  expect(screen.getByText("Pro")).toBeInTheDocument();
  expect(screen.getByText("Teams")).toBeInTheDocument();
  expect(screen.getByText(/most popular/i)).toBeInTheDocument();
});

test("resources page filters articles by category", async () => {
  const user = userEvent.setup();
  renderPage(<ResourcesPage />);

  expect(screen.getByText("How to tailor your resume for every application")).toBeInTheDocument();
  expect(screen.getByText(/answering behavioral questions/i)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Offers" }));

  expect(screen.getByText(/negotiating your offer/i)).toBeInTheDocument();
  expect(
    screen.queryByText("How to tailor your resume for every application"),
  ).not.toBeInTheDocument();
});

test("faq page groups questions and links to support", () => {
  renderPage(<FaqPage />);

  expect(screen.getByRole("heading", { name: /frequently asked questions/i })).toBeInTheDocument();
  expect(screen.getByText("Getting started")).toBeInTheDocument();
  expect(screen.getByText("How do I create an account?")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Contact support" })).toHaveAttribute("href", "/contact");
});

test("privacy page shows the table of contents", () => {
  renderPage(<PrivacyPage />);

  expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Information we collect" })).toBeInTheDocument();
});

test("terms page shows usage sections", () => {
  renderPage(<TermsPage />);

  expect(screen.getByRole("heading", { name: "Terms of Service" })).toBeInTheDocument();
  expect(screen.getByText("Acceptable use")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
});
