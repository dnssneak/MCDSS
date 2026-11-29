// Signing in and out, registration and password reset.
import { publicRequest } from "./client.js";

const post = (path, body) => publicRequest(`/auth/${path}`, { method: "POST", body });

export const login = (email, password) => post("login", { email, password });
export const logout = () => post("logout");
export const register = (details) => post("register", details);
export const requestPasswordReset = (email) => post("forgot-password", { email });
export const checkResetLink = (token) => post("reset-password/check", { token });
export const resetPassword = (token, newPassword) =>
  post("reset-password", { token, new_password: newPassword });
