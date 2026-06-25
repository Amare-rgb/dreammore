/* eslint-disable react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, no data-fetching library in scope */
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card, Badge } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import SignaturePad, { SignaturePadHandle } from "@/components/SignaturePad";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Event, Attendance, Certificate } from "@/types";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/certificates", label: "My certificates" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function EventDetailPage() {
  const { user, loading: authLoading } = useRequireAuth("USER");
  const params = useParams();
  const eventId = params.id as string;
  const signaturePadRef = useRef<SignaturePadHandle>(null);

  const [event, setEvent] = useState<Event | null>(null);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signatureEmpty, setSignatureEmpty] = useState(true);

  const load = useCallback(async () => {
    setError("");
    try {
      const [eventRes, attendanceRes, certsRes] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/attendance/${eventId}/mine`),
        api.get("/certificates/mine"),
      ]);
      setEvent(eventRes.data.event);
      setAttendances(attendanceRes.data.attendances);
      const cert = certsRes.data.certificates.find(
        (c: Certificate) => c.eventId === eventId
      );
      setCertificate(cert || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  // Use UTC day comparison to match the backend's startOfToday() which stores UTC midnight.
  const markedToday = attendances.some((a) => {
    const d = new Date(a.attendanceDate);
    const now = new Date();
    return (
      d.getUTCFullYear() === now.getUTCFullYear() &&
      d.getUTCMonth() === now.getUTCMonth() &&
      d.getUTCDate() === now.getUTCDate()
    );
  });

  async function handleSubmit() {
    if (!signaturePadRef.current || signaturePadRef.current.isEmpty()) {
      setError("Please draw your signature before submitting.");
      return;
    }
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const signature = signaturePadRef.current.toDataURL();
      const { data } = await api.post(`/attendance/${eventId}/mark`, {
        signature,
      });
      setSuccess(
        data.certificate
          ? "Attendance marked! You've reached the required sessions — your certificate has been generated."
          : "Attendance marked for today. Thank you!"
      );
      signaturePadRef.current.clear();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user) {
    return <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
        <DashboardNav links={NAV_LINKS} />
        <main className="mx-auto max-w-3xl px-6 py-10">
          <p className="text-sm" style={{ color: 'var(--color-navy-500)' }}>Loading event…</p>
        </main>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
        <DashboardNav links={NAV_LINKS} />
        <main className="mx-auto max-w-3xl px-6 py-10">
          <Alert tone="danger">{error || "Event not found."}</Alert>
        </main>
      </div>
    );
  }

  const pct = Math.min(
    100,
    (attendances.length / event.requiredAttendance) * 100
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link
          href="/dashboard"
          className="text-sm hover:underline"
          style={{ color: 'var(--color-navy-500)' }}
        >
          ← Back to events
        </Link>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold" style={{ color: 'var(--color-navy-900)' }}>
              {event.title}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-500)' }}>
              {formatDate(event.date)}
            </p>
          </div>
          {certificate && <Badge tone="success">Certified</Badge>}
        </div>

        <p className="mt-4 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--color-navy-600)' }}>
          {event.description}
        </p>

        {/* Progress */}
        <Card className="mt-6 p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium" style={{ color: 'var(--color-navy-900)' }}>
              Attendance progress
            </span>
            <span style={{ color: 'var(--color-navy-500)' }}>
              {attendances.length} / {event.requiredAttendance}
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-navy-50)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ 
                width: `${pct}%`,
                backgroundColor: 'var(--color-amber-500)'
              }}
            />
          </div>

          {attendances.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {attendances.map((a) => (
                <span
                  key={a.id}
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{ 
                    backgroundColor: 'var(--color-success-bg)',
                    color: 'var(--color-success)'
                  }}
                >
                  {new Date(a.attendanceDate).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              ))}
            </div>
          )}
        </Card>

        {success && (
          <div className="mt-6">
            <Alert tone="success">{success}</Alert>
          </div>
        )}
        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {/* Certificate ready */}
        {certificate && (
          <Card className="mt-6 p-6" style={{ borderColor: 'var(--color-amber-500)' }}>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold" style={{ color: 'var(--color-navy-900)' }}>
               Your certificate is ready
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-600)' }}>
              You completed {certificate.attendedCount} sessions for this
              event.
            </p>
            <Link href={`/dashboard/certificates/${certificate.id}`}>
              <Button variant="secondary" size="md" className="mt-4">
                View & download certificate
              </Button>
            </Link>
          </Card>
        )}

        {/* Attendance form */}
        {!certificate && (
          <Card className="mt-6 p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold" style={{ color: 'var(--color-navy-900)' }}>
              {markedToday ? "Today's attendance" : "Mark today's attendance"}
            </h2>

            {markedToday ? (
              <p className="mt-2 text-sm" style={{ color: 'var(--color-navy-600)' }}>
                You&apos;ve already marked attendance for today. Come back
                tomorrow to continue your progress.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-500)' }}>
                  Confirm your details, then sign to mark yourself present
                  today.
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl p-4 text-sm" style={{ backgroundColor: 'var(--color-navy-50)' }}>
                  <Field label="Name" value={user.name} />
                  <Field label="Job" value={user.job} />
                  <Field label="Phone" value={user.phone} />
                  <Field label="Email" value={user.email} />
                </dl>

                <div className="mt-5">
                  <p className="mb-2 text-sm font-medium" style={{ color: 'var(--color-navy-700)' }}>
                    Signature
                  </p>
                  <SignaturePad
                    ref={signaturePadRef}
                    onChange={(empty) => setSignatureEmpty(empty)}
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  loading={submitting}
                  disabled={signatureEmpty}
                  size="lg"
                  className="mt-5 w-full sm:w-auto"
                >
                  Confirm attendance
                </Button>
              </>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-navy-500)' }}>
        {label}
      </dt>
      <dd className="mt-0.5 font-medium" style={{ color: 'var(--color-navy-900)' }}>{value}</dd>
    </div>
  );
}