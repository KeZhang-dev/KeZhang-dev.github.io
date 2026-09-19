export interface NavItem {
  /** Three-digit section number shown in the nav. */
  index: string;
  label: string;
  /** Element id to scroll to. Items without a target are reserved / not built yet. */
  target?: string;
}

/**
 * Top navigation. 001–005 and 007 are live; 006, 008 and 009 are reserved slots for future sections
 * (rendered dimmed and non-interactive). Give one a `target` to enable it.
 */
export const navItems: readonly NavItem[] = [
  { index: "001", label: "DEVELOPER_PROFILE", target: "sec-001" },
  { index: "002", label: "BIOGRAPHY", target: "sec-002" },
  { index: "003", label: "PRINCIPLES", target: "sec-003" },
  { index: "004", label: "PERFORMANCE_DATA", target: "sec-004" },
  { index: "005", label: "TECH_STACK", target: "sec-005" },
  { index: "006", label: "RESERVED" },
  { index: "007", label: "PROJECT_ARCHIVE", target: "sec-007" },
  { index: "008", label: "RESERVED" },
  { index: "009", label: "RESERVED" },
];

export const location = {
  label: "NEW ZEALAND",
  timeZone: "Pacific/Auckland",
} as const;
