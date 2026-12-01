"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

// Same input look as the existing auth form
const baseInput =
  "w-full rounded-xl border bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:bg-white focus:outline-none focus:ring-2";

function inputClass(error?: string, className?: string) {
  return cn(baseInput, error ? "border-destructive focus:ring-destructive/20" : "border-neutral-200 focus:ring-primary/20", className);
}

type FieldProps = {
  label?: string;
  name: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
};

export function Field({ label, name, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-neutral-800">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="flex items-start gap-1 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 size-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

type Common = { label?: string; error?: string; hint?: string; wrapperClassName?: string; name: string };

export function Input({ label, error, hint, wrapperClassName, className, name, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} name={name} error={error} hint={hint} className={wrapperClassName}>
      <input id={name} name={name} aria-invalid={!!error} className={inputClass(error, className)} {...rest} />
    </Field>
  );
}

export function Textarea({ label, error, hint, wrapperClassName, className, name, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} name={name} error={error} hint={hint} className={wrapperClassName}>
      <textarea id={name} name={name} rows={4} aria-invalid={!!error} className={inputClass(error, cn("resize-y", className))} {...rest} />
    </Field>
  );
}

type Option = { value: string; label: string };

export function Select({
  label,
  error,
  hint,
  wrapperClassName,
  className,
  name,
  options,
  placeholder,
  ...rest
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: Option[]; placeholder?: string }) {
  return (
    <Field label={label} name={name} error={error} hint={hint} className={wrapperClassName}>
      <select id={name} name={name} aria-invalid={!!error} className={inputClass(error, className)} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-2 text-sm text-neutral-700", className)}>
      <input type="checkbox" className="size-4 rounded accent-primary" {...rest} />
      {label}
    </label>
  );
}
