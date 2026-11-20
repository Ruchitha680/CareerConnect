import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { LoginPage } from "../src/features/auth/LoginPage";
import { ApiRequestError } from "../src/lib/api";
import { mockAuth } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<p>Dashboard screen</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
});

test("invalid login input is rejected before calling the API", () => {
  const login = jest.fn(async () => undefined);
  mockedUseAuth.mockReturnValue(mockAuth({ login }));
  renderLoginPage();

  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
  expect(screen.getByText("Enter your password")).toBeInTheDocument();
  expect(login).not.toHaveBeenCalled();
});

test("a valid login navigates to the dashboard", async () => {
  const login = jest.fn(async () => undefined);
  mockedUseAuth.mockReturnValue(mockAuth({ login }));
  renderLoginPage();

  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "seeker@careerconnect.local" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "StrongPassword123!" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByText("Dashboard screen")).toBeInTheDocument();
  expect(login).toHaveBeenCalledWith("seeker@careerconnect.local", "StrongPassword123!");
});

test("a rejected login shows the server message", async () => {
  const login = jest.fn(async () => {
    throw new ApiRequestError("UNAUTHORIZED", "Invalid email or password", 401);
  });
  mockedUseAuth.mockReturnValue(mockAuth({ login }));
  renderLoginPage();

  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "seeker@careerconnect.local" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "wrong-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
});
