const base = (import.meta.env.VITE_API || "http://localhost:3000").replace(/\/+$/, "");
export const API_URL = base.startsWith("http") ? base : `https://${base}`;

const TOKEN_KEY = "gymx_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const storeToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const UNAUTHORIZED_EVENT = "gymx:unauthorized";

export async function apiFetch(path, { method = "GET", body, auth = true, headers = {} } = {}) {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const token = auth ? getToken() : "";

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    /* non-JSON response */
  }

  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    const error = new Error(json?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return json && "data" in json ? json.data : json;
}