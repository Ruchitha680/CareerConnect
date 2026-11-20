import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { SavedJobsPage } from "../src/features/jobs/SavedJobsPage";
import * as jobsApi from "../src/features/jobs/jobs-api";
import { mockAuth } from "./auth-mock";
import { sampleJob } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/jobs/jobs-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedJobsApi = jest.mocked(jobsApi);

function renderSavedJobs() {
  return render(
    <MemoryRouter>
      <SavedJobsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedJobsApi.listSavedJobs.mockResolvedValue([sampleJob]);
  mockedJobsApi.saveJob.mockResolvedValue(undefined);
  mockedJobsApi.unsaveJob.mockResolvedValue(undefined);
});

test("saved jobs page shows roles returned by the saved endpoint", async () => {
  renderSavedJobs();

  expect(await screen.findByText("Java Developer")).toBeInTheDocument();
  expect(mockedJobsApi.listSavedJobs).toHaveBeenCalledWith(
    "10000000-0000-4000-8000-000000000001",
    "access-token",
  );
});

test("saved jobs page shows an honest empty state", async () => {
  mockedJobsApi.listSavedJobs.mockResolvedValue([]);
  renderSavedJobs();

  expect(await screen.findByText("No saved jobs yet")).toBeInTheDocument();
});
