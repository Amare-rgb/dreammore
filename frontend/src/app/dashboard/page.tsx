/* eslint-disable react-hooks/set-state-in-effect -- standard fetch-on-mount pattern, no data-fetching library in scope */
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import { Card, Badge, EmptyState } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Event, Enrollment, Comment } from "@/types";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/certificates", label: "My certificates" },
];

function formatDate(iso: string) {
  if (!iso) return "Date TBD";
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function UserDashboard() {
  const { user, loading: authLoading } = useRequireAuth("USER");
  const [events, setEvents] = useState<Event[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<Enrollment[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadData = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [eventsRes, mineRes, commentsRes] = await Promise.all([
        api.get("/events"),
        api.get("/events/mine"),
        api.get("/comments"),
      ]);
      setEvents(eventsRes.data.events || []);
      setMyEnrollments(mineRes.data.enrollments || mineRes.data.events || []);
      setComments(commentsRes.data.comments || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  async function handleEnroll(eventId: string) {
    setEnrollingId(eventId);
    setError("");
    try {
      await api.post(`/events/${eventId}/enroll`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEnrollingId(null);
    }
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setSubmittingComment(true);
    setError("");
    try {
      await api.post("/comments", { content: newComment.trim() });
      setNewComment("");
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmittingComment(false);
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
        </div>
      </div>
    );
  }

  // ✅ Use event.id from the event object
  const enrolledEventIds = new Set(
    (myEnrollments || []).map((e) => e.event?.id).filter(Boolean)
  );
  const activeEvents = (events || []).filter((e) => e.isActive);
  const today = new Date().toDateString();

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Welcome Section */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--color-navy-900)' }}>
              Welcome back, {user.name?.split(" ")[0] || "User"}! 
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-500)' }}>
              {today} • {(myEnrollments || []).length} active events
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {/* My active enrollments */}
        {(myEnrollments || []).length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 font-display text-lg font-semibold" style={{ color: 'var(--color-navy-900)' }}>
              My Events
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {(myEnrollments || []).map((enrollment) => (
                <MyEventCard 
                  key={enrollment.enrollmentId} 
                  enrollment={enrollment} 
                />
              ))}
            </div>
          </section>
        )}

        {/* All available events */}
        <section className="mb-10">
          <h2 className="mb-4 font-display text-lg font-semibold" style={{ color: 'var(--color-navy-900)' }}>
            Available Events
          </h2>

          {loading ? (
            <p className="text-sm" style={{ color: 'var(--color-navy-500)' }}>Loading events…</p>
          ) : (activeEvents || []).length === 0 ? (
            <EmptyState
              title="No events open right now"
              description="DreamMore hasn't published any open events yet. Check back soon."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(activeEvents || []).map((event) => {
                const isEnrolled = enrolledEventIds.has(event.id);
                return (
                  <Card key={event.id} className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-semibold" style={{ color: 'var(--color-navy-900)' }}>
                          {event.title}
                        </h3>
                        <p className="mt-1 text-xs" style={{ color: 'var(--color-navy-500)' }}>
                          {formatDate(event.date)}
                        </p>
                      </div>
                      {isEnrolled && <Badge tone="success">Registered</Badge>}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--color-navy-600)' }}>
                      {event.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--color-navy-500)' }}>
                        Requires {event.requiredAttendance} attended dates for a certificate
                      </span>
                    </div>
                    <div className="mt-4">
                      {isEnrolled ? (
                        <Link href={`/dashboard/events/${event.id}`}>
                          <Button variant="primary" size="sm" className="w-full">
                            Go to event
                          </Button>
                        </Link>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full"
                          loading={enrollingId === event.id}
                          onClick={() => handleEnroll(event.id)}
                        >
                          Apply
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Comments Section */}
        <section>
          <h2 className="mb-4 font-display text-lg font-semibold" style={{ color: 'var(--color-navy-900)' }}>
            Community Feedback
          </h2>
          
          {/* Comment Form */}
          <Card className="mb-4 p-4">
            <form onSubmit={handleSubmitComment} className="flex gap-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts or feedback..."
                className="flex-1 rounded-lg border border-navy-100 px-4 py-2 text-sm focus:border-orange-500 focus:outline-none"
                disabled={submittingComment}
              />
              <Button
                type="submit"
                size="sm"
                loading={submittingComment}
                disabled={!newComment.trim()}
              >
                Post
              </Button>
            </form>
          </Card>

          {/* Comments List */}
          <div className="space-y-3">
            {(comments || []).length === 0 ? (
              <p className="text-sm text-navy-500">No comments yet. Be the first to share your thoughts!</p>
            ) : (
              (comments || []).map((comment) => (
                <CommentCard key={comment.id} comment={comment} />
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function MyEventCard({ enrollment }: { enrollment: Enrollment }) {
  const { event, attendanceCount, certificate, alreadyMarkedToday } = enrollment;
  
  // Handle undefined values
  const eventTitle = event?.title || "Untitled Event";
  const requiredAttendance = event?.requiredAttendance || 5;
  const attendanceCountValue = attendanceCount || 0;
  const eventId = event?.id;
  const pct = Math.min(100, (attendanceCountValue / requiredAttendance) * 100);

  // If no event ID, don't render the card
  if (!eventId) {
    return null;
  }

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold" style={{ color: 'var(--color-navy-900)' }}>
          {eventTitle}
        </h3>
        {certificate ? (
          <Badge tone="success">Certified</Badge>
        ) : alreadyMarkedToday ? (
          <Badge tone="neutral">Marked today</Badge>
        ) : (
          <Badge tone="warning">Action needed</Badge>
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--color-navy-500)' }}>
          <span>
            {attendanceCountValue} of {requiredAttendance} sessions
          </span>
          <span>{Math.round(pct)}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-navy-50)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${pct}%`,
              backgroundColor: pct >= 100 ? '#059669' : 'var(--color-amber-500)'
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Link href={`/dashboard/events/${eventId}`} className="flex-1">
          <Button variant="primary" size="sm" className="w-full">
            {certificate ? "View details" : "Mark attendance"}
          </Button>
        </Link>
        {certificate && (
          <Link href={`/dashboard/certificates/${certificate.id}`}>
            <Button variant="ghost" size="sm">
              View Cert
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function CommentCard({ comment }: { comment: Comment }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-semibold">
          {comment.user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-navy-900">{comment.user?.name || "Anonymous"}</p>
            <span className="text-xs text-navy-400">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
            {comment.status === "PENDING" && (
              <Badge tone="neutral">Pending</Badge>
            )}
            {comment.status === "APPROVED" && (
              <Badge tone="success">Approved</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-navy-600">{comment.content}</p>
        </div>
      </div>
    </Card>
  );
}