import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SiteLayout } from "../src/app/SiteLayout";
import { useTheme } from "../src/app/ThemeProvider";
import { useAuth } from "../src/features/auth/AuthProvider";
import { mockAuth } from "./auth-mock";

jest.mock("../src/app/ThemeProvider", () => ({ useTheme: jest.fn() }));
jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

beforeEach(() => {
  jest.mocked(useTheme).mockReturnValue({ theme: "light", toggleTheme: jest.fn() });
  jest.mocked(useAuth).mockReturnValue(mockAuth({ status: "anonymous", user: null }));
});

test("site layout exposes a skip link and labelled controls", () => {
  render(
    <MemoryRouter>
      <SiteLayout>
        <p>Page content</p>
      </SiteLayout>
    </MemoryRouter>,
  );

  expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute(
    "href",
    "#main-content",
  );
  expect(document.getElementById("main-content")).toHaveTextContent("Page content");
  expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
});
