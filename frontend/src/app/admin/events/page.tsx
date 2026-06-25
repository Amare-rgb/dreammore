/* eslint-disable react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, no data-fetching library in scope */
"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card, Badge, EmptyState } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Event } from "@/types";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminEventsPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get("/events");
      setEvents(data.events);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  async function handleToggleActive(event: Event) {
    try {
      await api.patch(`/events/${event.id}`, { isActive: !event.isActive });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(event: Event) {
    if (
      !confirm(
        `Delete "${event.title}"? This removes all enrollments and attendance records for it. This can't be undone.`
      )
    )
      return;
    try {
      await api.delete(`/events/${event.id}`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
              Events
            </h1>
            <p className="mt-1 text-sm text-(--color-navy-500)">
              Create and manage the events users can register for.
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "Create event"}
          </Button>
        </div>

        {error && (
          <div className="mt-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {showForm && (
          <CreateEventForm
            onCreated={() => {
              setShowForm(false);
              load();
            }}
            onError={setError}
          />
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-(--color-navy-500)">Loading events…</p>
          ) : events.length === 0 ? (
            <EmptyState
              title="No events yet"
              description="Create your first event so users have something to register for."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((event) => (
                <Card key={event.id} className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-(--color-navy-900)">
                        {event.title}
                      </h3>
                      <p className="mt-1 text-xs text-(--color-navy-500)">
                        {formatDate(event.date)} · Requires{" "}
                        {event.requiredAttendance} sessions
                      </p>
                    </div>
                    <Badge tone={event.isActive ? "success" : "neutral"}>
                      {event.isActive ? "Active" : "Closed"}
                    </Badge>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-(--color-navy-600) line-clamp-2">
                    {event.description}
                  </p>

                  <div className="mt-4 flex gap-4 text-xs text-(--color-navy-500)">
                    <span>{event._count?.enrollments ?? 0} registered</span>
                    <span>{event._count?.attendances ?? 0} attendance marks</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/admin/events/${event.id}`}>
                      <Button variant="primary" size="sm">
                        View roster
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(event)}
                    >
                      {event.isActive ? "Close event" : "Reopen event"}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(event)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function CreateEventForm({
  onCreated,
  onError,
}: {
  onCreated: () => void;
  onError: (msg: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [requiredAttendance, setRequiredAttendance] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    onError("");
    try {
      await api.post("/events", {
        title,
        description,
        date,
        requiredAttendance,
      });
      setTitle("");
      setDescription("");
      setDate("");
      setRequiredAttendance(5);
      onCreated();
    } catch (err) {
      onError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="mt-6 p-6">
      <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-(--color-navy-900)">
        New event
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <Input
          label="Title"
          required
          placeholder="e.g. Digital Skills Bootcamp — Cohort 4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          label="Description"
          required
          rows={3}
          placeholder="What is this event about? What should attendees expect?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Start date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            label="Required attended dates for certificate"
            type="number"
            min={1}
            required
            value={requiredAttendance}
            onChange={(e) => setRequiredAttendance(Number(e.target.value))}
          />
        </div>
        <Button type="submit" loading={submitting} className="self-start">
          Create event
        </Button>
      </form>
    </Card>
  );
}
