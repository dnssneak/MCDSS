// CH-03 Introduction and example questions. The Head Radiologist does not send change requests,
// so their third question is about reviewing one instead (DECISIONS.md).
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { useAssistant } from "./AssistantContext.jsx";

const SHARED_EXAMPLES = ["How do I upload a chest X-ray?", "Which image files are accepted?"];
const RADIOLOGIST_EXAMPLE = "How do I request a change to a patient?";
const HEAD_EXAMPLE = "How do I review a change request?";

export default function Introduction() {
  const { ask } = useAssistant();
  const { user } = useAuth();
  const examples = [...SHARED_EXAMPLES, isHead(user) ? HEAD_EXAMPLE : RADIOLOGIST_EXAMPLE];
  return (
    <>
      <div className="mc-msg mc-msg--assistant">
        <span className="who">Assistant</span>
        <div className="bubble">
          <p>
            Ask me how to do something in MCDSS, such as adding a patient or uploading a chest
            X-ray.
          </p>
        </div>
      </div>
      <div className="sugg">
        {examples.map((question) => (
          <button key={question} type="button" onClick={() => ask(question)}>
            {question}
          </button>
        ))}
      </div>
    </>
  );
}
