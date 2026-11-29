// Radiologist accounts, for the Head Radiologist.
import { request } from "./client.js";

const PATH = "/admin/radiologists";

export function getRadiologists({ status, search }) {
  const query = new URLSearchParams({ search });
  if (status) query.set("status", status);
  return request(`${PATH}?${query}`);
}

export const getRadiologist = (userId) => request(`${PATH}/${encodeURIComponent(userId)}`);

export const suspendRadiologist = (userId, reason) =>
  request(`${PATH}/${userId}/suspend`, { method: "POST", body: { reason } });

export const reactivateRadiologist = (userId) =>
  request(`${PATH}/${userId}/reactivate`, { method: "POST" });

export const savePermissions = (userId, allowed) =>
  request(`${PATH}/${userId}/permissions`, { method: "PUT", body: { allowed } });
