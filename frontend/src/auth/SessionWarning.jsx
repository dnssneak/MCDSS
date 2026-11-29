// GL-12 Session about to expire. Runs the idle timer, and the user check, on every signed-in page.
import Modal from "../components/ui/Modal.jsx";
import useAuth from "./useAuth.js";
import useSessionTimer from "./useSessionTimer.js";
import useUserRefresh from "./useUserRefresh.js";

export default function SessionWarning() {
  const { signOut } = useAuth();
  const { warning, stay } = useSessionTimer();
  useUserRefresh();
  if (!warning) return null;

  return (
    <Modal
      title="Your session ends in 2 minutes"
      onCancel={stay}
      actions={
        <>
          <button className="mc-btn mc-btn--secondary" type="button" onClick={() => signOut()}>
            Sign out
          </button>
          <button className="mc-btn mc-btn--primary" type="button" onClick={stay}>
            Stay signed in
          </button>
        </>
      }
    >
      <p>
        You have been inactive for 28 minutes. Stay signed in to keep working. Unsaved changes are
        lost when the session ends.
      </p>
    </Modal>
  );
}
