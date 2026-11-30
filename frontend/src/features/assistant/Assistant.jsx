// CH-01 Assistant button and CH-02 chat box, on signed-in pages. Hidden if the Head Radiologist
// has turned off the Assistant for this user.
import { useState } from "react";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { useAssistant } from "./AssistantContext.jsx";
import BotIcon from "./BotIcon.jsx";
import ChatBox from "./ChatBox.jsx";

export default function Assistant() {
  const { user } = useAuth();
  const { open, setOpen } = useAssistant();
  // Moves the focus only after the user opens or closes the chat, not when the page changes.
  const [toggled, setToggled] = useState(false);

  if (!can(user, "USE_ASSISTANT")) return null;

  function toggle(next) {
    setToggled(true);
    setOpen(next);
  }

  if (open) return <ChatBox focusOnOpen={toggled} onClose={() => toggle(false)} />;
  return (
    <button
      className="fab"
      type="button"
      aria-label="Open assistant"
      title="Assistant"
      autoFocus={toggled}
      onClick={() => toggle(true)}
    >
      <BotIcon />
    </button>
  );
}
