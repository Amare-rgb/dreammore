"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import type { Role } from "@/types";

/**
 * Redirects to /login if not authenticated, or to a safe fallback if the
 * user's role doesn't match `requiredRole`. Returns the loading state so
 * pages can render a placeholder until the check resolves.
 */
export function useRequireAuth(requiredRole?: Role) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      router.replace(user.role === "ADMIN" ? "/admin" : "/dashboard");
    }
  }, [user, loading, requiredRole, router]);

  return { user, loading };
}
