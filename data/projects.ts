export interface ProjectPoster {
  /** Path under /public, e.g. "/images/projects/koner.png". */
  src: string;
  alt: string;
}

export interface Project {
  /** Project number, "01"–"04". */
  index: string;
  name: string;
  description: string;
  /** Confirmed technologies only. `null` = not confirmed yet; the card shows a placeholder tag. */
  tech: readonly string[] | null;
  /**
   * Poster shown in the fixed 16:10 image area. Leave it out (or `null`) to show the placeholder;
   * add `poster: { src, alt }` and the card layout does not change.
   */
  poster?: ProjectPoster | null;
  /** Repository / live URLs. Without one, the action renders as a disabled placeholder. */
  github?: string;
  demo?: string;
  /** Slot held for a project that has not been added yet. */
  reserved?: boolean;
}

/**
 * Project archive content. Only details that were provided are listed: no dates, metrics or
 * technologies have been added. Fill in `poster`, `github` and `demo` as they become available.
 */
export const projects: readonly Project[] = [
  {
    index: "01",
    name: "KONER",
    description:
      "An AI-powered time management agent that uses LLM-driven tool calling to analyse user time records, maintain conversational context, and propose schedule changes with user approval.",
    tech: [
      "ASP.NET Core",
      "C#",
      "PostgreSQL",
      "EF Core",
      "React",
      "TypeScript",
      "Google Gemini API",
      "Docker",
      "Azure",
    ],
  },
  {
    index: "02",
    name: "WINGMAN",
    description:
      "A genetics data platform designed to help users explore, manage, and compare genetic data and parameters through a practical product-focused interface.",
    // Wingman's stack has not been confirmed anywhere yet; add it here once it is.
    tech: null,
  },
  {
    index: "03",
    name: "FOOTPRINT v2",
    description:
      "A travel community platform that allows users to discover, share, and manage travel experiences through a modern web application.",
    tech: [
      "ASP.NET Core",
      "C#",
      "EF Core",
      "SQLite",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "JWT",
      "RBAC",
    ],
  },
  {
    index: "04",
    name: "NEW PROJECT",
    description: "Reserved slot for an upcoming project. Details will be added soon.",
    tech: null,
    reserved: true,
  },
];
