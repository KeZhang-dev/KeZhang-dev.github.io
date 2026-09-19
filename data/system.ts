/**
 * System-level branding and boot sequence.
 * Change `name` here to rebrand the boot screen and the top bar.
 */
export const system = {
  name: "KZ SYSTEM",
  version: "v1.0.0",
  /** Seconds the progress bar takes to run 0 -> 100%. */
  bootDuration: 2.2,
  /** Status lines shown one after another while loading. */
  bootSteps: [
    "BOOTING SYSTEM",
    "INITIALIZING PROFILE DATA",
    "SYNCING FBI RECORDS",
    "GENERATING REPORT",
    "CONNECTING SECURITY MODULE",
  ],
} as const;
