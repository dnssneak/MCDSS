// Registration requests, for the Head Radiologist.
import { request } from "./client.js";

const PATH = "/admin/registrations";

export const getRegistrations = (status) => request(`${PATH}?status=${status}`);

export const approveRegistration = (userId) =>
  request(`${PATH}/${userId}/approve`, { method: "POST" });

export const rejectRegistration = (userId, reason) =>
  request(`${PATH}/${userId}/reject`, { method: "POST", body: { reason } });
