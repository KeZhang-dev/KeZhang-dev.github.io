export interface Principle {
  id: string;
  title: string;
}

export const principles: readonly Principle[] = [
  { id: "01", title: "BUILD WITH CLARITY" },
  { id: "02", title: "REDUCE UNNECESSARY COMPLEXITY" },
  { id: "03", title: "DESIGN REUSABLE SYSTEMS" },
  { id: "04", title: "PRIORITIZE SPEED AND USABILITY" },
  { id: "05", title: "SHIP STABLE AND MAINTAINABLE SOLUTIONS" },
  { id: "06", title: "THINK IN COMPONENTS, NOT PAGES" },
];
