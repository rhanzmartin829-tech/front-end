export type Role = "user" | "admin";

// A user as returned by the backend (never includes the password hash).
export interface User {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  email: string;
  date: string | null; // birthday, "YYYY-MM-DD"
  role?: Role; // only present once the "role" column exists in the database
}

// Fields we can send to the backend when creating/updating.
export interface UserPayload {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  phone_number?: string;
  date?: string;
  role?: string;
}

// What login / register / me return.
export interface Session {
  token?: string; // not included by /auth/me
  user: User;
  roleEnabled: boolean; // does the database have a role column?
  canManageUsers: boolean; // may this person see/edit/delete everyone?
}
