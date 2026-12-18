import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "../api/http";
import { usersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types";
import Header from "../components/Header";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import UserForm, { FormValues } from "../components/UserForm";
import UserTable from "../components/UserTable";
import { toPayload } from "../utils/payload";

// Admin view: see, add, edit and delete everyone.
export default function Dashboard() {
  const { user: me, roleEnabled, refresh } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Hide the toast after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.first_name} ${u.last_name} ${u.email} ${u.phone_number ?? ""}`.toLowerCase().includes(q)
    );
  }, [users, search]);

  if (!me) return null;

  // Errors are thrown on purpose: UserForm catches them and shows them under the form.
  const handleCreate = async (values: FormValues) => {
    await usersApi.create(toPayload(values, roleEnabled));
    setToast({ type: "success", text: "User created successfully." });
    await loadUsers();
  };

  const handleUpdate = async (values: FormValues) => {
    if (!editing) return;
    // Only send the role if the admin actually changed it.
    const roleChanged = roleEnabled && values.role !== (editing.role ?? "user");
    await usersApi.update(editing.id, toPayload(values, roleChanged));
    if (editing.id === me.id) await refresh(); // update the name shown in the header
    setEditing(null);
    setToast({ type: "success", text: "User updated." });
    await loadUsers();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await usersApi.remove(deleting.id);
      setDeleting(null);
      setToast({ type: "success", text: "User deleted." });
      await loadUsers();
    } catch (err) {
      setDeleting(null);
      setToast({ type: "error", text: err instanceof ApiError ? err.message : "Delete failed." });
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="min-h-screen">
      {toast && <Toast type={toast.type} text={toast.text} />}
      <Header subtitle="Create, view, edit, and delete users" />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-5">
        {/* Add-user form */}
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Add a new user</h2>
          <UserForm submitLabel="Create user" onSubmit={handleCreate} showRole={roleEnabled} />
        </section>

        {/* User list */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              All users <span className="text-sm font-normal text-slate-400">({users.length})</span>
            </h2>
            <div className="flex gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 sm:w-64"
              />
              <button
                onClick={loadUsers}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">Loading users...</p>
          ) : loadError ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-red-600">{loadError}</p>
              <button
                onClick={loadUsers}
                className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              {users.length === 0 ? "No users yet." : "No users match your search."}
            </p>
          ) : (
            <UserTable
              users={filtered}
              currentUserId={me.id}
              showRole={roleEnabled}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          )}
        </section>
      </main>

      {/* Edit modal */}
      {editing && (
        <Modal title="Edit user" onClose={() => setEditing(null)}>
          <UserForm
            initial={editing}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            showRole={roleEnabled}
            roleLocked={editing.id === me.id}
          />
        </Modal>
      )}

      {/* Delete confirmation */}
      {deleting && (
        <Modal title="Delete user?" onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-semibold">
              {deleting.first_name} {deleting.last_name}
            </span>
            ? This cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteBusy}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleteBusy ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
