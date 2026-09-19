/**
 * Contact-form validation. Imported by BOTH the browser form and the API route, so the two can
 * never drift apart. The server always re-runs it: client-side checks are only for UX.
 */

export const LIMITS = { name: 100, email: 254, company: 150, message: 3000 } as const;

export type ContactField = keyof typeof LIMITS;
export type ContactInput = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const EMPTY_CONTACT: ContactInput = { name: "", email: "", company: "", message: "" };

/**
 * True if the text has a control character (code < 32 or DEL). With `allowWhitespace`, tab, LF and
 * CR are permitted (used for the multi-line message). Checked by code point, not by regex.
 */
function hasControlChars(text: string, allowWhitespace = false) {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 127 || (code < 32 && !(allowWhitespace && (code === 9 || code === 10 || code === 13)))) {
      return true;
    }
  }
  return false;
}

/** Deliberately simple: one address, no whitespace, no list/quote/angle-bracket characters. */
const EMAIL = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

/** Coerce unknown input to trimmed strings (non-strings become ""). */
export function normalizeContact(raw: unknown): ContactInput {
  const source = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const text = (key: ContactField) => {
    const value = source[key];
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    name: text("name"),
    email: text("email"),
    company: text("company"),
    message: text("message").replace(/\r\n?/g, "\n"),
  };
}

/** Returns an error code per invalid field; an empty object means valid. */
export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};

  if (!input.name) errors.name = "REQUIRED";
  else if (input.name.length > LIMITS.name) errors.name = "TOO LONG";
  else if (hasControlChars(input.name)) errors.name = "INVALID";

  if (!input.email) errors.email = "REQUIRED";
  else if (input.email.length > LIMITS.email) errors.email = "TOO LONG";
  else if (!EMAIL.test(input.email)) errors.email = "INVALID EMAIL";

  if (input.company.length > LIMITS.company) errors.company = "TOO LONG";
  else if (hasControlChars(input.company)) errors.company = "INVALID";

  if (!input.message) errors.message = "REQUIRED";
  else if (input.message.length > LIMITS.message) errors.message = "TOO LONG";
  else if (hasControlChars(input.message, true)) errors.message = "INVALID";

  return errors;
}
