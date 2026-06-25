"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/components/DashboardNav";
import CertificateView from "@/components/CertificateView";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import type { Certificate } from "@/types";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/certificates", label: "My certificates" },
];

export default function CertificateDetailPage() {
  const { user, loading: authLoading } = useRequireAuth("USER");
  const params = useParams();
  const certId = params.id as string;
  const captureRef = useRef<HTMLDivElement>(null);

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!user) return;
    api
      .get(`/certificates/${certId}`)
      .then((res) => setCertificate(res.data.certificate))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user, certId]);

  async function handleDownload() {
    if (!captureRef.current) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(
        `DreamMore-Certificate-${certificate?.certificateCode || "certificate"}.pdf`
      );
    } catch {
      setError("Couldn't generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  if (authLoading || !user) {
    return <div className="min-h-screen bg-(--color-cream)" />;
  }

  return (
    <div className="min-h-screen bg-(--color-cream)">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/dashboard/certificates"
          className="text-sm text-(--color-navy-500) hover:text-(--color-navy-900)"
        >
          ← Back to certificates
        </Link>

        {error && (
          <div className="mt-4">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <p className="mt-6 text-sm text-(--color-navy-500)">Loading certificate…</p>
        ) : certificate ? (
          <>
            <div className="mt-6 flex items-center justify-between">
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-(--color-navy-900)">
                Your certificate
              </h1>
              <Button onClick={handleDownload} loading={downloading} variant="secondary">
                Download PDF
              </Button>
            </div>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-(--color-navy-100) bg-(--color-navy-50) p-6">
              <div ref={captureRef} className="shadow-lg">
                <CertificateView
                  certificate={certificate}
                  recipientName={certificate.user?.name || user.name}
                  recipientJob={certificate.user?.job || user.job}
                />
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-(--color-navy-500)">
              Anyone can verify this certificate at{" "}
              <span className="font-mono">/verify</span> using the code{" "}
              <span className="font-mono font-medium">
                {certificate.certificateCode}
              </span>
              .
            </p>
          </>
        ) : (
          <p className="mt-6 text-sm text-(--color-navy-500)">Certificate not found.</p>
        )}
      </main>
    </div>
  );
}
