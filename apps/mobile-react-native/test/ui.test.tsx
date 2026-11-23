import { fireEvent, render } from "@testing-library/react-native";
import { Button, EmptyState, ErrorState, LoadingState } from "../src/components/ui";

describe("shared mobile UI", () => {
  test("button calls onPress with its label", async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<Button label="Search" onPress={onPress} />);

    fireEvent.press(getByRole("button", { name: "Search" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test("disabled button does not call onPress", async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<Button label="Submit" onPress={onPress} disabled />);

    fireEvent.press(getByRole("button", { name: "Submit" }));

    expect(onPress).not.toHaveBeenCalled();
  });

  test("renders empty, error and loading states", async () => {
    const { getByText } = await render(
      <>
        <EmptyState message="No jobs yet" />
        <ErrorState message="Request failed" />
        <LoadingState message="Loading jobs" />
      </>,
    );

    expect(getByText("No jobs yet")).toBeTruthy();
    expect(getByText("Request failed")).toBeTruthy();
    expect(getByText("Loading jobs")).toBeTruthy();
  });

  test("error state offers a retry action", async () => {
    const onRetry = jest.fn();
    const { getByRole } = await render(<ErrorState message="Offline" onRetry={onRetry} />);

    fireEvent.press(getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
