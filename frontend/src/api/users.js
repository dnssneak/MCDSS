// The signed-in user's own account.
import { request } from "./client.js";

export const getMe = () => request("/users/me");

export const updateMe = (details) => request("/users/me", { method: "PATCH", body: details });

export const changePassword = (currentPassword, newPassword) =>
  request("/users/me/password", {
    method: "POST",
    body: { current_password: currentPassword, new_password: newPassword },
  });
