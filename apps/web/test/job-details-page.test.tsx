import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { JobDetailsPage } from "../src/features/jobs/JobDetailsPage";
import * as jobsApi from "../src/features/jobs/jobs-api";
import * as trackerApi from "../src/features/tracker/tracker-api";
import { sampleUser, mockAuth } from "./auth-mock";
import { sampleApplication, sampleJob } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/jobs/jobs-api");
jest.mock("../src/features/tracker/tracker-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedJobsApi = jest.mocked(jobsApi);
const mockedTrackerApi = jest.mocked(trackerApi);

function renderDetails() {
  return render(
    <MemoryRouter initialEntries={[`/jobs/${sampleJob.id}`]}>
      <Routes>
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/jobs" element={<p>Jobs list</p>} />
        <Route path="/tracker" element={<p>Tracker</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedJobsApi.getJob.mockResolvedValue(sampleJob);
  mockedJobsApi.listSavedJobs.mockResolvedValue([]);
  mockedJobsApi.saveJob.mockResolvedValue(undefined);
  mockedJobsApi.unsaveJob.mockResolvedValue(undefined);
  mockedTrackerApi.applyToJob.mockResolvedValue(sampleApplication);
});

test("job details show the Java response and allow applying", async () => {
  renderDetails();

  expect(await screen.findByRole("heading", { name: "Java Developer" })).toBeInTheDocument();
  expect(screen.getByText("TechNova · Bengaluru · remote")).toBeInTheDocument();
  expect(screen.getByText("90,000 – 1,30,000")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Resume URL"), {
    target: { value: "https://example.com/resume.pdf" },
  });
  fireEvent.change(screen.getByLabelText("Cover letter"), {
    target: { value: "I would like to join." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit application" }));

  expect(await screen.findByText("Application submitted")).toBeInTheDocument();
  expect(mockedTrackerApi.applyToJob).toHaveBeenCalledWith(
    {
      jobId: sampleJob.id,
      seekerId: sampleUser.id,
      resumeUrl: "https://example.com/resume.pdf",
      coverLetter: "I would like to join.",
    },
    "access-token",
  );
});

test("a job seeker can save and unsave a job", async () => {
  mockedJobsApi.listSavedJobs.mockResolvedValueOnce([sampleJob]).mockResolvedValueOnce([]);
  renderDetails();

  fireEvent.click(await screen.findByRole("button", { name: "Saved" }));

  await waitFor(() =>
    expect(mockedJobsApi.unsaveJob).toHaveBeenCalledWith(
      sampleJob.id,
      sampleUser.id,
      "access-token",
    ),
  );
  expect(await screen.findByRole("button", { name: "Save job" })).toBeInTheDocument();
});

test("recruiters do not see the job seeker apply form", async () => {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role: "RECRUITER" } }));
  renderDetails();

  expect(await screen.findByText(/Switch to a job-seeker account to apply/)).toBeInTheDocument();
  expect(screen.queryByLabelText("Resume URL")).not.toBeInTheDocument();
});
