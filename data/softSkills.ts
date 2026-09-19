export interface SoftSkill {
  /** "01"–"10", shown as // SKILL_01. */
  id: string;
  name: string;
  /** One or two sentences. */
  description: string;
}

/**
 * The ten interactive nodes in NODE_MAP. Order = node order (SKILL_01 ... SKILL_10).
 * Descriptions are general working-style statements; edit them freely.
 */
export const softSkills: readonly SoftSkill[] = [
  {
    id: "01",
    name: "PROBLEM SOLVING",
    description:
      "Break down complex problems, identify practical solutions, and drive issues toward resolution.",
  },
  {
    id: "02",
    name: "CRITICAL THINKING",
    description:
      "Question assumptions, weigh trade-offs, and validate decisions with evidence before committing to an approach.",
  },
  {
    id: "03",
    name: "COMMUNICATION",
    description:
      "Explain technical ideas clearly to engineers and non-engineers, and keep requirements and progress transparent.",
  },
  {
    id: "04",
    name: "COLLABORATION",
    description:
      "Work closely with teammates and stakeholders, share context early, and give and receive feedback constructively.",
  },
  {
    id: "05",
    name: "PRODUCT THINKING",
    description:
      "Connect technical decisions to user needs and business goals, and focus effort on what delivers real value.",
  },
  {
    id: "06",
    name: "ADAPTABILITY",
    description:
      "Adjust quickly to changing requirements, tools and priorities without losing sight of the goal.",
  },
  {
    id: "07",
    name: "OWNERSHIP",
    description:
      "Take responsibility for outcomes from design through delivery, and follow issues through until they are resolved.",
  },
  {
    id: "08",
    name: "TIME MANAGEMENT",
    description:
      "Prioritise work, break delivery into manageable steps, and keep commitments realistic and on track.",
  },
  {
    id: "09",
    name: "ATTENTION TO DETAIL",
    description:
      "Care about correctness, edge cases and code quality, and catch issues early before they reach production.",
  },
  {
    id: "10",
    name: "CONTINUOUS LEARNING",
    description:
      "Keep learning new technologies and practices, especially in AI engineering, and apply them pragmatically.",
  },
];
