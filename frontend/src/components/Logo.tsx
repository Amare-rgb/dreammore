interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  monochrome?: boolean;
}

/**
 * Recreated DreamMore mark: a "D" formed by an orange ring and a navy
 * checkmark/M-stroke, with a navy growth arrow breaking out the top right —
 * echoing the brand's "right work at right time" momentum.
 */
export default function Logo({
  className = "",
  showWordmark = true,
  monochrome = false,
}: LogoProps) {
  const navy = monochrome ? "currentColor" : "#39425A";
  const orange = monochrome ? "currentColor" : "#E2722A";

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 100 100" className="h-full w-auto" aria-hidden="true">
        <path
          d="M 50 12 A 38 38 0 1 1 49.9 12"
          fill="none"
          stroke={orange}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 24 26 L 24 74 L 50 50 L 76 32"
          fill="none"
          stroke={navy}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 68 18 L 86 18 L 86 36"
          fill="none"
          stroke={navy}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 50 50 L 85 19"
          fill="none"
          stroke={navy}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className="font-[family-name:var(--font-display)] font-bold tracking-tight text-[--color-navy-700] dark:text-white"
            style={{ fontSize: "1.4em" }}
          >
            DreamMore
          </span>
        </span>
      )}
    </div>
  );
}