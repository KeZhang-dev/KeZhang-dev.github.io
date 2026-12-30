"use client";

import { Send } from "lucide-react";
import { contact } from "@/data/contact";
import { FIELD_ORDER, useContactForm, type FormStatus } from "@/hooks/useContactForm";
import { cn } from "@/lib/cn";
import { LIMITS, type ContactField } from "@/lib/contactValidation";

/** Per-field presentation. Validation rules live in lib/contactValidation.ts, not here. */
const FIELD_META: Record<
  ContactField,
  { label: string; required: boolean; autoComplete?: string; placeholder: string; type?: string }
> = {
  name: { label: "NAME", required: true, autoComplete: "name", placeholder: "Your name" },
  email: { label: "EMAIL", required: true, autoComplete: "email", placeholder: "you@example.com", type: "email" },
  company: { label: "COMPANY", required: false, autoComplete: "organization", placeholder: "Optional" },
  message: { label: "MESSAGE", required: true, placeholder: "What would you like to talk about?" },
};

/**
 * `outline-none!` (important) is required: app/globals.css draws a global :focus-visible outline that
 * would otherwise beat this utility. The focus state is drawn on the surrounding cell instead.
 */
const INPUT_CLASS =
  "w-full bg-transparent font-mono text-[13.5px] leading-6 text-fg caret-accent outline-none! placeholder:text-dim/70 disabled:opacity-60";

/**
 * MESSAGE form UI. State and submission live in `useContactForm`; this component only renders.
 * Layout: NAME | EMAIL | COMPANY on one row (stacked on phones), MESSAGE full width, then a footer
 * with the status text and the submit button.
 */
export function MessageForm() {
  const { values, errors, status, change, submit, honeypotRef, registerField, focusField } =
    useContactForm();
  const submitting = status === "submitting";

  return (
    <form onSubmit={submit} noValidate aria-busy={submitting}>
      {/* Cells overlap the wrapper's right/bottom edge by 1px so shared borders stay single lines. */}
      <div className="overflow-hidden border-b border-line">
        <div className="-mb-px -mr-px grid md:grid-cols-3">
          {FIELD_ORDER.map((field) => (
            <FormField
              key={field}
              field={field}
              value={values[field]}
              error={errors[field]}
              disabled={submitting}
              register={registerField(field)}
              onChange={(value) => change(field, value)}
              onCellClick={() => focusField(field)}
            />
          ))}
        </div>
      </div>

      {/* Honeypot: invisible to people (off-screen, no tab stop), tempting to bots. Must stay empty. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto size-px overflow-hidden">
        <label>
          Website
          <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
        <StatusMessage status={status} />
        <button
          type="submit"
          disabled={submitting}
          className="t-label inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 border border-accent bg-accent/10 px-5 text-[11px] font-semibold text-accent transition-colors duration-150 hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-transparent disabled:text-muted sm:w-auto"
        >
          <Send aria-hidden="true" size={14} strokeWidth={1.75} />
          {submitting ? "SENDING" : "SEND MESSAGE"}
        </button>
      </div>
    </form>
  );
}

interface FormFieldProps {
  field: ContactField;
  value: string;
  error?: string;
  disabled: boolean;
  register: (element: HTMLInputElement | HTMLTextAreaElement | null) => void;
  onChange: (value: string) => void;
  /** Clicking anywhere in the cell (not just the input) focuses the field. */
  onCellClick: () => void;
}

/** One bordered cell: label + status tag on top, input below. */
function FormField({ field, value, error, disabled, register, onChange, onCellClick }: FormFieldProps) {
  const meta = FIELD_META[field];
  const id = `message-${field}`;
  const isMessage = field === "message";

  const controlProps = {
    id,
    name: field,
    value,
    maxLength: LIMITS[field],
    disabled,
    placeholder: meta.placeholder,
    autoComplete: meta.autoComplete,
    "aria-required": meta.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    ref: register,
  };

  // The tag slot shows the error, else a character counter (message) or REQUIRED/OPTIONAL. Fixed
  // slot, so errors appearing never shift the layout.
  const tag = error ?? (isMessage ? `${value.length} / ${LIMITS.message}` : meta.required ? "REQUIRED" : "OPTIONAL");

  return (
    <div
      onClick={onCellClick}
      className={cn(
        "group relative flex min-w-0 cursor-text flex-col gap-2.5 border-b border-r border-line px-4 py-3.5 transition-colors duration-200 focus-within:bg-accent/[0.05] focus-within:shadow-[inset_0_0_0_1px_rgb(73_177_127/0.55)] hover:bg-accent/[0.03] sm:px-5",
        isMessage && "md:col-span-3",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="t-label text-[10px] text-muted transition-colors duration-200 group-focus-within:text-accent"
        >
          {meta.label}
          {meta.required && (
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          )}
        </label>
        <span
          id={`${id}-error`}
          role={error ? "alert" : undefined}
          className={cn("t-label text-[9px]", error ? "text-warn" : "text-dim")}
        >
          {tag}
        </span>
      </div>
      {isMessage ? (
        <textarea
          {...controlProps}
          rows={4}
          onChange={(e) => onChange(e.target.value)}
          className={cn(INPUT_CLASS, "min-h-[6rem] resize-none")}
        />
      ) : (
        <input
          {...controlProps}
          type={meta.type ?? "text"}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}

/**
 * Footer status. Fixed minimum height keeps the button from jumping between states. Failure copy is
 * intentionally generic: no backend, provider or validation detail is ever shown to the visitor.
 */
function StatusMessage({ status }: { status: FormStatus }) {
  return (
    <div role="status" aria-live="polite" className="min-h-10 min-w-0 flex-1">
      {status === "success" && (
        <p className="border-l-2 border-accent bg-accent/[0.06] px-3 py-2 font-mono text-[12px] leading-relaxed text-soft">
          <strong className="font-semibold tracking-[0.12em] text-accent">MESSAGE SENT</strong>
          <br />
          Thanks — your message has been delivered.
        </p>
      )}
      {status === "handoff" && (
        <p className="border-l-2 border-accent bg-accent/[0.06] px-3 py-2 font-mono text-[12px] leading-relaxed text-soft">
          <strong className="font-semibold tracking-[0.12em] text-accent">FINISH IN YOUR EMAIL APP</strong>
          <br />
          Press send there. If nothing opened, write to{" "}
          <a href={`mailto:${contact.email}`} className="text-accent underline underline-offset-2">
            {contact.email}
          </a>
          .
        </p>
      )}
      {status === "error" && (
        <p className="border-l-2 border-warn bg-warn/[0.06] px-3 py-2 font-mono text-[12px] leading-relaxed text-soft">
          <strong className="font-semibold tracking-[0.12em] text-warn">MESSAGE FAILED</strong>
          <br />
          Something went wrong. Please try again or contact me directly by{" "}
          <a href={`mailto:${contact.email}`} className="text-accent underline underline-offset-2">
            email
          </a>
          .
        </p>
      )}
      {(status === "idle" || status === "submitting") && (
        <p className="t-label flex h-10 items-center text-[10px] text-dim">
          {status === "submitting" ? (
            <span className="text-accent">
              TRANSMITTING<span className="cursor">_</span>
            </span>
          ) : (
            <>
              <span className="mr-1 text-accent">*</span> REQUIRED FIELDS
            </>
          )}
        </p>
      )}
    </div>
  );
}
