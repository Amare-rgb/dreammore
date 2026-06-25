import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = "", ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-(--color-navy-700)"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={`rounded-xl border px-4 py-2.5 text-sm text-(--color-navy-900) placeholder:text-(--color-navy-500)/60 transition-colors focus:border-(--color-amber-500) focus:outline-none ${
            error
              ? "border-(--color-danger) bg-(--color-danger-bg)"
              : "border-(--color-navy-100) bg-white"
          } ${className}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {hint && !error && (
          <span className="text-xs text-(--color-navy-500)">{hint}</span>
        )}
        {error && (
          <span id={`${inputId}-error`} className="text-xs text-(--color-danger)">
            {error}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export default Input;
