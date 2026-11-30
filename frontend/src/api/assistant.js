// Asks the Assistant a question. "history" is the recent questions and answers, oldest first.
import { request } from "./client.js";

export const askAssistant = (message, history) =>
  request("/assistant/messages", { method: "POST", body: { message, history } });
