import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { CompanyProfilePage } from "../src/features/companies/CompanyProfilePage";
import * as companyApi from "../src/features/companies/company-api";
import * as jobsApi from "../src/features/jobs/jobs-api";
import { mockAuth } from "./auth-mock";
import { pagedJobs, sampleJob } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/companies/company-api");
jest.mock("../src/features/jobs/jobs-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedCompanyApi = jest.mocked(companyApi);
const mockedJobsApi = jest.mocked(jobsApi);

const companyId = sampleJob.companyId;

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
});

test("company profile shows an empty state when there are no roles", async () => {
  mockedJobsApi.searchJobs.mockResolvedValue({ ...pagedJobs, content: [] });
  renderPage();

  expect(await screen.findByText("No open roles right now")).toBeInTheDocument();
});
