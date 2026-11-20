import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ResumeAnalysisPage } from "../src/features/resume/ResumeAnalysisPage";
import * as resumeApi from "../src/features/resume/resume-api";
import { mockAuth } from "./auth-mock";
import { sampleAnalysis } from "./ai-fixtures";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/resume/resume-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedApi = jest.mocked(resumeApi);

function renderAnalysis() {
  return render(
    <MemoryRouter initialEntries={["/resume/analysis-1"]}>
      <Routes>
        <Route path="/resume/:id" element={<ResumeAnalysisPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedApi.getResume.mockResolvedValue(sampleAnalysis);
});

test("analysis page shows score, breakdown, skills and suggestions", async () => {
  renderAnalysis();

  expect(await screen.findByRole("heading", { name: "resume.pdf" })).toBeInTheDocument();
  expect(screen.getByText("78")).toBeInTheDocument();
  expect(screen.getByText("Skills")).toBeInTheDocument();
  expect(screen.getByText("30/40")).toBeInTheDocument();
  expect(screen.getByText("Java")).toBeInTheDocument();
  expect(screen.getByText("Hibernate")).toBeInTheDocument();
  expect(screen.getByText("Add Hibernate to the skills section.")).toBeInTheDocument();
  expect(mockedApi.getResume).toHaveBeenCalledWith("analysis-1", "access-token");
});

test("analysis page shows an empty state when the analysis is missing", async () => {
  mockedApi.getResume.mockResolvedValue(null as never);

  renderAnalysis();

  expect(await screen.findByText("Analysis not found")).toBeInTheDocument();
});
