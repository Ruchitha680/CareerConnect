import { fireEvent, render, screen } from "@testing-library/react";
import { Field } from "../src/components/ui/Field";

test("field label floats when focused and stays up when filled", () => {
  const { rerender } = render(<Field id="email" label="Email" value="" onChange={jest.fn()} />);

  const input = screen.getByLabelText("Email");
  const label = screen.getByText("Email");
  expect(label).toHaveClass("-translate-y-1/2");

  fireEvent.focus(input);
  expect(label).toHaveClass("top-2");
  expect(label).not.toHaveClass("-translate-y-1/2");

  fireEvent.blur(input);
  expect(label).toHaveClass("-translate-y-1/2");

  rerender(<Field id="email" label="Email" value="user@example.com" onChange={jest.fn()} />);
  expect(label).toHaveClass("top-2");
});

test("password field can be revealed and hidden", () => {
  render(
    <Field
      id="password"
      label="Password"
      type="password"
      value=""
      onChange={jest.fn()}
      revealable
    />,
  );

  const input = screen.getByLabelText("Password");
  expect(input).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(input).toHaveAttribute("type", "text");

  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(input).toHaveAttribute("type", "password");
});
