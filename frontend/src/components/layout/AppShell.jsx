// Layout for signed-in pages: the sidebar or phone menu, the page, the Assistant and the
// sign-out dialog (GL-03).
import { LogOut } from "lucide-react";
import { useCallback, useState } from "react";
import { Outlet } from "react-router";
import useAuth from "../../auth/useAuth.js";
import Assistant from "../../features/assistant/Assistant.jsx";
import { SMALL_ICON } from "../ui/iconProps.js";
import Modal from "../ui/Modal.jsx";
import MobileMenu from "./MobileMenu.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppShell() {
  const { user, signOut } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cancel = () => setConfirming(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  function askToSignOut() {
    setMenuOpen(false);
    setConfirming(true);
  }

  return (
    <div className="mc-shell">
      <Sidebar user={user} onSignOut={askToSignOut} />
      <Outlet context={{ openMenu }} />
      <Assistant />
      {menuOpen && <MobileMenu user={user} onSignOut={askToSignOut} onClose={closeMenu} />}
      {confirming && (
        <Modal
          title="Sign out?"
          onCancel={cancel}
          actions={
            <>
              <button className="mc-btn mc-btn--secondary" type="button" onClick={cancel}>
                Cancel
              </button>
              <button className="mc-btn mc-btn--primary" type="button" onClick={() => signOut()}>
                <LogOut {...SMALL_ICON} />
                Sign out
              </button>
            </>
          }
        >
          <p>You will need your email and password to sign in again.</p>
        </Modal>
      )}
    </div>
  );
}
