const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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

export async function apiRequest(path, { method = "GET", body, token, ...options } = {}) {
  const authToken = token || getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options.headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    ...options,
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.details = payload.errors || [];
    throw error;
  }

  return payload;
}
