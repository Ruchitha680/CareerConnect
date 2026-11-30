import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Button } from "../src/components/ui/Button";
import { LandingPage } from "../src/features/landing/LandingPage";

test("onDark button keeps black text on a white background in both themes", () => {
  render(<Button variant="onDark">Sign in</Button>);

  const button = screen.getByRole("button", { name: "Sign in" });
  expect(button).toHaveClass("bg-white", "text-black");
  expect(button).toHaveClass("dark:bg-white", "dark:text-black");
  expect(button).not.toHaveClass("text-white");
});

test("landing page hero buttons share the onDark variant", () => {
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );

  for (const name of ["Create an account", "Sign in"]) {
    expect(screen.getByRole("button", { name })).toHaveClass(
      "bg-white",
      "text-black",
      "dark:bg-white",
      "dark:text-black",
    );
  }
});
