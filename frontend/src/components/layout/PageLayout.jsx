// Top bar (Topbar board) and content area for a signed-in page. The menu button shows only on
// phones.
import { Menu } from "lucide-react";
import { useOutletContext } from "react-router";
import { getRoleName } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { getInitials } from "../../lib/getInitials.js";
import { SMALL_ICON } from "../ui/iconProps.js";
import OfflineBanner from "./OfflineBanner.jsx";

export default function PageLayout({ section, title, children }) {
  const { user } = useAuth();
  const { openMenu } = useOutletContext();
  return (
    <div className="mc-main">
      <header className="mc-topbar">
        <button
          className="mc-btn mc-btn--secondary mc-btn--icon menu-btn"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={openMenu}
        >
          <Menu {...SMALL_ICON} />
        </button>
        <span className="crumbs">
          {section && <span className="lead-crumb">{`${section} / `}</span>}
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
      <OfflineBanner />
      <main className="mc-content">{children}</main>
    </div>
  );
}
