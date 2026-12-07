import type { User } from "../types/etulong";

const configuredUrl = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";
const API_URL = configuredUrl.replace(/\/$/, "").endsWith("/api") ? configuredUrl.replace(/\/$/, "") : `${configuredUrl.replace(/\/$/, "")}/api`;

export class ApiError extends Error { constructor(message: string) { super(message); this.name = "ApiError"; } }

export async function api<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(payload.message ?? "Request failed. Please try again.");
  return payload as T;
}

export interface AuthResponse { user: User; token: string; }
export const login = (email: string, password: string) => api<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
export const register = (input: { name: string; email: string; password: string; contactNumber: string; address?: string; role: "DONOR" | "BENEFICIARY"; consent: true }) => api<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(input) });
