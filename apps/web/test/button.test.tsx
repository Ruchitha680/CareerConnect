import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Button } from "../src/components/ui/Button";
import { LandingPage } from "../src/features/landing/LandingPage";

test("onDark button keeps readable text in light and dark themes", () => {
  render(<Button variant="onDark">Sign in</Button>);

  const button = screen.getByRole("button", { name: "Sign in" });
  expect(button).toHaveClass("bg-white", "text-indigo-700");
  expect(button).toHaveClass("dark:bg-slate-900", "dark:text-indigo-100");
  expect(button).not.toHaveClass("text-white");
});

test("landing page sign in button uses the onDark variant", () => {
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );

  expect(screen.getByRole("button", { name: "Sign in" })).toHaveClass(
    "bg-white",
    "text-indigo-700",
    "dark:text-indigo-100",
  );
});
