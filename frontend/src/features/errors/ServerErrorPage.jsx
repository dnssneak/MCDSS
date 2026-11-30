// GL-06 Server error.
import { Link } from "react-router";
import FullPageMessage from "./FullPageMessage.jsx";

export default function ServerErrorPage({ onRetry }) {
  return (
    <FullPageMessage
      iconPath="M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M12 8v4M12 16h.01"
      code="Error 500"
      title="Something went wrong"
      text="The page did not load because of a problem on our side. Your saved work is safe. Try again in a few minutes."
    >
      <button className="mc-btn mc-btn--primary" type="button" onClick={onRetry}>
        Try again
      </button>
      {/* If this is already the dashboard, the address stays the same, so it must load again. */}
      <Link className="mc-btn mc-btn--secondary" to="/dashboard" onClick={onRetry}>
        Go to dashboard
      </Link>
    </FullPageMessage>
  );
}
