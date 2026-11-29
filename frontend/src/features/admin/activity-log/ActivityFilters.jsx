// Filters above the activity log (AD-23).
const MIN_DATE = "2000-01-01";
const MAX_DATE = "2999-12-31"; // the API's limits

export default function ActivityFilters({ filters, options, onChange }) {
  const field = (name) => ({
    value: filters[name],
    onChange: (event) => onChange({ ...filters, [name]: event.target.value }),
  });
  const dateField = (name) => ({ ...field(name), type: "date", min: MIN_DATE, max: MAX_DATE });

  return (
    <div className="mc-toolbar">
      <select className="mc-select mc-select--user" aria-label="Radiologist" {...field("user")}>
        <option value="">All radiologists</option>
        {options?.users.map((user) => (
          <option key={user.user_id} value={user.user_id}>
            {user.full_name}
          </option>
        ))}
      </select>
      <select className="mc-select mc-select--action" aria-label="Action" {...field("action")}>
        <option value="">All actions</option>
        {options?.actions.map(({ action, label }) => (
          <option key={action} value={action}>
            {label}
          </option>
        ))}
      </select>
      <input className="mc-input mc-input--date" aria-label="From" {...dateField("from")} />
      <input className="mc-input mc-input--date" aria-label="To" {...dateField("to")} />
    </div>
  );
}
