// CH-04 One question, with its reply or the typing dots. If it failed, MessageForm says so (CH-06).
import ReplyText from "./ReplyText.jsx";

export default function ChatMessage({ question, answer, failed }) {
  return (
    <>
      <div className="mc-msg mc-msg--user">
        <span className="who">You</span>
        <div className="bubble">
          <p>{question}</p>
        </div>
      </div>
      {!failed && (
        <div className="mc-msg mc-msg--assistant">
          <span className="who">Assistant</span>
          {answer ? (
            <div className="bubble">
              <ReplyText text={answer} />
            </div>
          ) : (
            <span className="mc-typing" role="img" aria-label="Assistant is typing">
              <i />
              <i />
              <i />
            </span>
          )}
        </div>
      )}
    </>
  );
}
