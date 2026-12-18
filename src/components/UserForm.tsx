import { ChangeEvent, FormEvent, ReactNode, useState } from "react";
import { ApiError } from "../api/http";
import type { User } from "../types";

export interface FormValues {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone_number: string;
  date: string; // birthday
  role: string;
}

interface Props {
  initial?: User; // present = edit mode, absent = create mode
  submitLabel: string;
  onSubmit: (values: FormValues) => Promise<void>;
  onCancel?: () => void;
  showRole?: boolean; // show the Role dropdown (admins only, when the role column exists)
  roleLocked?: boolean; // show it but disabled (you cannot change your own role)
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100 disabled:text-slate-500";

const emptyValues: FormValues = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  phone_number: "",
  date: "",
  role: "user",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export default function UserForm({ initial, submitLabel, onSubmit, onCancel, showRole, roleLocked }: Props) {
  const isEdit = Boolean(initial);
  // Today as YYYY-MM-DD in YOUR timezone (toISOString would use UTC and can be a day off).
  const today = new Date().toLocaleDateString("en-CA");

  const [values, setValues] = useState<FormValues>(
    initial
      ? {
          first_name: initial.first_name,
          last_name: initial.last_name,
          email: initial.email,
          password: "",
          phone_number: initial.phone_number ?? "",
          date: initial.date?.slice(0, 10) ?? "",
          role: initial.role ?? "user",
        }
      : emptyValues
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  // Quick checks in the browser before we bother the server.
  const validate = (): string[] => {
    const problems: string[] = [];
    if (!values.first_name.trim()) problems.push("First name is required.");
    if (!values.last_name.trim()) problems.push("Last name is required.");
    if (!EMAIL_REGEX.test(values.email)) problems.push("Enter a valid email address.");
    if (!isEdit && values.password.length < 8) problems.push("Password must be at least 8 characters.");
    if (isEdit && values.password && values.password.length < 8)
      problems.push("New password must be at least 8 characters.");
    if (!isEdit && !values.date) problems.push("Birthday is required.");
    return problems;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const problems = validate();
    if (problems.length) return setErrors(problems);

    setErrors([]);
    setSubmitting(true);
    try {
      await onSubmit(values);
      if (!isEdit) setValues(emptyValues); // clear the form after registering
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.details.length ? err.details : [err.message]);
      } else {
        setErrors(["Something went wrong. Please try again."]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <ul className="list-inside list-disc space-y-0.5">
            {errors.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <input name="first_name" value={values.first_name} onChange={handleChange} placeholder="Maria" maxLength={50} className={inputClass} />
        </Field>
        <Field label="Last name">
          <input name="last_name" value={values.last_name} onChange={handleChange} placeholder="Santos" maxLength={50} className={inputClass} />
        </Field>
      </div>

      <Field label="Email">
        <input type="email" name="email" value={values.email} onChange={handleChange} placeholder="maria@example.com" maxLength={100} className={inputClass} />
      </Field>

      <Field label={isEdit ? "New password (leave blank to keep current)" : "Password"}>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            maxLength={72}
            autoComplete="new-password"
            className={`${inputClass} pr-16`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone (optional)">
          <input name="phone_number" value={values.phone_number} onChange={handleChange} placeholder="+63 917 123 4567" maxLength={50} className={inputClass} />
        </Field>
        <Field label="Birthday">
          <input type="date" name="date" value={values.date} onChange={handleChange} max={today} className={inputClass} />
        </Field>
      </div>

      {showRole && (
        <Field label="Role">
          <select name="role" value={values.role} onChange={handleChange} disabled={roleLocked} className={inputClass}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          {roleLocked && <span className="mt-1 block text-xs text-slate-500">You cannot change your own role.</span>}
        </Field>
      )}

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
