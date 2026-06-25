import Logo from "@/components/Logo";
import type { Certificate } from "@/types";

interface CertificateViewProps {
  certificate: Certificate;
  recipientName: string;
  recipientJob: string;
}

/**
 * The certificate artwork itself, rendered at a fixed landscape size so it
 * captures consistently to PDF/PNG. Designed around the DreamMore mark:
 * navy frame, the orange ring as a seal motif, and the arrow as a quiet
 * watermark nodding to "right work at right time."
 */
export default function CertificateView({
  certificate,
  recipientName,
  recipientJob,
}: CertificateViewProps) {
  const issuedDate = new Date(certificate.issuedAt).toLocaleDateString(
    undefined,
    { year: "numeric", month: "long", day: "numeric" }
  );

  return (
    <div
      id="certificate-capture"
      className="relative mx-auto overflow-hidden bg-white"
      style={{ width: 1000, height: 700 }}
    >
      {/* Border frame */}
      <div className="absolute inset-5 border-2 border-(--color-navy-700)" />
      <div className="absolute inset-7 border border-(--color-amber-500)" />

      {/* Watermark arrow, faint, echoing the logo */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 opacity-[0.05]"
        aria-hidden="true"
      >
        <path
          d="M 30 70 L 70 30 M 50 30 L 70 30 L 70 50"
          fill="none"
          stroke="#39425A"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative flex h-full flex-col items-center px-20 pt-14 text-center">
        <Logo className="h-12" />

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.3em] text-(--color-amber-500)">
          Certificate of Attendance
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-(--color-navy-900)">
          This certifies that
        </h1>

        <p className="mt-6 font-[family-name:var(--font-display)] text-5xl font-bold italic text-(--color-navy-800)">
          {recipientName}
        </p>
        <p className="mt-2 text-sm text-(--color-navy-500)">{recipientJob}</p>

        <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-(--color-navy-700)">
          has successfully completed{" "}
          <span className="font-semibold">{certificate.attendedCount}</span>{" "}
          attended sessions of
          <br />
          <span className="font-[family-name:var(--font-display)] text-lg font-semibold italic text-(--color-amber-600)">
            {certificate.event?.title}
          </span>
        </p>

        <div className="mt-auto mb-12 flex w-full items-end justify-between px-4">
          <div className="text-left">
            <p className="text-xs uppercase tracking-wide text-(--color-navy-500)">
              Date issued
            </p>
            <p className="mt-1 text-sm font-medium text-(--color-navy-900)">
              {issuedDate}
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-(--color-amber-500) text-(--color-amber-500)">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden="true">
                <path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-1 text-[10px] uppercase tracking-wide text-(--color-navy-500)">
              Verified
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-(--color-navy-500)">
              Certificate code
            </p>
            <p className="mt-1 font-mono text-sm font-medium text-(--color-navy-900)">
              {certificate.certificateCode}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
