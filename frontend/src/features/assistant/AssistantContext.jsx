// Keeps the chat while the user moves between pages. It is only in memory, so refreshing the page
// or signing out clears it (DECISIONS.md).
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { askAssistant } from "../../api/assistant.js";

const RECENT_EXCHANGES = 3;
const NO_REPLY = "The assistant is not responding. Try again in a minute.";

const AssistantContext = createContext(null);

export const useAssistant = () => useContext(AssistantContext);

// Refused messages are never sent again.
const getHistory = (exchanges) =>
  exchanges
    .filter(({ kind }) => kind === "HELP")
    .slice(-RECENT_EXCHANGES)
    .map(({ question, answer }) => ({ question, answer }));

export function AssistantProvider({ children }) {
  const [open, setOpen] = useState(false);
  // Each exchange is { id, question }, then also { kind, answer }, or { failure }.
  const [exchanges, setExchanges] = useState([]);
  const nextId = useRef(0);
  const last = exchanges.at(-1);
  const waiting = Boolean(last && !last.answer && !last.failure);

  const ask = useCallback(
    async (question) => {
      if (waiting) return;
      const id = nextId.current;
      nextId.current += 1;
      const finish = (result) =>
        setExchanges((current) =>
          current.map((exchange) => (exchange.id === id ? { ...exchange, ...result } : exchange)),
        );
      setExchanges((current) => [...current, { id, question }]);
      try {
        const { kind, reply } = await askAssistant(question, getHistory(exchanges));
        finish({ kind, answer: reply });
      } catch (error) {
        // 403: the Head Radiologist has just turned the Assistant off for this user.
        finish({ failure: error.status === 403 ? error.message : NO_REPLY });
      }
    },
    [exchanges, waiting],
  );

  const value = useMemo(
    () => ({ open, setOpen, exchanges, waiting, failure: last?.failure, ask }),
    [open, exchanges, waiting, last, ask],
  );
  return <AssistantContext value={value}>{children}</AssistantContext>;
}
