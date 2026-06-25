import { ReactNode } from "react";

interface AlertProps {
  tone?: "danger" | "success" | "info";
  children: ReactNode;
}

const tones = {
  danger: "bg-(--color-danger-bg) text-(--color-danger) border-(--color-danger)/20",
  success: "bg-(--color-success-bg) text-(--color-success) border-(--color-success)/20",
  info: "bg-(--color-amber-50) text-(--color-amber-600) border-(--color-amber-500)/20",
};

export default function Alert({ tone = "info", children }: AlertProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
