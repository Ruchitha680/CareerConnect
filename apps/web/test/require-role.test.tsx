import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { RequireRole } from "../src/features/auth/RequireRole";
import { mockAuth, sampleUser } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={["/recruiter"]}>
      <Routes>
        <Route element={<RequireRole roles={["RECRUITER"]} />}>
          <Route path="/recruiter" element={<p>Recruiter area</p>} />
        </Route>
        <Route path="/dashboard" element={<p>Dashboard fallback</p>} />
        <Route path="/login" element={<p>Login fallback</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

test("allows a user with the required role", () => {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role: "RECRUITER" } }));

  renderGuard();

  expect(screen.getByText("Recruiter area")).toBeInTheDocument();
});

test("redirects a user with another role", () => {
  mockedUseAuth.mockReturnValue(mockAuth());

  renderGuard();

  expect(screen.getByText("Dashboard fallback")).toBeInTheDocument();
});
