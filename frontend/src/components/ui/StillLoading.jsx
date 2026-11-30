// GL-13 Shown when the first load takes longer than useLoad allows.
import AnimatedMark from "./AnimatedMark.jsx";

export default function StillLoading({ onRetry }) {
  return (
    <div className="pageload" role="status">
      <AnimatedMark size="sm" />
      <b>Still loading</b>
      <p>This is taking longer than usual. Check your connection, or try again.</p>
      <button className="mc-btn mc-btn--secondary mc-btn--sm" type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
