/** A working principle shown in the two-column PRINCIPLES list. */
export interface Principle {
  id: string;
  title: string;
}

export const principles: readonly Principle[] = [
  { id: "01", title: "OWN THE OUTCOME" },
  { id: "02", title: "KEEP IT PRACTICAL" },
  { id: "03", title: "MAKE COMPLEXITY EASIER" },
  { id: "04", title: "BUILD FOR REAL USERS" },
  { id: "05", title: "COMMUNICATE CLEARLY" },
  { id: "06", title: "LEARN BY SHIPPING" },
];
