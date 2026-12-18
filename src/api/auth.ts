import { request } from "./http";
import type { Session, UserPayload } from "../types";

export const authApi = {
  login: (email: string, password: string) =>
    request<{ data: Session }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false),

  register: (payload: UserPayload) =>
    request<{ data: Session }>("/auth/register", { method: "POST", body: JSON.stringify(payload) }, false),

  // Asks the backend "is my saved token still valid, and who am I?"
  me: () => request<{ data: Session }>("/auth/me"),
};
