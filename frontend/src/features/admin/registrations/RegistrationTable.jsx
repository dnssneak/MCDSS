// Table of registration requests (AD-03).
import StatusBadge from "../../../components/ui/StatusBadge.jsx";

export default function RegistrationTable({ registrations, tab, selected, onSelect }) {
  const count = registrations.length;
  return (
    <>
      <div className="mc-table-scroll">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Email</th>
              <th>{tab.detail.heading}</th>
              <th>Status</th>
              <th className="actions">
                <span className="mc-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((registration) => (
              <tr
                key={registration.user_id}
                aria-selected={registration.user_id === selected?.user_id ? true : undefined}
              >
                <td className="name">{registration.full_name}</td>
                <td>{registration.email}</td>
                <td>{tab.detail.getValue(registration)}</td>
                <td>
                  <StatusBadge status={registration.account_status} />
                </td>
                <td className="actions">
                  <button
                    className="mc-btn mc-btn--secondary mc-btn--sm"
                    type="button"
                    aria-label={`${tab.action} ${registration.full_name}`}
                    onClick={() => onSelect(registration)}
                  >
                    {tab.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mc-pager">
        <span>{`${count} ${count === 1 ? "request" : "requests"}`}</span>
      </div>
    </>
  );
}
