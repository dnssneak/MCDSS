// One row in a QueueCard. The tag beside the title is optional. "children" is the badge or
// button on the right.
export default function QueueItem({ title, tag, text, children }) {
  return (
    <div className="mc-queue__item">
      <div>
        <div className="who">
          {title}
          {tag && (
            <>
              {" "}
              <span className="mc-badge mc-badge--neutral">{tag}</span>
            </>
          )}
        </div>
        <div className="what">{text}</div>
      </div>
      {children}
    </div>
  );
}
