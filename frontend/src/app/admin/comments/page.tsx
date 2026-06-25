"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Comment } from "@/types";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/comments", label: "Comments" },
];

export default function AdminCommentsPage() {
  const { user, loading: authLoading } = useRequireAuth("ADMIN");
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Wrap loadComments in useCallback to prevent unnecessary re-renders
  const loadComments = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const response = await api.get("/admin/comments");
      setComments(response.data.comments);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Use useEffect with a flag to track if data has been loaded
  useEffect(() => {
    let isMounted = true;

    async function fetchComments() {
      if (!user) return;
      
      setError("");
      setLoading(true);
      try {
        const response = await api.get("/admin/comments");
        if (isMounted) {
          setComments(response.data.comments);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchComments();

    return () => {
      isMounted = false;
    };
  }, [user]); // Only re-run when user changes

  const handleApprove = async (commentId: string) => {
    setProcessingId(commentId);
    setError("");
    try {
      await api.put(`/admin/comments/${commentId}/approve`);
      await loadComments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (commentId: string) => {
    setProcessingId(commentId);
    setError("");
    try {
      await api.put(`/admin/comments/${commentId}/reject`);
      await loadComments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }} />;
  }

  const pendingComments = comments.filter(c => c.status === "PENDING");
  const approvedComments = comments.filter(c => c.status === "APPROVED");
  const rejectedComments = comments.filter(c => c.status === "REJECTED");

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--color-navy-900)' }}>
              Comments Management
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-navy-500)' }}>
              Moderate user comments and feedback
            </p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-600">
              Pending: {pendingComments.length}
            </span>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-600">
              Approved: {approvedComments.length}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-navy-500">Loading comments…</p>
        ) : comments.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-navy-500">No comments yet</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Pending Comments */}
            {pendingComments.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-lg font-semibold text-orange-600">Pending Approval</h2>
                {pendingComments.map((comment) => (
                  <CommentManagementCard
                    key={comment.id}
                    comment={comment}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    processing={processingId === comment.id}
                  />
                ))}
              </div>
            )}

            {/* Approved Comments */}
            {approvedComments.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 font-display text-lg font-semibold text-green-600">Approved</h2>
                {approvedComments.map((comment) => (
                  <CommentManagementCard
                    key={comment.id}
                    comment={comment}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    processing={processingId === comment.id}
                  />
                ))}
              </div>
            )}

            {/* Rejected Comments */}
            {rejectedComments.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 font-display text-lg font-semibold text-red-600">Rejected</h2>
                {rejectedComments.map((comment) => (
                  <CommentManagementCard
                    key={comment.id}
                    comment={comment}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    processing={processingId === comment.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function CommentManagementCard({ 
  comment, 
  onApprove, 
  onReject,
  processing 
}: { 
  comment: Comment;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  processing: boolean;
}) {
  const statusColors = {
    PENDING: "bg-orange-100 text-orange-600",
    APPROVED: "bg-green-100 text-green-600",
    REJECTED: "bg-red-100 text-red-600",
  };

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-600 text-sm font-semibold">
              {comment.user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="text-sm font-medium text-navy-900">
                {comment.user?.name || "Anonymous"}
              </p>
              <p className="text-xs text-navy-500">
                {new Date(comment.createdAt).toLocaleString()}
              </p>
            </div>
            <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[comment.status]}`}>
              {comment.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-navy-600">{comment.content}</p>
        </div>
      </div>
      
      {comment.status === "PENDING" && (
        <div className="mt-3 flex gap-2 border-t border-navy-100 pt-3">
          <Button
            size="sm"
            variant="primary"
            loading={processing}
            onClick={() => onApprove(comment.id)}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="danger"
            loading={processing}
            onClick={() => onReject(comment.id)}
          >
            Reject
          </Button>
        </div>
      )}
    </Card>
  );
}