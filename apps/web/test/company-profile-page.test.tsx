import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { CompanyProfilePage } from "../src/features/companies/CompanyProfilePage";
import * as companyApi from "../src/features/companies/company-api";
import * as jobsApi from "../src/features/jobs/jobs-api";
import type { CompanyReview, CompanyReviews } from "../src/types/jobs";
import { mockAuth, sampleUser } from "./auth-mock";
import { pagedJobs, sampleJob } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/companies/company-api");
jest.mock("../src/features/jobs/jobs-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedCompanyApi = jest.mocked(companyApi);
const mockedJobsApi = jest.mocked(jobsApi);

const companyId = sampleJob.companyId;

const emptyReviews: CompanyReviews = {
  companyId,
  averageRating: 0,
  reviewCount: 0,
  reviews: [],
};

const sampleReview: CompanyReview = {
  id: "80000000-0000-4000-8000-000000000001",
  companyId,
  seekerId: "90000000-0000-4000-8000-000000000001",
  rating: 5,
  title: "Great engineering culture",
  body: "Supportive mentors and clear growth paths.",
  createdAt: "2026-02-01T09:00:00Z",
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[`/companies/${companyId}`]}>
      <Routes>
        <Route path="/companies/:id" element={<CompanyProfilePage />} />
        <Route path="/jobs" element={<p>Jobs list</p>} />
        <Route path="/jobs/:id" element={<p>Job details</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedCompanyApi.getCompany.mockResolvedValue({
    id: companyId,
    name: "TechNova",
    website: "https://technova.example.com",
    logoUrl: null,
    description: "Builds hiring tools.",
    createdAt: "2026-01-01T00:00:00Z",
  });
  mockedCompanyApi.listCompanyReviews.mockResolvedValue(emptyReviews);
  mockedCompanyApi.createCompanyReview.mockResolvedValue(sampleReview);
  mockedCompanyApi.updateMyCompanyReview.mockResolvedValue({ ...sampleReview, rating: 4 });
  mockedCompanyApi.deleteMyCompanyReview.mockResolvedValue(undefined);
  mockedJobsApi.searchJobs.mockResolvedValue({ ...pagedJobs, content: [sampleJob] });
  mockedJobsApi.listSavedJobs.mockResolvedValue([]);
  mockedJobsApi.saveJob.mockResolvedValue(undefined);
  mockedJobsApi.unsaveJob.mockResolvedValue(undefined);
});

test("company profile shows company details and open roles", async () => {
  renderPage();

  expect(await screen.findByRole("heading", { name: "TechNova" })).toBeInTheDocument();
  expect(screen.getByText("Builds hiring tools.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "https://technova.example.com" })).toHaveAttribute(
    "href",
    "https://technova.example.com",
  );
  expect(await screen.findByRole("heading", { name: "Java Developer" })).toBeInTheDocument();
  expect(mockedCompanyApi.getCompany).toHaveBeenCalledWith(companyId, "access-token");
  expect(mockedJobsApi.searchJobs).toHaveBeenCalledWith(
    { companyId, page: 0, size: 9 },
    "access-token",
  );
  expect(mockedCompanyApi.listCompanyReviews).toHaveBeenCalledWith(companyId, "access-token");
});

test("company profile shows the average rating and review list", async () => {
  mockedCompanyApi.listCompanyReviews.mockResolvedValue({
    companyId,
    averageRating: 4.5,
    reviewCount: 2,
    reviews: [
      sampleReview,
      {
        ...sampleReview,
        id: "review-2",
        rating: 4,
        title: "Solid",
        body: "Good work life balance.",
      },
    ],
  });
  renderPage();

  expect(await screen.findByText("4.5 ★")).toBeInTheDocument();
  expect(screen.getByText(/2 reviews/)).toBeInTheDocument();
  expect(screen.getByText("Great engineering culture")).toBeInTheDocument();
  expect(screen.getByText("Supportive mentors and clear growth paths.")).toBeInTheDocument();
});

test("company profile shows an empty state when there are no roles", async () => {
  mockedJobsApi.searchJobs.mockResolvedValue({ ...pagedJobs, content: [] });
  renderPage();

  expect(await screen.findByText("No open roles right now")).toBeInTheDocument();
});

test("a job seeker can submit a company review", async () => {
  renderPage();

  await screen.findByRole("heading", { name: "TechNova" });
  fireEvent.change(screen.getByLabelText("Rating"), { target: { value: "4" } });
  fireEvent.change(screen.getByLabelText("Title (optional)"), {
    target: { value: "Great place" },
  });
  fireEvent.change(screen.getByLabelText("Your review"), {
    target: { value: "Loved the culture." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit review" }));

  expect(await screen.findByText("Review submitted")).toBeInTheDocument();
  expect(mockedCompanyApi.createCompanyReview).toHaveBeenCalledWith(
    companyId,
    {
      rating: 4,
      title: "Great place",
      body: "Loved the culture.",
    },
    "access-token",
  );
});

test("recruiters do not see the review form", async () => {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role: "RECRUITER" } }));
  renderPage();

  expect(
    await screen.findByText("Switch to a job-seeker account to write a review."),
  ).toBeInTheDocument();
  expect(screen.queryByLabelText("Your review")).not.toBeInTheDocument();
});

test("a job seeker can delete their existing review", async () => {
  mockedCompanyApi.listCompanyReviews
    .mockResolvedValueOnce({
      companyId,
      averageRating: 5,
      reviewCount: 1,
      reviews: [{ ...sampleReview, seekerId: sampleUser.id }],
    })
    .mockResolvedValueOnce(emptyReviews);
  renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "Delete my review" }));

  expect(mockedCompanyApi.deleteMyCompanyReview).toHaveBeenCalledWith(companyId, "access-token");
  expect(await screen.findByLabelText("Your review")).toBeInTheDocument();
});

test("a job seeker can edit their existing review", async () => {
  mockedCompanyApi.listCompanyReviews
    .mockResolvedValueOnce({
      companyId,
      averageRating: 5,
      reviewCount: 1,
      reviews: [{ ...sampleReview, seekerId: sampleUser.id }],
    })
    .mockResolvedValueOnce({
      companyId,
      averageRating: 4,
      reviewCount: 1,
      reviews: [{ ...sampleReview, seekerId: sampleUser.id, rating: 4, body: "Updated body" }],
    });
  renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "Edit my review" }));
  fireEvent.change(screen.getByLabelText("Rating"), { target: { value: "4" } });
  fireEvent.change(screen.getByLabelText("Your review"), { target: { value: "Updated body" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() =>
    expect(mockedCompanyApi.updateMyCompanyReview).toHaveBeenCalledWith(
      companyId,
      { rating: 4, title: "Great engineering culture", body: "Updated body" },
      "access-token",
    ),
  );
  expect(await screen.findByText("Updated body")).toBeInTheDocument();
});
