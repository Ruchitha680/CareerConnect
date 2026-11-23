import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { TrackerPage } from "../src/features/tracker/TrackerPage";
import * as trackerApi from "../src/features/tracker/tracker-api";
import { mockAuth, sampleUser } from "./auth-mock";
import { sampleApplication, sampleInterview } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/tracker/tracker-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedTrackerApi = jest.mocked(trackerApi);

function renderTracker(role: "JOB_SEEKER" | "RECRUITER" = "RECRUITER") {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role } }));
  return render(
    <MemoryRouter>
      <TrackerPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedTrackerApi.listApplications.mockResolvedValue([sampleApplication]);
  mockedTrackerApi.listInterviews.mockResolvedValue([sampleInterview]);
  mockedTrackerApi.scheduleInterview.mockResolvedValue(sampleInterview);
  mockedTrackerApi.updateInterviewStatus.mockResolvedValue(sampleInterview);
});

test("tracker shows applications and interviews from the Java service", async () => {
  renderTracker();

  expect(await screen.findByText("Application tracker")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Interviews" })).toBeInTheDocument();
  expect(screen.getAllByText("Java Developer").length).toBeGreaterThan(0);
  expect(screen.getByLabelText("Interview status for Java Developer")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Schedule interview" })).toBeInTheDocument();
  expect(mockedTrackerApi.listInterviews).toHaveBeenCalledWith(sampleUser.id, "access-token");
});

test("a job seeker sees interview dates but cannot schedule interviews", async () => {
  renderTracker("JOB_SEEKER");

  expect(await screen.findByRole("heading", { name: "Interviews" })).toBeInTheDocument();
  expect(screen.getByText("scheduled")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Schedule interview" })).not.toBeInTheDocument();
});

test("a recruiter can schedule an interview", async () => {
  renderTracker();
  await screen.findByRole("button", { name: "Schedule interview" });

  fireEvent.change(screen.getByLabelText("Application"), {
    target: { value: sampleApplication.id },
  });
  fireEvent.change(screen.getByLabelText("Date and time"), {
    target: { value: "2026-02-12T10:30" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Schedule interview" }));

  await waitFor(() =>
    expect(mockedTrackerApi.scheduleInterview).toHaveBeenCalledWith(
      expect.objectContaining({
        applicationId: sampleApplication.id,
        durationMinutes: 45,
        mode: "ONLINE",
      }),
      "access-token",
    ),
  );
});
