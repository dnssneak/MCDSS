// Table of change requests (AD-17).
import Badge from "../../../components/ui/Badge.jsx";
import { REQUEST_TYPES, countOf } from "./requestTabs.js";

export default function ChangeRequestTable({ requests, tab, selected, onSelect }) {
  const count = requests.length;
  const noun = tab.label === "Pending" ? "pending request" : "request";
  return (
    <>
      <div className="mc-table-scroll">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Record</th>
              <th>Requested by</th>
              <th>Reason</th>
              <th>{tab.heading}</th>
              <th className="actions">
                <span className="mc-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr
                key={request.request_id}
                aria-selected={request.request_id === selected?.request_id ? true : undefined}
              >
                <td>
                  <Badge
                    tone={REQUEST_TYPES[request.request_type].tone}
                    label={REQUEST_TYPES[request.request_type].name}
                  />
                </td>
                <td>
                  <span className="name">{request.patient_name}</span>
                  <br />
                  <span className="id">{request.patient_display_id}</span>
                </td>
                <td>{request.requested_by}</td>
                <td className="reason">{request.reason}</td>
                <td>{tab.getDate(request)}</td>
                <td className="actions">
                  <button
                    className="mc-btn mc-btn--secondary mc-btn--sm"
                    type="button"
                    aria-label={`${tab.action} request for ${request.patient_name}`}
                    onClick={() => onSelect(request)}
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
        <span>{countOf(count, noun, `${noun}s`)}</span>
      </div>
    </>
  );
}
