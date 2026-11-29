// Top bar (Topbar board) and content area for a signed-in page.
import { getRoleName } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";

function getInitials(fullName) {
  const names = fullName.replace(/^dr\.?\s+/i, "").split(/\s+/);
  const letters = names.length > 1 ? [names[0], names.at(-1)] : names;
  return letters.map((name) => name.charAt(0).toUpperCase()).join("");
}

export default function PageLayout({ section, title, children }) {
  const { user } = useAuth();
  return (
    <div className="mc-main">
      <header className="mc-topbar">
        <span className="crumbs">
          {section && <span className="lead-crumb">{section} / </span>}
          <b>{title}</b>
        </span>
        <div className="mc-user">
          <span className="who">
            <span className="name">{user.full_name}</span>
            <span className="role">{getRoleName(user)}</span>
          </span>
          <span className="mc-avatar" aria-hidden="true">
            {getInitials(user.full_name)}
          </span>
        </div>
      </header>
      <main className="mc-content">{children}</main>
    </div>
  );
}
