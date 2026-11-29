// GL-02 Sidebar. Only the Head Radiologist sees the Administration section. Phones show
// the same links in MobileMenu.
import {
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  LogOut,
  Shield,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import { NavLink } from "react-router";
import { useAdminCounts } from "../../auth/AdminCounts.jsx";
import { can, isHead } from "../../auth/roles.js";
import { MEDIUM_ICON } from "../ui/iconProps.js";
import Logo from "../ui/Logo.jsx";

const CLINICAL = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    to: "/patients",
    label: "Patients",
    icon: Users,
    needs: ["VIEW_PATIENTS", "ADD_PATIENTS"],
  },
];
const ADMINISTRATION = [
  {
    to: "/admin/registrations",
    label: "Registrations",
    icon: UserCheck,
    countName: "pendingRegistrations",
  },
  { to: "/admin/radiologists", label: "Radiologists", icon: Shield },
  {
    to: "/admin/change-requests",
    label: "Change requests",
    icon: ClipboardCheck,
    countName: "pendingRequests",
  },
  { to: "/admin/activity-log", label: "Activity log", icon: Clock },
];

function NavItem({ to, label, icon: Icon, count, onNavigate }) {
  return (
    <NavLink to={to} onClick={onNavigate}>
      <Icon {...MEDIUM_ICON} />
      {label}
      {count > 0 && <span className="count">{count}</span>}
    </NavLink>
  );
}

function NavSection({ title, items, onNavigate }) {
  const counts = useAdminCounts();
  return (
    <nav className="mc-nav" aria-label={title}>
      <span className="overline">{title}</span>
      {items.map((item) => (
        <NavItem
          key={item.to}
          {...item}
          count={counts[item.countName]}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

// Hides links to pages where the user cannot do anything.
const isVisible = (user) => (item) =>
  !item.needs || item.needs.some((action) => can(user, action));

export function SidebarContent({ user, onSignOut, onNavigate }) {
  return (
    <>
      <div className="mc-sidebar__logo">
        <Logo />
      </div>
      <NavSection
        title="Clinical"
        items={CLINICAL.filter(isVisible(user))}
        onNavigate={onNavigate}
      />
      {isHead(user) && (
        <NavSection title="Administration" items={ADMINISTRATION} onNavigate={onNavigate} />
      )}
      <nav className="mc-nav foot" aria-label="Account">
        <NavItem to="/profile" label="My profile" icon={User} onNavigate={onNavigate} />
        <button type="button" onClick={onSignOut}>
          <LogOut {...MEDIUM_ICON} />
          Sign out
        </button>
      </nav>
    </>
  );
}

export default function Sidebar({ user, onSignOut }) {
  return (
    <aside className="mc-sidebar" aria-label="Main navigation">
      <SidebarContent user={user} onSignOut={onSignOut} />
    </aside>
  );
}
