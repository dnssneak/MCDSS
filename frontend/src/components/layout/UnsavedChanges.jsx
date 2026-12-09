// GL-08 Unsaved changes. A form with changes that are not saved yet registers itself with
// useUnsavedChanges(); leaving its page then asks first. Refreshing or closing the tab shows the
// browser's own "Leave site?" prompt, as browsers allow nothing else there (DECISIONS.md, F16).
// Signing out or a session ending does not ask: the form is gone before the sign-in page opens,
// and GL-03 and GL-12 already ask or warn.
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { useBlocker } from "react-router";
import Modal from "../ui/Modal.jsx";

const UnsavedChangesContext = createContext(null);

export function UnsavedChangesProvider({ children }) {
  // A count, not state: it must be up to date the moment a form saves and moves on, or is
  // removed, before React renders again.
  const unsaved = useRef(0);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsaved.current > 0 && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    const warn = (event) => {
      if (unsaved.current > 0) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return (
    <UnsavedChangesContext value={unsaved}>
      {children}
      {blocker.state === "blocked" && (
        <Modal
          title="Leave without saving?"
          onCancel={() => blocker.reset()}
          actions={
            <>
              <button
                className="mc-btn mc-btn--secondary"
                type="button"
                onClick={() => blocker.reset()}
              >
                Stay
              </button>
              <button
                className="mc-btn mc-btn--danger"
                type="button"
                onClick={() => blocker.proceed()}
              >
                Leave without saving
              </button>
            </>
          }
        >
          <p>You have unsaved changes on this page. They will be lost if you leave.</p>
        </Modal>
      )}
    </UnsavedChangesContext>
  );
}

// `unsaved`: the form has changes that are not saved and is not saving them now. While a form is
// saving, it may move on to the next page without asking. The returned function lets go at once,
// for a form whose save can finish before React renders again (the chest X-ray upload).
export function useUnsavedChanges(unsaved) {
  const count = useContext(UnsavedChangesContext);
  const held = useRef(false);
  const release = useCallback(() => {
    if (!held.current) return;
    held.current = false;
    count.current -= 1;
  }, [count]);
  useEffect(() => {
    if (!unsaved) return undefined;
    count.current += 1;
    held.current = true;
    return release;
  }, [unsaved, count, release]);
  return release;
}
