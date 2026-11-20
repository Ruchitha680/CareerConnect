import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";

export function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      description="The page you were looking for does not exist or has moved."
    >
      <Link to="/">
        <Button variant="secondary">Back to home</Button>
      </Link>
    </EmptyState>
  );
}
