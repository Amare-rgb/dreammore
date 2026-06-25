"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGoogleLogin, TokenResponse, CodeResponse } from '@react-oauth/google';
import Logo from "@/components/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/lib/AuthContext";
import api, { getErrorMessage } from "@/lib/api";

// Define types for API responses
interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  job: string;
  phone: string;
  picture?: string | null;
}

interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      const stored = localStorage.getItem("dreammore_user");
      const role = stored ? JSON.parse(stored).role : "USER";
      router.push(role === "ADMIN" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  // Google Login Handler - FIXED: Use id_token instead of access_token
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        // Send the credential to your backend
        const response = await api.post<LoginResponse>('/auth/google-login', {
          credential: tokenResponse.access_token
        });

        if (response.data.success) {
          // Save user data and token
          localStorage.setItem("dreammore_user", JSON.stringify(response.data.user));
          localStorage.setItem("dreammore_token", response.data.token);
          
          // Redirect based on role
          router.push(response.data.user.role === "ADMIN" ? "/admin" : "/dashboard");
        }
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage || "Google login failed. Please try again.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: (errorResponse: Pick<CodeResponse, 'error' | 'error_description' | 'error_uri'>) => {
      console.error('Google login error:', errorResponse);
      
      const errorMessage = errorResponse?.error || '';
      
      if (errorMessage.includes('invalid_client')) {
        setError("Google OAuth client not configured. Please contact support.");
      } else if (errorMessage.includes('access_denied')) {
        setError("Access denied. Please grant permissions to continue.");
      } else if (errorMessage.includes('popup_closed_by_user')) {
        setError("Login cancelled. Please try again.");
      } else {
        setError("Google login failed. Please try again.");
      }
      
      setGoogleLoading(false);
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <Logo className="h-10" />
          </Link>
        </div>

        <div className="rounded-2xl border border-navy-100 bg-white p-8 shadow-lg">
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            Log in to mark today&apos;s attendance or check your certificates.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && <Alert tone="danger">{error}</Alert>}

            <Input
              label="Email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" size="lg" loading={loading} className="mt-2">
              Log in
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-navy-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-4 text-navy-500">Or continue with</span>
            </div>
          </div>

          {/* Google Sign-In Button */}
          <button
            onClick={() => googleLogin()}
            disabled={googleLoading}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-navy-100 bg-white px-4 py-2.5 text-sm font-medium text-navy-700 transition-colors hover:bg-gray-50 hover:border-navy-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-navy-300 border-t-orange-500"></div>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            {googleLoading ? "Signing in..." : "Sign in with Google"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-navy-500">
          New to DreamMore?{" "}
          <Link href="/register" className="font-medium text-orange-500 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}