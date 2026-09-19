import { useCallback, useEffect, useRef, useState } from "react";

const CONFIRMATION_MS = 1600;

/** Copy text using a temporary off-screen textarea, for browsers/contexts without the Clipboard API. */
function legacyCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    // Some browsers throw instead of returning false; either way the copy failed.
  }
  area.remove();
  return ok;
}

/**
 * Clipboard helper with a short-lived `copied` flag for confirmation UI.
 * The async Clipboard API needs a secure context (HTTPS or localhost), hence the fallback.
 */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), CONFIRMATION_MS);
  }, []);

  return { copied, copy };
}
