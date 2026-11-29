// One page of the activity log (AD-23).
import { formatDateTime } from "../../../lib/formatDate.js";

export default function ActivityTable({ entries, total, page, page_size: size, onPageChange }) {
  const first = (page - 1) * size + 1;
  const last = first + entries.length - 1;
  const button = "mc-btn mc-btn--secondary mc-btn--sm";
  return (
    <>
      <div className="mc-table-scroll">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Radiologist</th>
              <th>Action</th>
              <th>Record</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.log_id}>
                <td className="id">{formatDateTime(new Date(entry.time), " ")}</td>
                <td>{entry.full_name}</td>
                <td>{entry.label}</td>
                <td>{entry.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mc-pager">
        <span>{`Showing ${first} to ${last} of ${total}`}</span>
        <div className="mc-row">
          <button
            className={button}
            type="button"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <button
            className={button}
            type="button"
            disabled={last >= total}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
