"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/lib/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    job: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        job: form.job,
        phone: form.phone,
        email: form.email,
        password: form.password,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-cream) px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <Logo className="h-10" />
          </Link>
        </div>

        <div className="rounded-2xl border border-(--color-navy-100) bg-white p-8 shadow-[0_8px_30px_rgba(35,42,61,0.06)]">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
            Create your account
          </h1>
          

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && <Alert tone="danger">{error}</Alert>}

            <Input
              label="Full name"
              placeholder="Abebe Kebede"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
            <Input
              label="Job title"
              placeholder="Software Developer"
              required
              value={form.job}
              onChange={(e) => update("job", e.target.value)}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Phone number"
                type="tel"
                placeholder="09xxxxxxxx"
                required
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                required
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
              />
              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat password"
                required
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" loading={loading} className="mt-2">
              Create account
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-(--color-navy-500)">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-(--color-amber-600) hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
