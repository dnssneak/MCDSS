// Card with a list of QueueItems, or a short message when there are none.
export default function QueueCard({ title, action, emptyText, children }) {
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>{title}</h3>
        {action}
      </div>
      {children.length > 0 ? (
        <div className="mc-queue">{children}</div>
      ) : (
        <p className="mc-card__empty">{emptyText}</p>
      )}
    </div>
  );
}
