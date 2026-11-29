// The sidebar on phones. Opens from the menu button in the top bar.
import { X } from "lucide-react";
import { useEffect } from "react";
import Dialog from "../ui/Dialog.jsx";
import { SMALL_ICON } from "../ui/iconProps.js";
import { SidebarContent } from "./Sidebar.jsx";

// Must match the width in styles/screens.css where the sidebar is hidden.
const SMALL_SCREEN = "(max-width: 720px)";

export default function MobileMenu({ user, onSignOut, onClose }) {
  // Closes if the screen becomes large enough to show the sidebar, for example when turned.
  useEffect(() => {
    const small = window.matchMedia(SMALL_SCREEN);
    const handleChange = () => {
      if (!small.matches) onClose();
    };
    small.addEventListener("change", handleChange);
    return () => small.removeEventListener("change", handleChange);
  }, [onClose]);

  return (
    <Dialog className="menu-page" label="Menu" onCancel={onClose} closeOnBackdrop>
      <div className="mc-sidebar">
        <button
          className="mc-btn mc-btn--ghost mc-btn--icon menu-page__close"
          type="button"
          aria-label="Close menu"
          onClick={onClose}
        >
          <X {...SMALL_ICON} />
        </button>
        <SidebarContent user={user} onSignOut={onSignOut} onNavigate={onClose} />
      </div>
    </Dialog>
  );
}
