import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  EMPTY_CONTACT,
  normalizeContact,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactInput,
} from "@/lib/contactValidation";
import { sendContactMessage } from "@/services/contactService";

export type FormStatus = "idle" | "submitting" | "success" | "error";

/** Visual/tab order of the fields; also decides which invalid field receives focus first. */
export const FIELD_ORDER: readonly ContactField[] = ["name", "email", "company", "message"];

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * State machine for the MESSAGE form: field values, per-field errors and the
 * idle -> submitting -> success | error lifecycle. All network work lives in
 * services/contactService.ts and all rules in lib/contactValidation.ts, so this hook only
 * coordinates them.
 */
export function useContactForm() {
  const [values, setValues] = useState<ContactInput>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");

  const fieldRefs = useRef<Partial<Record<ContactField, FieldElement | null>>>({});
  /** Hidden anti-spam input. It is uncontrolled: the browser (or a bot) fills it, React never does. */
  const honeypotRef = useRef<HTMLInputElement>(null);
  /** When the form became usable; the server rejects submissions that arrive impossibly fast. */
  const openedAt = useRef(0);

  // Set in an effect (not during render) so the timestamp is a client-only value.
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const change = (field: ContactField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    // Editing clears that field's error and dismisses a stale success/failure banner.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "submitting") return;

    // Trim first, then validate the trimmed values: "   " must count as empty.
    const cleaned = normalizeContact(values);
    const found = validateContact(cleaned);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      fieldRefs.current[FIELD_ORDER.find((field) => found[field]) ?? "name"]?.focus();
      return;
    }

    setStatus("submitting");
    const result = await sendContactMessage(cleaned, {
      honeypot: honeypotRef.current?.value ?? "",
      elapsedMs: Date.now() - openedAt.current,
    });

    if (result.outcome === "sent") {
      setValues(EMPTY_CONTACT);
      setErrors({});
      openedAt.current = Date.now(); // a second message needs its own "human speed" window
      setStatus("success");
    } else if (result.outcome === "invalid") {
      setErrors(result.errors);
      setStatus("idle");
    } else {
      // Keep what the visitor typed so they can retry without retyping.
      setStatus("error");
    }
  };

  return {
    values,
    errors,
    status,
    change,
    submit,
    honeypotRef,
    /** Ref callback factory: `ref={registerField("name")}`. */
    registerField: (field: ContactField) => (element: FieldElement | null) => {
      fieldRefs.current[field] = element;
    },
    focusField: (field: ContactField) => fieldRefs.current[field]?.focus(),
  };
}
