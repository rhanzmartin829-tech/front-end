// One place that talks to the backend. Every request adds the login token automatically.
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "auth_token";

// The token is kept in localStorage so you stay logged in after refreshing the page.
export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable */
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable */
    }
  },
};

// AuthContext registers a function here. We call it when the server says
// "401: your token is invalid or expired" so the app can send you back to the login page.
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn;
};

// An error that carries the backend's message and its list of problems.
export class ApiError extends Error {
  details: string[];
  status: number;
  constructor(message: string, details: string[] = [], status = 0) {
    super(message);
    this.details = details;
    this.status = status;
  }
}

// useAuth=false is for login/register, which must not send a token.
export async function request<T>(path: string, options: RequestInit = {}, useAuth = true): Promise<T> {
  const token = useAuth ? tokenStore.get() : null;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?");
  }

  let body: any = null;
  try {
    body = await response.json();
  } catch {
    /* response had no JSON body */
  }

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized?.();
    throw new ApiError(body?.message ?? "Request failed.", body?.errors ?? [], response.status);
  }
  return body as T;
}
