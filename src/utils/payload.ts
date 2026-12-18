import type { FormValues } from "../components/UserForm";
import type { UserPayload } from "../types";

// Turn form text boxes into the object the API expects.
// Empty optional fields are left out so the backend ignores them.
export function toPayload(v: FormValues, includeRole = false): UserPayload {
  const payload: UserPayload = {
    first_name: v.first_name.trim(),
    last_name: v.last_name.trim(),
    email: v.email.trim(),
  };
  if (v.password) payload.password = v.password;
  if (v.phone_number.trim()) payload.phone_number = v.phone_number.trim();
  if (v.date) payload.date = v.date;
  if (includeRole && v.role) payload.role = v.role;
  return payload;
}
