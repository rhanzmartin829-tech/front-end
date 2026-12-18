import type { User } from "../types";
import { formatDate, initials } from "../utils/format";

interface Props {
  users: User[];
  currentUserId: string;
  showRole: boolean;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export default function UserTable({ users, currentUserId, showRole, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Phone</th>
            <th className="px-4 py-3 font-medium">Birthday</th>
            {showRole && <th className="px-4 py-3 font-medium">Role</th>}
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => {
            const isMe = user.id === currentUserId;
            return (
              <tr key={user.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                      {initials(user.first_name, user.last_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {user.first_name} {user.last_name}
                        {isMe && <span className="ml-2 text-xs font-normal text-slate-400">(you)</span>}
                      </p>
                      <p className="truncate text-slate-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{user.phone_number || "-"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(user.date)}</td>
                {showRole && (
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {user.role ?? "user"}
                    </span>
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    onClick={() => onEdit(user)}
                    className="rounded-md px-2 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    Edit
                  </button>
                  {!isMe && (
                    <button
                      onClick={() => onDelete(user)}
                      className="ml-1 rounded-md px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
