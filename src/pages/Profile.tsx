import { useEffect, useState } from "react";
import { usersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import UserForm, { FormValues } from "../components/UserForm";
import { formatDate, initials } from "../utils/format";
import { toPayload } from "../utils/payload";

// Normal-user view: you can only see and edit YOUR OWN details.
export default function Profile() {
  const { user, roleEnabled, refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!user) return null;

  const handleUpdate = async (values: FormValues) => {
    await usersApi.update(user.id, toPayload(values, false)); // users can never change their role
    await refresh();
    setEditing(false);
    setToast("Your profile was updated.");
  };

  const rows: [string, string][] = [
    ["Email", user.email],
    ["Phone", user.phone_number || "-"],
    ["Birthday", formatDate(user.date)],
  ];

  return (
    <div className="min-h-screen">
      {toast && <Toast type="success" text={toast} />}
      <Header subtitle="Your account" />

      <main className="mx-auto max-w-xl px-4 py-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">
              {initials(user.first_name, user.last_name)}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {user.first_name} {user.last_name}
              </h2>
              {roleEnabled && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {user.role ?? "user"}
                </span>
              )}
            </div>
          </div>

          <dl className="mt-6 divide-y divide-slate-100 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between py-3">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>

          <button
            onClick={() => setEditing(true)}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Edit my profile
          </button>
        </section>
      </main>

      {editing && (
        <Modal title="Edit my profile" onClose={() => setEditing(false)}>
          <UserForm
            initial={user}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
    </div>
  );
}
