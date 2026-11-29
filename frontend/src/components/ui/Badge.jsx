// Status with a coloured dot.
export default function Badge({ tone, label }) {
  return (
    <span className={`mc-badge mc-badge--${tone}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
