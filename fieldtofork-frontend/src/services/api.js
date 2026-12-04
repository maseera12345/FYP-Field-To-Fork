const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const UNAUTHORIZED_EVENT = "f2f:unauthorized";

export function getStoredToken() {
  try {
    return localStorage.getItem("f2f-token");
  } catch {
    return null;
  }
}

export function storeToken(token) {
  try {
    if (token) localStorage.setItem("f2f-token", token);
    else localStorage.removeItem("f2f-token");
  } catch {
    // Storage can be unavailable in private/restricted browser contexts.
  }
}

/**
 * apiRequest("/path", { method, body, token, headers })
 * - body can be a plain object (sent as JSON) or FormData (image uploads).
 * - FIX: extra headers are now merged; before, `...options` replaced the whole headers object
 *   and silently dropped Authorization / Content-Type.
 */
export async function apiRequest(path, { method = "GET", body, token, headers = {}, ...options } = {}) {
  const authToken = token || getStoredToken();
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      ...options,
      headers: {
        ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      ...(body ? { body: isForm ? body : JSON.stringify(body) } : {}),
    });
  } catch {
    const error = new Error("Cannot reach the server. Check your internet and make sure the backend is running.");
    error.status = 0;
    throw error;
  }

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  // Token expired / account deactivated -> let AuthContext log the user out.
  if (response.status === 401 && authToken && !path.startsWith("/auth/login")) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.details = payload.errors || [];
    throw error;
  }

  return payload;
}
