"use client";

import { useEffect, useState } from "react";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
];

interface AdminUserRow {
  id: string;
  name: string;
  job: string;
  phone: string;
  email: string;
  createdAt: string;
  _count: { enrollments: number; attendances: number; certificates: number };
}

export default function AdminUsersPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
          Users
        </h1>
        <p className="mt-1 text-sm text-(--color-navy-500)">
          Everyone registered on DreamMore Attendance.
        </p>

        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        <Card className="mt-6 overflow-hidden">
          {loading ? (
            <p className="p-6 text-sm text-(--color-navy-500)">Loading…</p>
          ) : users.length === 0 ? (
            <p className="p-6 text-sm text-(--color-navy-500)">
              No users have registered yet.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-(--color-navy-100) text-left text-xs uppercase tracking-wide text-(--color-navy-500)">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Job</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Events</th>
                  <th className="px-5 py-3 font-medium">Certificates</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-(--color-navy-100) last:border-0"
                  >
                    <td className="px-5 py-3 font-medium text-(--color-navy-900)">
                      {u.name}
                    </td>
                    <td className="px-5 py-3 text-(--color-navy-600)">{u.job}</td>
                    <td className="px-5 py-3 text-(--color-navy-600)">{u.phone}</td>
                    <td className="px-5 py-3 text-(--color-navy-600)">{u.email}</td>
                    <td className="px-5 py-3 text-(--color-navy-600)">
                      {u._count.enrollments}
                    </td>
                    <td className="px-5 py-3 text-(--color-navy-600)">
                      {u._count.certificates}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </main>
    </div>
  );
}
