// Dashboard numbers for the signed-in user's role.
import { request } from "./client.js";

export const getDashboard = () => request("/dashboard");
