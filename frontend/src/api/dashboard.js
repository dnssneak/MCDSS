// Dashboard numbers for the signed-in user's role, and dashboard visits ("Last active").
import { request } from "./client.js";

export const getDashboard = () => request("/dashboard");

export const recordDashboardVisit = () => request("/dashboard/visit", { method: "POST" });
