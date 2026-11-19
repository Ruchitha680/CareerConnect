import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "../src/app/ThemeProvider";

function ThemeControls() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Theme is {theme}</button>;
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

test("the theme toggle updates the page class and saves the choice", () => {
  render(
    <ThemeProvider>
      <ThemeControls />
    </ThemeProvider>,
  );

  expect(screen.getByRole("button")).toHaveTextContent("Theme is light");

  fireEvent.click(screen.getByRole("button"));

  expect(screen.getByRole("button")).toHaveTextContent("Theme is dark");
  expect(document.documentElement).toHaveClass("dark");
  expect(window.localStorage.getItem("careerconnect-theme")).toBe("dark");

  fireEvent.click(screen.getByRole("button"));

  expect(document.documentElement).not.toHaveClass("dark");
  expect(window.localStorage.getItem("careerconnect-theme")).toBe("light");
});
