import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { RegisterPage } from "../src/features/auth/RegisterPage";
import { mockAuth, sampleUser } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
});

test("registration sends the chosen role and shows the dev verification token", async () => {
  const register = jest.fn(async () => ({ user: sampleUser, verificationToken: "verify-123" }));
  mockedUseAuth.mockReturnValue(mockAuth({ register }));
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Asha Seeker" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "seeker@careerconnect.local" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "StrongPassword123!" },
  });
  fireEvent.change(screen.getByLabelText("Confirm password"), {
    target: { value: "StrongPassword123!" },
  });
  fireEvent.change(screen.getByLabelText("Role"), { target: { value: "RECRUITER" } });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(await screen.findByText(/Verify verify-123/)).toBeInTheDocument();
  expect(register).toHaveBeenCalledWith({
    fullName: "Asha Seeker",
    email: "seeker@careerconnect.local",
    password: "StrongPassword123!",
    role: "RECRUITER",
  });
});

test("a short password is rejected before calling the API", () => {
  const register = jest.fn(async () => ({ user: sampleUser }));
  mockedUseAuth.mockReturnValue(mockAuth({ register }));
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Asha Seeker" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "asha@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "short" } });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(screen.getByText("Password must be at least 12 characters")).toBeInTheDocument();
  expect(register).not.toHaveBeenCalled();
});

test("mismatched confirmation is rejected before calling the API", () => {
  const register = jest.fn(async () => ({ user: sampleUser }));
  mockedUseAuth.mockReturnValue(mockAuth({ register }));
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Asha Seeker" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "asha@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "StrongPassword123!" },
  });
  fireEvent.change(screen.getByLabelText("Confirm password"), {
    target: { value: "DifferentPassword123!" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
  expect(register).not.toHaveBeenCalled();
});

test("create account page shows local job-themed artwork", () => {
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  const visual = screen.getByRole("region", { name: "CareerConnect highlights" });
  expect(visual.querySelector('[style*="jobs-backdrop.svg"]')).not.toBeNull();
  expect(visual.querySelectorAll('img[aria-hidden="true"]')).toHaveLength(2);
});
