"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import { Card, Badge } from "@/components/ui/Card";
import api, { getErrorMessage } from "@/lib/api";
import type { Certificate } from "@/types";

export default function VerifyCertificatePage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Certificate | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setNotFound(false);
    setLoading(true);
    try {
      const { data } = await api.get(
        `/certificates/verify/${encodeURIComponent(code.trim())}`
      );
      if (data.valid) {
        setResult(data.certificate);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      setNotFound(true);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-(--color-cream) px-6 py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <Logo className="h-10" />
          </Link>
        </div>

        <div className="rounded-2xl border border-(--color-navy-100) bg-white p-8 shadow-[0_8px_30px_rgba(35,42,61,0.06)]">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
            Verify a certificate
          </h1>
          <p className="mt-1 text-sm text-(--color-navy-500)">
            Enter the certificate code shown on a DreamMore certificate
            (e.g. DM-2026-7F3K9Q) to confirm it&apos;s genuine.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <Input
              label="Certificate code"
              placeholder="DM-2026-7F3K9Q"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button type="submit" size="lg" loading={loading}>
              Verify
            </Button>
          </form>
        </div>

        {notFound && (
          <div className="mt-6">
            <Alert tone="danger">
              {error || "No certificate found with that code. Double-check and try again."}
            </Alert>
          </div>
        )}

        {result && (
          <Card className="mt-6 p-6">
            <div className="flex items-center justify-between">
              <Badge tone="success">Valid certificate</Badge>
              <span className="font-mono text-xs text-(--color-navy-500)">
                {result.certificateCode}
              </span>
            </div>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-(--color-navy-900)">
              {result.user?.name}
            </h2>
            <p className="text-sm text-(--color-navy-500)">{result.user?.job}</p>
            <p className="mt-4 text-sm leading-relaxed text-(--color-navy-700)">
              Completed <span className="font-semibold">{result.attendedCount}</span>{" "}
              attended sessions of{" "}
              <span className="font-semibold">{result.event?.title}</span>
            </p>
            <p className="mt-2 text-xs text-(--color-navy-500)">
              Issued{" "}
              {new Date(result.issuedAt).toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
