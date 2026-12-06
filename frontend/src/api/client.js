// Calls the API: adds the access token, refreshes the session when needed and reads errors.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Kept in memory only, so it is never saved in the browser.
let accessToken = null;
let refreshing = null;
let onSessionEnded = () => {};

export class ApiError extends Error {
  constructor(status, { detail, code, fields, suspension, duplicate } = {}) {
    super(detail || "The page did not load because of a problem on our side. Try again in a few minutes.");
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.suspension = suspension; // only for ACCOUNT_SUSPENDED
    this.duplicate = duplicate; // only for POSSIBLE_DUPLICATE
  }
}

export function setAccessToken(token) {
  accessToken = token;
}

export function setSessionEndedHandler(handler) {
  onSessionEnded = handler;
}

async function send(path, { method = "GET", body, asFile = false } = {}) {
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      credentials: "include", // the refresh token is in a cookie
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, {
      code: "NO_CONNECTION",
      detail: "MCDSS could not be reached. Check your connection and try again.",
    });
  }
  if (asFile && response.ok) return response.blob();
  // Empty replies (204) can still be labelled as JSON, so check for content too.
  const text = await response.text();
  const isJson = text && response.headers.get("Content-Type")?.includes("json");
  const data = isJson ? JSON.parse(text) : null;
  if (!response.ok) throw new ApiError(response.status, data ?? {});
  return data;
}

// Calls made at the same time share one refresh.
export function refreshSession() {
  refreshing ??= send("/auth/refresh", { method: "POST" })
    .then((session) => {
      accessToken = session.access_token;
      return session;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// For pages that do not need the user to be signed in.
export const publicRequest = send;

// For signed-in pages. If the access token has expired, refreshes the session and tries once more.
export async function request(path, options) {
  try {
    return await send(path, options);
  } catch (error) {
    // With no token, the session has already ended, so a late reply must not restart it.
    if (error.status !== 401 || !accessToken) throw error;
    try {
      await refreshSession();
      return await send(path, options);
    } catch (retryError) {
      if (retryError.status === 401) onSessionEnded(retryError);
      throw retryError;
    }
  }
}

// Sends a file with progress, for XR-04 (fetch cannot report upload progress). "onProgress"
// gets the bytes sent and the total; "onSent" runs once every byte has arrived. The signal
// cancels it. As with request(), an expired access token is refreshed and the upload sent again.
export async function uploadFile(path, form, { onProgress, onSent, signal }) {
  const attempt = () =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", BASE_URL + path);
      xhr.withCredentials = true;
      if (accessToken) xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
      xhr.upload.onprogress = (event) => onProgress(event.loaded, event.total);
      xhr.upload.onload = onSent;
      xhr.onload = () => {
        const isJson = xhr.getResponseHeader("Content-Type")?.includes("json");
        const data = isJson && xhr.responseText ? JSON.parse(xhr.responseText) : null;
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new ApiError(xhr.status, data ?? {}));
      };
      xhr.onerror = () => reject(new ApiError(0, { code: "NO_CONNECTION" }));
      xhr.onabort = () => reject(new ApiError(0, { code: "CANCELLED" }));
      signal.addEventListener("abort", () => xhr.abort(), { once: true });
      xhr.send(form);
    });
  try {
    return await attempt();
  } catch (error) {
    if (error.status !== 401 || !accessToken) throw error;
    try {
      await refreshSession();
      return await attempt();
    } catch (retryError) {
      if (retryError.status === 401) onSessionEnded(retryError);
      throw retryError;
    }
  }
}
