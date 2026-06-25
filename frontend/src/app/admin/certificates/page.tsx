"use client";

import { useEffect, useState } from "react";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Certificate } from "@/types";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
];

export default function AdminCertificatesPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get("/certificates/all")
      .then((res) => setCertificates(res.data.certificates))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) {
    return <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }} />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold" style={{ color: 'var(--color-navy-900)' }}>
          Certificates issued
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-500)' }}>
          Every certificate DreamMore Attendance has generated.
        </p>

        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        <Card className="mt-6 overflow-hidden">
          {loading ? (
            <p className="p-6 text-sm" style={{ color: 'var(--color-navy-500)' }}>Loading…</p>
          ) : certificates.length === 0 ? (
            <p className="p-6 text-sm" style={{ color: 'var(--color-navy-500)' }}>
              No certificates have been issued yet.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide" style={{ borderColor: 'var(--color-navy-100)', color: 'var(--color-navy-500)' }}>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Recipient</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Sessions</th>
                  <th className="px-5 py-3 font-medium">Issued</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b last:border-0"
                    style={{ borderColor: 'var(--color-navy-100)' }}
                  >
                    <td className="px-5 py-3 font-mono text-xs" style={{ color: 'var(--color-navy-900)' }}>
                      {c.certificateCode}
                    </td>
                    <td className="px-5 py-3 font-medium" style={{ color: 'var(--color-navy-900)' }}>
                      {c.user?.name}
                    </td>
                    <td className="px-5 py-3" style={{ color: 'var(--color-navy-600)' }}>
                      {c.event?.title}
                    </td>
                    <td className="px-5 py-3" style={{ color: 'var(--color-navy-600)' }}>
                      {c.attendedCount}
                    </td>
                    <td className="px-5 py-3" style={{ color: 'var(--color-navy-500)' }}>
                      {new Date(c.issuedAt).toLocaleDateString()}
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