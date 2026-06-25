/* eslint-disable react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, no data-fetching library in scope */
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card, Badge } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Event, RosterEntry, Attendance } from "@/types";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
];

export default function AdminEventRosterPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get(`/events/${eventId}/roster`);
      setEvent(data.event);
      setRoster(data.roster);
      setAttendances(data.attendances);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/admin/events"
          className="text-sm text-(--color-navy-500) hover:text-(--color-navy-900)"
        >
          ← Back to events
        </Link>

        {error && (
          <div className="mt-4">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <p className="mt-6 text-sm text-(--color-navy-500)">Loading…</p>
        ) : event ? (
          <>
            <div className="mt-4">
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
                {event.title}
              </h1>
              <p className="mt-1 text-sm text-(--color-navy-500)">
                Requires {event.requiredAttendance} attended dates ·{" "}
                {roster.length} registered
              </p>
            </div>

            <Card className="mt-6 overflow-hidden">
              {roster.length === 0 ? (
                <p className="p-6 text-sm text-(--color-navy-500)">
                  No one has registered for this event yet.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-(--color-navy-100) text-left text-xs uppercase tracking-wide text-(--color-navy-500)">
                      <th className="px-5 py-3 font-medium">Name</th>
                      <th className="px-5 py-3 font-medium">Job</th>
                      <th className="px-5 py-3 font-medium">Phone</th>
                      <th className="px-5 py-3 font-medium">Email</th>
                      <th className="px-5 py-3 font-medium">Attendance</th>
                      <th className="px-5 py-3 font-medium">Certificate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.map((entry) => (
                      <RosterRow
                        key={entry.enrollmentId}
                        entry={entry}
                        required={event.requiredAttendance}
                        attendances={attendances.filter(
                          (a) => a.userId === entry.user.id
                        )}
                        expanded={expandedUserId === entry.user.id}
                        onToggle={() =>
                          setExpandedUserId((id) =>
                            id === entry.user.id ? null : entry.user.id
                          )
                        }
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </>
        ) : (
          <p className="mt-6 text-sm text-(--color-navy-500)">Event not found.</p>
        )}
      </main>
    </div>
  );
}

function RosterRow({
  entry,
  required,
  attendances,
  expanded,
  onToggle,
}: {
  entry: RosterEntry;
  required: number;
  attendances: Attendance[];
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className="cursor-pointer border-b border-(--color-navy-100) hover:bg-(--color-navy-50)"
        onClick={onToggle}
      >
        <td className="px-5 py-3 font-medium text-(--color-navy-900)">
          {entry.user.name}
        </td>
        <td className="px-5 py-3 text-(--color-navy-600)">{entry.user.job}</td>
        <td className="px-5 py-3 text-(--color-navy-600)">{entry.user.phone}</td>
        <td className="px-5 py-3 text-(--color-navy-600)">{entry.user.email}</td>
        <td className="px-5 py-3 text-(--color-navy-600)">
          {entry.attendanceCount} / {required}
        </td>
        <td className="px-5 py-3">
          {entry.hasCertificate ? (
            <Badge tone="success">Issued</Badge>
          ) : entry.eligibleForCertificate ? (
            <Badge tone="warning">Eligible</Badge>
          ) : (
            <Badge tone="neutral">Not yet</Badge>
          )}
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-(--color-navy-100) bg-(--color-navy-50)">
          <td colSpan={6} className="px-5 py-4">
            {attendances.length === 0 ? (
              <p className="text-xs text-(--color-navy-500)">
                No attendance marked yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {attendances.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-lg border border-(--color-navy-100) bg-white p-2"
                  >
                    <p className="mb-1 text-[10px] text-(--color-navy-500)">
                      {new Date(a.attendanceDate).toLocaleDateString()}
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.signature}
                      alt={`${a.name}'s signature on ${new Date(
                        a.attendanceDate
                      ).toLocaleDateString()}`}
                      className="h-12 w-32 rounded bg-(--color-navy-50) object-contain"
                    />
                  </div>
                ))}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
