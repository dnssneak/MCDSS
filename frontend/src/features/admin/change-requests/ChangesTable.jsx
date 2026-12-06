// "Changes" on AD-19: each field with its current and requested value. Changed fields come first.
// While the request waits, "Current" is the patient's value now; after a decision, or once the
// patient is deleted, it is the value saved with the request.
const FIELDS = { age: "Age", patient_name: "Name", gender: "Gender" };

export default function ChangesTable({ request }) {
  const { changes, current, status } = request;
  const changed = Object.fromEntries(changes.map((change) => [change.field, change]));
  const fields = [
    ...Object.keys(FIELDS).filter((field) => changed[field]),
    ...(current ? Object.keys(FIELDS).filter((field) => !changed[field]) : []),
  ];
  const getCurrent = (field) =>
    status === "PENDING" && current ? current[field] : changed[field].old;

  return (
    <div className="stack-2">
      <h3 className="drawer__section">Changes</h3>
      <div className="mc-diff">
        <span className="h">Field</span>
        <span className="h">Current</span>
        <span className="h">Requested</span>
        {fields.map((field) =>
          changed[field] ? (
            <Row key={field} label={FIELDS[field]}>
              <del>{getCurrent(field)}</del>
              <ins>{changed[field].new}</ins>
            </Row>
          ) : (
            <Row key={field} label={FIELDS[field]}>
              <span>{current[field]}</span>
              <span className="muted">No change</span>
            </Row>
          ),
        )}
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <>
      <span>{label}</span>
      {children}
    </>
  );
}
