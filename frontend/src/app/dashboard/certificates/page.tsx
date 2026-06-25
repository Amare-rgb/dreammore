"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card, EmptyState } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Certificate } from "@/types";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/certificates", label: "My certificates" },
];

export default function CertificatesPage() {
  const { user, loading: authLoading } = useRequireAuth("USER");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get("/certificates/mine")
      .then((res) => setCertificates(res.data.certificates))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
          My certificates
        </h1>
        <p className="mt-1 text-sm text-(--color-navy-500)">
          Earned automatically once you complete an event&apos;s required
          attendance.
        </p>

        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-(--color-navy-500)">Loading…</p>
          ) : certificates.length === 0 ? (
            <EmptyState
              title="No certificates yet"
              description="Keep attending your registered events — your certificate will appear here automatically once you hit the required number of sessions."
              action={
                <Link href="/dashboard">
                  <Button variant="primary" size="sm">
                    View my events
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certificates.map((cert) => (
                <Card key={cert.id} className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-(--color-amber-500)">
                    {cert.certificateCode}
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-(--color-navy-900)">
                    {cert.event?.title}
                  </h3>
                  <p className="mt-1 text-sm text-(--color-navy-500)">
                    Issued{" "}
                    {new Date(cert.issuedAt).toLocaleDateString(undefined, {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <Link href={`/dashboard/certificates/${cert.id}`}>
                    <Button variant="primary" size="sm" className="mt-4">
                      View certificate
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
