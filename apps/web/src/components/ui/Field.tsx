import { useState } from "react";
import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  revealable?: boolean;
}

const controlClass =
  "peer w-full rounded-xl border bg-white text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-transparent focus:ring-4 dark:bg-slate-950 dark:text-slate-100";

const textareaClass =
  "w-full rounded-xl border bg-white text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500";

export const selectClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-brand-950";

function controlTone(error?: string) {
  return error
    ? "border-red-500 focus:border-red-500 focus:ring-red-100 dark:border-red-400 dark:focus:ring-red-950"
    : "border-slate-300 focus:border-brand-500 focus:ring-brand-100 dark:border-slate-700 dark:focus:ring-brand-950";
}

export function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
  error,
  required = false,
  revealable = false,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const floating = !placeholder;
  const floated = floating && (focused || value.length > 0);
  const resolvedType = revealable && revealed ? "text" : type;

  const input = (
    <input
      id={id}
      name={id}
      type={resolvedType}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      autoComplete={autoComplete}
      placeholder={floating ? " " : placeholder}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`${controlClass} ${controlTone(error)} ${floating ? "px-3 pb-2 pt-6" : "px-3 py-2.5"} ${revealable ? "pr-20" : ""}`}
    />
  );

  const revealButton = revealable ? (
    <button
      type="button"
      aria-label={revealed ? "Hide password" : "Show password"}
      onClick={() => setRevealed((current) => !current)}
      className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-brand-300"
    >
      {revealed ? "Hide" : "Show"}
    </button>
  ) : null;

  const message = error ? (
    <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
      {error}
    </p>
  ) : null;

  if (!floating) {
    return (
      <div className="space-y-1">
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          {label}
        </label>
        <div className="relative">
          {input}
          {revealButton}
        </div>
        {message}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="relative">
        {input}
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3 z-10 transition-all duration-200 ${
            floated
              ? "top-2 text-xs font-semibold"
              : "top-1/2 -translate-y-1/2 text-base font-normal"
          } ${
            error
              ? "text-red-600 dark:text-red-400"
              : floated
                ? "text-brand-600 dark:text-brand-300"
                : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {label}
        </label>
        {revealButton}
      </div>
      {message}
    </div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  error?: string;
}

export function SelectField({ id, label, value, onChange, children, error }: SelectFieldProps) {
  return (
    <div className="space-y-1">
      <div className="relative">
        <select
          id={id}
          name={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${controlClass} ${controlTone(error)} appearance-none px-3 pb-2 pt-6`}
        >
          {children}
        </select>
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3 top-2 text-xs font-semibold ${
            error ? "text-red-600 dark:text-red-400" : "text-brand-600 dark:text-brand-300"
          }`}
        >
          {label}
        </label>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface TextareaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  error?: string;
  className?: string;
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
  rows,
  placeholder,
  required = false,
  maxLength,
  error,
  className = "",
}: TextareaFieldProps) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
      >
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${textareaClass} ${controlTone(error)} resize-y px-3 py-2.5 ${className}`}
      />
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
