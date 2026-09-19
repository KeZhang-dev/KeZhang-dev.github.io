export interface NavItem {
  /** Three-digit section number shown in the nav. */
  index: string;
  label: string;
  /** Element id to scroll to. Items without a target are reserved / not built yet. */
  target?: string;
}

/**
 * Top navigation, 001–009. Items without a `target` render dimmed and non-interactive (reserved).
 * Numbers are fixed labels; the order sections appear on the page is set in app/page.tsx.
 */
export const navItems: readonly NavItem[] = [
  { index: "001", label: "DEVELOPER_PROFILE", target: "sec-001" },
  { index: "002", label: "BIOGRAPHY", target: "sec-002" },
  { index: "003", label: "PRINCIPLES", target: "sec-003" },
  { index: "004", label: "PERFORMANCE_DATA", target: "sec-004" },
  { index: "005", label: "TECH_STACK", target: "sec-005" },
  { index: "006", label: "OPEN_SOURCE", target: "sec-006" },
  { index: "007", label: "SELECTED_PROJECTS", target: "sec-007" },
  { index: "008", label: "CONTACT", target: "sec-008" },
  { index: "009", label: "MESSAGE", target: "sec-009" },
];

export const location = {
  label: "NEW ZEALAND",
  timeZone: "Pacific/Auckland",
} as const;
