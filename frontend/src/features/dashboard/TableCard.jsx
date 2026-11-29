// Table with a title and a link, or a short message when there are no rows.
import { Link } from "react-router";

export default function TableCard({ title, link, columns, emptyText, children }) {
  return (
    <div className="mc-table-wrap">
      <div className="mc-toolbar">
        <h3>{title}</h3>
        <span className="grow" />
        <Link className="mc-btn mc-btn--ghost mc-btn--sm" to={link.to}>
          {link.label}
        </Link>
      </div>
      {children.length > 0 ? (
        <div className="mc-table-scroll">
          <table className="mc-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      ) : (
        <p className="mc-card__empty">{emptyText}</p>
      )}
    </div>
  );
}
