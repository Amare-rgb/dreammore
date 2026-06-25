"use client";

import { useEffect, useState } from "react";
import DashboardNav from "@/components/DashboardNav";
import { Card, Badge, EmptyState } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { API_BASE_URL, getErrorMessage } from "@/lib/api";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/leave", label: "Leave Requests" },
  { href: "/dashboard/certificates", label: "My certificates" },
];

type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

interface LeaveRequest {
  id: string;
  dateFrom: string;
  dateTo: string;
  reason: string;
  status: LeaveStatus;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
  createdAt: string;
}

function tone(status: LeaveStatus) {
  if (status === "APPROVED") return "success";
  if (status === "REJECTED") return "danger";
  return "neutral";
}

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function LeavePage() {
  const { user, loading: authLoading } = useRequireAuth("USER");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function load() {
    setError("");
    setLoading(true);
    try {
      const res = await api.get<{ leaves: LeaveRequest[] }>("/leave/mine");
      setLeaves(res.data.leaves);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function submit() {
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const form = new FormData();
      form.append("dateFrom", dateFrom);
      form.append("dateTo", dateTo);
      form.append("reason", reason);
      if (file) form.append("attachment", file);

      const token = typeof window !== "undefined" ? localStorage.getItem("dreammore_token") : null;
      const res = await fetch(`${API_BASE_URL}/api/leave`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: form,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to submit leave request.");
      }

      setMessage("Leave request submitted.");
      setDateFrom("");
      setDateTo("");
      setReason("");
      setFile(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user) {
    return <div className="min-h-screen" style={{ backgroundColor: "var(--color-cream)" }} />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-cream)" }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-navy-900">Leave Requests</h1>
          <p className="mt-1 text-sm text-navy-500">Submit an absence request with an optional image/PDF proof.</p>
        </div>

        {error && (
          <div className="mb-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}
        {message && (
          <div className="mb-6">
            <Alert tone="success">{message}</Alert>
          </div>
        )}

        <section className="mb-8 grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">New request</h2>
            <div className="mt-4 grid gap-3">
              <Input label="From (date)" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              <Input label="To (date)" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              <Textarea label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain the reason for your absence…" />
              <div>
                <label className="mb-1 block text-sm font-medium text-navy-700">Attachment (optional)</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm"
                />
                <p className="mt-1 text-xs text-navy-500">Max 5MB. JPG/PNG/WEBP/PDF.</p>
              </div>

              <Button loading={submitting} onClick={submit} disabled={!dateFrom || !dateTo || reason.trim().length < 5}>
                Submit request
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">My requests</h2>
            {loading ? (
              <p className="mt-4 text-sm text-navy-500">Loading…</p>
            ) : leaves.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="No leave requests" description="When you submit a request, it will show up here." />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {leaves.map((l) => (
                  <Card key={l.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {formatDay(l.dateFrom)} → {formatDay(l.dateTo)}
                        </p>
                        <p className="mt-1 text-sm text-navy-600 line-clamp-2">{l.reason}</p>
                        {l.attachmentUrl && (
                          <p className="mt-2 text-xs text-navy-500">
                            Proof:{" "}
                            <a
                              className="text-orange-600 hover:underline"
                              href={`${API_BASE_URL}${l.attachmentUrl}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {l.attachmentName || "Attachment"}
                            </a>
                          </p>
                        )}
                      </div>
                      <Badge tone={tone(l.status) as any}>{l.status}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-navy-400">
                      Submitted {new Date(l.createdAt).toLocaleString()}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </section>
      </main>
    </div>
  );
}

