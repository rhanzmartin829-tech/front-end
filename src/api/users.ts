import { request } from "./http";
import type { User, UserPayload } from "../types";

export const usersApi = {
  getAll: async (): Promise<User[]> => (await request<{ data: User[] }>("/users")).data,

  create: (payload: UserPayload) =>
    request<{ data: User }>("/users", { method: "POST", body: JSON.stringify(payload) }),

  update: (id: string, payload: UserPayload) =>
    request<{ data: User }>(`/users/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  remove: (id: string) => request<{ message: string }>(`/users/${id}`, { method: "DELETE" }),
};
