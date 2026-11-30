// CH-02 to CH-06 Chat box: the introduction and example questions, or the conversation.
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { useAssistant } from "./AssistantContext.jsx";
import BotIcon from "./BotIcon.jsx";
import ChatMessage from "./ChatMessage.jsx";
import Introduction from "./Introduction.jsx";
import MessageForm from "./MessageForm.jsx";

export default function ChatBox({ focusOnOpen, onClose }) {
  const { exchanges } = useAssistant();
  const log = useRef(null);

  // Keeps the newest message in view.
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [exchanges]);

  return (
    <div className="chat-dock">
      <section
        className="mc-chat"
        aria-label="Assistant"
        onKeyDown={(event) => event.key === "Escape" && onClose()}
      >
        <div className="mc-chat__head">
          <span className="as-mark">
            <BotIcon />
          </span>
          <div>
            <div className="title">Assistant</div>
            <div className="sub">Help with using MCDSS</div>
          </div>
          <button
            className="mc-btn mc-btn--ghost mc-btn--icon mc-btn--sm"
            type="button"
            aria-label="Close assistant"
            onClick={onClose}
          >
            <X {...SMALL_ICON} />
          </button>
        </div>
        <div className="mc-chat__log" ref={log} aria-live="polite" tabIndex={0}>
          {exchanges.length === 0 && <Introduction />}
          {exchanges.map(({ id, question, answer, failure }) => (
            <ChatMessage key={id} question={question} answer={answer} failed={Boolean(failure)} />
          ))}
        </div>
        <MessageForm focusOnOpen={focusOnOpen} />
      </section>
    </div>
  );
}
