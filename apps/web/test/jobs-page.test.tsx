import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { JobsPage } from "../src/features/jobs/JobsPage";
import * as jobsApi from "../src/features/jobs/jobs-api";
import { mockAuth } from "./auth-mock";
import { pagedJobs, sampleJob } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/jobs/jobs-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedJobsApi = jest.mocked(jobsApi);

function renderJobsPage() {
  return render(
    <MemoryRouter>
      <JobsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedJobsApi.searchJobs.mockResolvedValue(pagedJobs);
  mockedJobsApi.listSavedJobs.mockResolvedValue([sampleJob]);
  mockedJobsApi.saveJob.mockResolvedValue(undefined);
  mockedJobsApi.unsaveJob.mockResolvedValue(undefined);
});

test("jobs page renders real search results and saved state", async () => {
  renderJobsPage();

  expect(await screen.findByText("Java Developer")).toBeInTheDocument();
  expect(screen.getByText("Frontend Engineer")).toBeInTheDocument();
  expect(screen.getByText(/2 jobs found/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument();
});

test("submitting filters calls the Java search with typed values", async () => {
  renderJobsPage();
  await screen.findByText("Java Developer");

  fireEvent.change(screen.getByLabelText("Job title or keyword"), {
    target: { value: "java" },
  });
  fireEvent.change(screen.getByLabelText("Work mode"), {
    target: { value: "REMOTE" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search jobs" }));

  await waitFor(() =>
    expect(mockedJobsApi.searchJobs).toHaveBeenCalledWith(
      expect.objectContaining({ query: "java", workMode: "REMOTE", page: 0, size: 9 }),
      "access-token",
    ),
  );
});

test("unsaving a job calls the Java endpoint and updates the button", async () => {
  mockedJobsApi.listSavedJobs.mockResolvedValueOnce([sampleJob]).mockResolvedValueOnce([]);
  renderJobsPage();

  fireEvent.click(await screen.findByRole("button", { name: "Saved" }));

  await waitFor(() =>
    expect(mockedJobsApi.unsaveJob).toHaveBeenCalledWith(
      sampleJob.id,
      "10000000-0000-4000-8000-000000000001",
      "access-token",
    ),
  );
  expect(await screen.findByRole("button", { name: "Save job" })).toBeInTheDocument();
});
