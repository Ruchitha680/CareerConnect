import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ApplicationDetailPage } from "../src/features/tracker/ApplicationDetailPage";
import * as trackerApi from "../src/features/tracker/tracker-api";
import { mockAuth, sampleUser } from "./auth-mock";
import { sampleApplication, sampleNote } from "./jobs-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/tracker/tracker-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedTrackerApi = jest.mocked(trackerApi);

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={[`/tracker/${sampleApplication.id}`]}>
      <Routes>
        <Route path="/tracker/:id" element={<ApplicationDetailPage />} />
        <Route path="/tracker" element={<p>Tracker list</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedTrackerApi.listApplications.mockResolvedValue([sampleApplication]);
  mockedTrackerApi.listNotes.mockResolvedValue([sampleNote]);
  mockedTrackerApi.updateApplicationStatus.mockResolvedValue(sampleApplication);
  mockedTrackerApi.addNote.mockResolvedValue(sampleNote);
});

test("application detail loads status and notes", async () => {
  renderDetail();

  expect(await screen.findByRole("heading", { name: "Java Developer" })).toBeInTheDocument();
  expect(screen.getByText("Follow up after one week.")).toBeInTheDocument();
  expect(screen.getByLabelText("Application status")).toHaveValue("APPLIED");
});

test("status changes call the Java API", async () => {
  renderDetail();
  const select = await screen.findByLabelText("Application status");

  fireEvent.change(select, { target: { value: "INTERVIEW" } });

  await waitFor(() =>
    expect(mockedTrackerApi.updateApplicationStatus).toHaveBeenCalledWith(
      sampleApplication.id,
      "INTERVIEW",
      "access-token",
    ),
  );
});

test("a note is saved with the signed-in author", async () => {
  renderDetail();
  await screen.findByText("Follow up after one week.");

  fireEvent.change(screen.getByLabelText("Add a note"), {
    target: { value: "Prepare for round two." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save note" }));

  await waitFor(() =>
    expect(mockedTrackerApi.addNote).toHaveBeenCalledWith(
      sampleApplication.id,
      { authorId: sampleUser.id, authorRole: "JOB_SEEKER", note: "Prepare for round two." },
      "access-token",
    ),
  );
});
