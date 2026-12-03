export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export function apiUrl(caminho) {
  return `${API_URL}/${String(caminho).replace(/^\/+/, "")}`;
}

export async function apiFetch(caminho, options = {}) {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem("token");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(apiUrl(caminho), { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return res;
}
