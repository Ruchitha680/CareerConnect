import { act, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "../src/app/ThemeProvider";

type Listener = (event: MediaQueryListEvent) => void;

function ThemeLabel() {
  const { theme } = useTheme();
  return <p>Theme is {theme}</p>;
}

let listeners: Set<Listener>;
let prefersDark: boolean;

function emitSystemTheme(matches: boolean) {
  prefersDark = matches;
  act(() => {
    for (const listener of listeners) {
      listener({ matches } as MediaQueryListEvent);
    }
  });
}

beforeEach(() => {
  listeners = new Set();
  prefersDark = false;
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-color-scheme: dark)" && prefersDark,
    media: query,
    addEventListener: (_event: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_event: string, listener: Listener) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
});

test("theme follows the system setting and updates when it changes", () => {
  render(
    <ThemeProvider>
      <ThemeLabel />
    </ThemeProvider>,
  );

  expect(screen.getByText("Theme is light")).toBeInTheDocument();
  expect(document.documentElement).not.toHaveClass("dark");

  emitSystemTheme(true);

  expect(screen.getByText("Theme is dark")).toBeInTheDocument();
  expect(document.documentElement).toHaveClass("dark");

  emitSystemTheme(false);

  expect(screen.getByText("Theme is light")).toBeInTheDocument();
  expect(document.documentElement).not.toHaveClass("dark");
});

test("theme is not stored or toggled manually", () => {
  render(
    <ThemeProvider>
      <ThemeLabel />
    </ThemeProvider>,
  );

  expect(window.localStorage.getItem("careerconnect-theme")).toBeNull();
});
