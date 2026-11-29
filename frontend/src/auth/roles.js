// Roles and permissions, as sent by the API. The API enforces them; the frontend only hides
// what the user cannot do.
const ROLE_NAMES = { RADIOLOGIST: "Radiologist", HEAD_RADIOLOGIST: "Head Radiologist" };

export const isHead = (user) => user.role === "HEAD_RADIOLOGIST";
export const getRoleName = (user) => ROLE_NAMES[user.role];
export const can = (user, action) => user.permissions.includes(action);
