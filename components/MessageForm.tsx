"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { contact } from "@/data/contact";
import { cn } from "@/lib/cn";
import {
  EMPTY_CONTACT,
  LIMITS,
  normalizeContact,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactInput,
} from "@/lib/contactValidation";

type Status = "idle" | "submitting" | "success" | "error";

const REQUEST_TIMEOUT_MS = 15_000;
const FIELD_ORDER: ContactField[] = ["name", "email", "company", "message"];

const FIELDS: Record<
  ContactField,
  { label: string; required: boolean; autoComplete?: string; placeholder: string; type?: string }
> = {
  name: { label: "NAME", required: true, autoComplete: "name", placeholder: "Your name" },
  email: { label: "EMAIL", required: true, autoComplete: "email", placeholder: "you@example.com", type: "email" },
  company: { label: "COMPANY", required: false, autoComplete: "organization", placeholder: "Optional" },
  message: { label: "MESSAGE", required: true, placeholder: "What would you like to talk about?" },
};

const INPUT =
  "w-full bg-transparent font-mono text-[13.5px] leading-6 text-fg caret-accent outline-none! placeholder:text-dim/70";

/** Functional contact form: validates locally, then POSTs to /api/contact (which emails the owner). */
export function MessageForm() {
  const [values, setValues] = useState<ContactInput>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const openedAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const inputs = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const change = (field: ContactField, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting") return;

    const cleaned = normalizeContact(values);
    const found = validateContact(cleaned);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      inputs.current[FIELD_ORDER.find((f) => found[f]) ?? "name"]?.focus();
      return;
    }

    setStatus("submitting");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cleaned,
          website: trap.current?.value ?? "",
          elapsedMs: Date.now() - openedAt.current,
        }),
        signal: controller.signal,
      });
      if (response.ok) {
        setValues(EMPTY_CONTACT);
        setErrors({});
        openedAt.current = Date.now();
        setStatus("success");
        return;
      }
      const body = (await response.json().catch(() => null)) as { errors?: ContactErrors } | null;
      if (response.status === 400 && body?.errors) {
        setErrors(body.errors);
        setStatus("idle");
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const submitting = status === "submitting";

  return (
    <form onSubmit={submit} noValidate aria-busy={submitting}>
      {/* Cells overlap the wrapper's right/bottom edge by 1px so shared borders stay single lines. */}
      <div className="overflow-hidden border-b border-line">
        <div className="-mb-px -mr-px grid md:grid-cols-3">
          {FIELD_ORDER.map((field) => {
            const meta = FIELDS[field];
            const error = errors[field];
            const id = `message-${field}`;
            const isMessage = field === "message";
            const common = {
              id,
              name: field,
              value: values[field],
              maxLength: LIMITS[field],
              disabled: submitting,
              placeholder: meta.placeholder,
              autoComplete: meta.autoComplete,
              "aria-required": meta.required,
              "aria-invalid": error ? true : undefined,
              "aria-describedby": error ? `${id}-error` : undefined,
              className: cn(INPUT, "disabled:opacity-60"),
            };
            const tag = error ?? (isMessage ? `${values.message.length} / ${LIMITS.message}` : meta.required ? "REQUIRED" : "OPTIONAL");
            return (
              <div
                key={field}
                onClick={() => inputs.current[field]?.focus()}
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
                    {...common}
                    ref={(el) => {
                      inputs.current.message = el;
                    }}
                    rows={4}
                    onChange={(e) => change(field, e.target.value)}
                    className={cn(common.className, "min-h-[6rem] resize-none")}
                  />
                ) : (
                  <input
                    {...common}
                    ref={(el) => {
                      inputs.current[field] = el;
                    }}
                    type={meta.type ?? "text"}
                    onChange={(e) => change(field, e.target.value)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Honeypot: invisible to people, tempting to bots. Must stay empty. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto size-px overflow-hidden">
        <label>
          Website
          <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
        <div role="status" aria-live="polite" className="min-h-10 min-w-0 flex-1">
          {status === "success" && (
            <p className="border-l-2 border-accent bg-accent/[0.06] px-3 py-2 font-mono text-[12px] leading-relaxed text-soft">
              <strong className="font-semibold tracking-[0.12em] text-accent">MESSAGE SENT</strong>
              <br />
              Thanks — your message has been delivered.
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
              {submitting ? (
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
