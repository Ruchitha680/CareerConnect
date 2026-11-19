import { fireEvent, render, screen } from "@testing-library/react";
import { EmptyState } from "../src/components/ui/EmptyState";
import { ErrorState } from "../src/components/ui/ErrorState";
import { Spinner } from "../src/components/ui/Spinner";

test("loading, empty and error states are visible and accessible", () => {
  const retry = jest.fn();
  render(
    <>
      <Spinner label="Loading jobs" />
      <EmptyState title="No saved jobs" description="Save a job to see it here." />
      <ErrorState message="Service unavailable" onRetry={retry} />
    </>,
  );

  expect(screen.getByRole("status")).toHaveTextContent("Loading jobs");
  expect(screen.getByText("No saved jobs")).toBeInTheDocument();
  expect(screen.getByText("Save a job to see it here.")).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("Service unavailable");

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledTimes(1);
});
