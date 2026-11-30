// CH-03 Introduction and example questions. They are about features that can be used now
// (DECISIONS.md).
import { useAssistant } from "./AssistantContext.jsx";

const EXAMPLES = [
  "What can I do in MCDSS?",
  "How do I change my password?",
  "Why can't I use a feature?",
];

export default function Introduction() {
  const { ask } = useAssistant();
  return (
    <>
      <div className="mc-msg mc-msg--assistant">
        <span className="who">Assistant</span>
        <div className="bubble">
          <p>Ask me how to do something in MCDSS, such as changing your password.</p>
        </div>
      </div>
      <div className="sugg">
        {EXAMPLES.map((question) => (
          <button key={question} type="button" onClick={() => ask(question)}>
            {question}
          </button>
        ))}
      </div>
    </>
  );
}
