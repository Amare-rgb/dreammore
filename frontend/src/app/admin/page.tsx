// frontend/src/app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/attendance", label: "Attendance Monitor" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/comments", label: "Comments" },
];

interface Stats {
  totalUsers: number;
  totalEvents: number;
  activeEvents: number;
  totalAttendances: number;
  totalCertificates: number;
}

interface RecentAttendance {
  id: string;
  name: string;
  attendanceDate: string;
  event: { title: string };
}

export default function AdminOverviewPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentAttendance[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get("/admin/stats")
      .then((res) => {
        setStats(res.data.stats);
        setRecent(res.data.recentAttendances);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
              Admin Overview
            </h1>
            <p className="mt-1 text-sm text-(--color-navy-500)">
              Manage events, monitor attendance, and oversee the entire system.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/attendance">
              <Button variant="primary">Attendance Monitor</Button>
            </Link>
            <Link href="/admin/events">
              <Button variant="secondary">Create Event</Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-sm text-(--color-navy-500)">Loading...</p>
        ) : (
          stats && (
            <>
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
                <StatCard label="Total Users" value={stats.totalUsers} />
                <StatCard label="Total Events" value={stats.totalEvents} />
                <StatCard label="Active Events" value={stats.activeEvents} />
                <StatCard
                  label="Attendance Marks"
                  value={stats.totalAttendances}
                />
                <StatCard
                  label="Certificates Issued"
                  value={stats.totalCertificates}
                  accent
                />
              </div>

              <div className="mt-10">
                <h2 className="mb-4 font-[family-name:var(--font-display)] text-lg font-semibold text-(--color-navy-900)">
                  Recent Attendance
                </h2>
                <Card className="overflow-hidden">
                  {recent.length === 0 ? (
                    <p className="p-6 text-sm text-(--color-navy-500)">
                      No attendance marked yet.
                    </p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-(--color-navy-100) text-left text-xs uppercase tracking-wide text-(--color-navy-500)">
                          <th className="px-5 py-3 font-medium">Name</th>
                          <th className="px-5 py-3 font-medium">Event</th>
                          <th className="px-5 py-3 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recent.map((r) => (
                          <tr
                            key={r.id}
                            className="border-b border-(--color-navy-100) last:border-0"
                          >
                            <td className="px-5 py-3 font-medium text-(--color-navy-900)">
                              {r.name}
                            </td>
                            <td className="px-5 py-3 text-(--color-navy-600)">
                              {r.event.title}
                            </td>
                            <td className="px-5 py-3 text-(--color-navy-500)">
                              {new Date(r.attendanceDate).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </Card>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-(--color-navy-500)">
        {label}
      </p>
      <p
        className={`mt-2 font-[family-name:var(--font-display)] text-3xl font-bold ${
          accent ? "text-(--color-amber-500)" : "text-(--color-navy-900)"
        }`}
      >
        {value}
      </p>
    </Card>
  );
}