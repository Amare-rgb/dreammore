import { TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = "", ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-(--color-navy-700)"
        >
          {label}
        </label>
        <textarea
          ref={ref}
          id={inputId}
          className={`rounded-xl border px-4 py-2.5 text-sm text-(--color-navy-900) placeholder:text-(--color-navy-500)/60 transition-colors focus:border-(--color-amber-500) focus:outline-none ${
            error
              ? "border-(--color-danger) bg-(--color-danger-bg)"
              : "border-(--color-navy-100) bg-white"
          } ${className}`}
          aria-invalid={!!error}
          {...props}
        />
        {error && <span className="text-xs text-(--color-danger)">{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export default Textarea;
