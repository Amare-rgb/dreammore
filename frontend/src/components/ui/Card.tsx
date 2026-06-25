import { HTMLAttributes, ReactNode } from "react";

export function Card({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-(--color-navy-100) bg-white shadow-[0_1px_2px_rgba(35,42,61,0.04)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  const tones = {
    neutral: "bg-(--color-navy-50) text-(--color-navy-700)",
    success: "bg-(--color-success-bg) text-(--color-success)",
    warning: "bg-(--color-amber-50) text-(--color-amber-600)",
    danger: "bg-(--color-danger-bg) text-(--color-danger)",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-(--color-navy-100) px-6 py-16 text-center">
      <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-(--color-navy-700)">
        {title}
      </h3>
      <p className="max-w-sm text-sm text-(--color-navy-500)">{description}</p>
      {action}
    </div>
  );
}
