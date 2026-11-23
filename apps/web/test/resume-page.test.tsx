import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ResumePage } from "../src/features/resume/ResumePage";
import * as resumeApi from "../src/features/resume/resume-api";
import { mockAuth, sampleUser } from "./auth-mock";
import { sampleAnalysis } from "./ai-fixtures";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));
jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/resume/resume-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedNavigate = jest.mocked(useNavigate);
const mockedApi = jest.mocked(resumeApi);

function renderResume(role: "JOB_SEEKER" | "RECRUITER" | "ADMIN" = "JOB_SEEKER") {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role } }));
  return render(
    <MemoryRouter>
      <ResumePage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedApi.listResumes.mockResolvedValue([sampleAnalysis]);
  mockedApi.analyseResume.mockResolvedValue(sampleAnalysis);
  mockedNavigate.mockReturnValue(jest.fn());
});

test("resume page loads private analysis history", async () => {
  renderResume();

  expect(await screen.findByText("resume.pdf")).toBeInTheDocument();
  expect(screen.getByText("78/100 · 2026-11-20 10:00 · offline")).toBeInTheDocument();
  expect(mockedApi.listResumes).toHaveBeenCalledWith("access-token");
});

test("a non-PDF file is rejected before calling the API", async () => {
  renderResume();
  await screen.findByText("resume.pdf");

  fireEvent.change(screen.getByLabelText("PDF resume"), {
    target: { files: [new File(["text"], "resume.txt", { type: "text/plain" })] },
  });
  fireEvent.click(screen.getByRole("button", { name: "Analyse resume" }));

  expect(await screen.findByText("Only PDF files are accepted.")).toBeInTheDocument();
  expect(mockedApi.analyseResume).not.toHaveBeenCalled();
});

test("a valid PDF is analysed and opens the new analysis", async () => {
  const navigate = jest.fn();
  mockedNavigate.mockReturnValue(navigate);
  renderResume();
  await screen.findByText("resume.pdf");
  const pdf = new File(["%PDF-1.4"], "new-resume.pdf", { type: "application/pdf" });

  fireEvent.change(screen.getByLabelText("PDF resume"), { target: { files: [pdf] } });
  fireEvent.change(screen.getByLabelText("Target job ID (optional)"), {
    target: { value: "20000000-0000-4000-8000-000000000001" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Analyse resume" }));

  await waitFor(() =>
    expect(mockedApi.analyseResume).toHaveBeenCalledWith(
      pdf,
      { targetJobId: "20000000-0000-4000-8000-000000000001", targetDescription: undefined },
      "access-token",
    ),
  );
  expect(navigate).toHaveBeenCalledWith("/resume/analysis-1");
});

test("recruiters see a role notice and no private history request", async () => {
  renderResume("RECRUITER");

  expect(await screen.findByText("Job seekers only")).toBeInTheDocument();
  expect(mockedApi.listResumes).not.toHaveBeenCalled();
});
