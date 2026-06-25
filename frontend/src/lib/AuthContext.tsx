/* eslint-disable react-hooks/set-state-in-effect -- standard session-check-on-mount pattern */
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import api, { getErrorMessage } from "@/lib/api";
import type { User } from "@/types";

interface RegisterPayload {
  name: string;
  job: string;
  phone: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadFromStorage = useCallback(async () => {
    const token = localStorage.getItem("dreammore_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      localStorage.setItem("dreammore_user", JSON.stringify(data.user));
    } catch {
      localStorage.removeItem("dreammore_token");
      localStorage.removeItem("dreammore_user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  async function login(email: string, password: string) {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("dreammore_token", data.token);
      localStorage.setItem("dreammore_user", JSON.stringify(data.user));
      setUser(data.user);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  }

  async function register(payload: RegisterPayload) {
    try {
      const { data } = await api.post("/auth/register", payload);
      localStorage.setItem("dreammore_token", data.token);
      localStorage.setItem("dreammore_user", JSON.stringify(data.user));
      setUser(data.user);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  }

  function logout() {
    localStorage.removeItem("dreammore_token");
    localStorage.removeItem("dreammore_user");
    setUser(null);
    router.push("/login");
  }

  async function refreshUser() {
    await loadFromStorage();
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
