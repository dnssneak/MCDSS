// Shown when a page or list cannot be loaded.
import Alert from "./Alert.jsx";

export default function LoadError({ error, onRetry }) {
  return (
    <>
      <Alert title="Something went wrong">{error.message}</Alert>
      <div>
        <button className="mc-btn mc-btn--secondary mc-btn--sm" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </>
  );
}
