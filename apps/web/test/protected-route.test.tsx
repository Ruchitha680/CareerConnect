import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ProtectedRoute } from "../src/features/auth/ProtectedRoute";
import { mockAuth } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);

function LocationProbe() {
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  return <p>From: {state?.from ?? "none"}</p>;
}

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={["/dashboard?view=week"]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<p>Protected dashboard</p>} />
        </Route>
        <Route
          path="/login"
          element={
            <>
              <p>Login screen</p>
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

test("a loading session shows a spinner", () => {
  mockedUseAuth.mockReturnValue(mockAuth({ status: "loading" }));
  renderProtectedRoute();

  expect(screen.getByRole("status")).toHaveTextContent("Restoring your session");
  expect(screen.queryByText("Protected dashboard")).not.toBeInTheDocument();
});

test("an anonymous visitor is redirected to login with the original route", async () => {
  mockedUseAuth.mockReturnValue(mockAuth({ status: "anonymous" }));
  renderProtectedRoute();

  expect(await screen.findByText("Login screen")).toBeInTheDocument();
  expect(screen.getByText("From: /dashboard?view=week")).toBeInTheDocument();
});

test("an authenticated session renders the protected page", () => {
  mockedUseAuth.mockReturnValue(mockAuth({ status: "authenticated" }));
  renderProtectedRoute();

  expect(screen.getByText("Protected dashboard")).toBeInTheDocument();
});
