// Message box, with the messages for no reply (CH-06) and too many characters (CH-07).
import { Send } from "lucide-react";
import { useState } from "react";
import Alert from "../../components/ui/Alert.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { useAssistant } from "./AssistantContext.jsx";

const MAX_LENGTH = 500;

// On touch screens, focusing the field would open the keyboard over the example questions.
const hasMouse = () => window.matchMedia("(pointer: fine)").matches;

export default function MessageForm({ focusOnOpen }) {
  const { ask, waiting, failure } = useAssistant();
  const [text, setText] = useState("");
  const message = text.trim();
  const tooLong = message.length > MAX_LENGTH;

  function send(event) {
    event.preventDefault();
    if (!message || tooLong || waiting) return;
    ask(message);
    setText("");
  }

  // Enter sends and Shift+Enter adds a line. Some keyboards use Enter to choose a word first.
  function sendOnEnter(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
  }

  return (
    <form className="mc-chat__foot" onSubmit={send}>
      {failure && <Alert title="No reply">{failure}</Alert>}
      {/* The same field is used for both layouts, so the cursor stays in place. */}
      <div className={tooLong ? "stack-2" : "mc-chat__compose"}>
        <textarea
          className="mc-textarea"
          rows={tooLong ? 3 : 1}
          placeholder="Ask a question"
          aria-label="Message"
          aria-invalid={tooLong || undefined}
          aria-describedby={tooLong ? "message-error" : undefined}
          autoFocus={focusOnOpen && hasMouse()}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={sendOnEnter}
        />
        {!tooLong && (
          <button
            className="mc-btn mc-btn--primary mc-btn--icon"
            type="submit"
            aria-label="Send"
            disabled={waiting}
          >
            <Send {...SMALL_ICON} />
          </button>
        )}
      </div>
      {tooLong && (
        <div className="between">
          <span className="mc-error" id="message-error" role="alert">
            Keep messages under 500 characters.
          </span>
          <span className="cap mono">{`${message.length} / ${MAX_LENGTH}`}</span>
        </div>
      )}
      <span className="mc-chat__note">
        General help only. Not for diagnosis. Chats are not saved.
      </span>
    </form>
  );
}
