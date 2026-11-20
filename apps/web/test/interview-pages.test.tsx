import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { InterviewPrepPage } from "../src/features/interview/InterviewPrepPage";
import { InterviewSessionPage } from "../src/features/interview/InterviewSessionPage";
import * as interviewApi from "../src/features/interview/interview-api";
import { mockAuth, sampleUser } from "./auth-mock";
import { sampleSession } from "./ai-fixtures";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));
jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/interview/interview-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedNavigate = jest.mocked(useNavigate);
const mockedApi = jest.mocked(interviewApi);

function renderPrep(role: "JOB_SEEKER" | "RECRUITER" | "ADMIN" = "JOB_SEEKER") {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role } }));
  return render(
    <MemoryRouter>
      <InterviewPrepPage />
    </MemoryRouter>,
  );
}

function renderSession(answered = false) {
  mockedUseAuth.mockReturnValue(mockAuth());
  const session = answered
    ? {
        ...sampleSession,
        answers: [
          {
            questionId: "q1",
            answer: "An interface defines a contract while an abstract class can hold state.",
            score: 8,
            feedback: "Good comparison with a concrete distinction.",
            missingKeywords: [],
          },
        ],
        averageScore: 8,
      }
    : sampleSession;
  mockedApi.getSession.mockResolvedValue(session);
  return render(
    <MemoryRouter initialEntries={["/interview-prep/session-1"]}>
      <Routes>
        <Route path="/interview-prep/:id" element={<InterviewSessionPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedApi.listSessions.mockResolvedValue([sampleSession]);
  mockedApi.generateQuestions.mockResolvedValue(sampleSession);
  mockedApi.getSession.mockResolvedValue(sampleSession);
  mockedApi.submitAnswer.mockResolvedValue(sampleSession);
  mockedNavigate.mockReturnValue(jest.fn());
});

test("interview prep lists sessions and starts a new one", async () => {
  const navigate = jest.fn();
  mockedNavigate.mockReturnValue(navigate);
  renderPrep();

  expect((await screen.findAllByText("intermediate")).length).toBeGreaterThan(0);
  fireEvent.change(screen.getByLabelText("Number of questions"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Generate questions" }));

  await waitFor(() =>
    expect(mockedApi.generateQuestions).toHaveBeenCalledWith(
      { category: "JAVA", level: "INTERMEDIATE", count: 2, targetJobId: undefined },
      "access-token",
    ),
  );
  expect(navigate).toHaveBeenCalledWith("/interview-prep/session-1");
});

test("interview prep rejects an invalid question count", async () => {
  renderPrep();
  await screen.findAllByText("intermediate");

  fireEvent.change(screen.getByLabelText("Number of questions"), { target: { value: "99" } });
  fireEvent.click(screen.getByRole("button", { name: "Generate questions" }));

  expect(await screen.findByText("Choose between 1 and 10 questions.")).toBeInTheDocument();
  expect(mockedApi.generateQuestions).not.toHaveBeenCalled();
});

test("session page rejects short answers and submits valid feedback", async () => {
  renderSession();
  await screen.findByText(/difference between an interface/);
  const answerBox = screen.getByLabelText("Your answer");

  fireEvent.change(answerBox, { target: { value: "too short" } });
  fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));
  expect(
    await screen.findByText("Write at least 20 characters before submitting."),
  ).toBeInTheDocument();
  expect(mockedApi.submitAnswer).not.toHaveBeenCalled();

  fireEvent.change(answerBox, {
    target: {
      value: "An interface defines a contract while an abstract class can hold state.",
    },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

  await waitFor(() =>
    expect(mockedApi.submitAnswer).toHaveBeenCalledWith(
      "session-1",
      {
        questionId: "q1",
        answer: "An interface defines a contract while an abstract class can hold state.",
      },
      "access-token",
    ),
  );
});

test("session page shows saved answer feedback", async () => {
  renderSession(true);

  expect(await screen.findByText("Your answer · 8/10")).toBeInTheDocument();
  expect(screen.getByText("Good comparison with a concrete distinction.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Resubmit answer" })).toBeInTheDocument();
});
