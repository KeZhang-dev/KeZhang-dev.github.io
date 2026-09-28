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
   * Poster shown in the fixed 16:5 image area. Leave it out (or `null`) to show the placeholder;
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
 * Selected projects content. Only details that were provided are listed: no dates, metrics or
 * technologies have been added. Fill in `poster`, `github` and `demo` as they become available.
 */
export const projects: readonly Project[] = [
  {
    index: "01",
    name: "KONER",
    poster: { src: "/images/projects/koner.svg", alt: "KONER project poster" },
    description:
      "An AI-powered time management agent that uses LLM-driven tool calling to analyse user time records, maintain conversational context, and propose schedule changes with user approval.",
    tech: ["ASP.NET CORE", "C#", "POSTGRESQL", "REACT", "TYPESCRIPT", "GEMINI API"],
    github: "https://github.com/KeZhang-dev/AI-Time-Management-Agent",
    demo: "https://green-meadow-07a664610.3.azurestaticapps.net/",
  },
  {
    index: "02",
    name: "WINGMAN",
    poster: { src: "/images/projects/wingman.svg", alt: "WINGMAN project poster" },
    description:
      "A genetics data platform designed to help users explore, manage, and compare genetic data and parameters through a practical product-focused interface.",
    // Wingman's stack has not been confirmed anywhere yet; add it here once it is.
    tech: null,
    github: "https://github.com/KeZhang-dev/Wingman-code",
    demo: "https://wingman.pythonanywhere.com/",
  },
  {
    index: "03",
    name: "FOOTPRINT v2",
    poster: { src: "/images/projects/footprint.svg", alt: "FOOTPRINT v2 project poster" },
    description:
      "A travel community platform for discovering, sharing, and managing travel experiences through a modern web application.",
    tech: [
      "ASP.NET CORE",
      "C#",
      "EF CORE",
      "SQLITE",
      "REACT",
      "TYPESCRIPT",
      "TAILWIND CSS",
      "JWT",
      "RBAC",
    ],
    github: "https://github.com/KeZhang-dev/footprint-v2",
    demo: "https://footprint-v2-client.onrender.com/",
  },
  {
    index: "04",
    name: "LINGOHUB",
    poster: { src: "/images/projects/lingohub.svg", alt: "LINGOHUB project poster" },
    description:
      "A RAG-powered terminology assistant for Australian and New Zealand workplace English, answering questions about local slang and IT jargon with citations from a curated 3,000-term glossary.",
    tech: [
      "C#",
      "ASP.NET CORE (.NET 10)",
      "EF CORE",
      "NEXT.JS",
      "REACT",
      "POSTGRESQL",
      "PGVECTOR",
      "RAG",
      "VOYAGE",
      "GEMINI LLM",
      "XUNIT",
      "RETRIEVAL EVALUATION",
      "DOCKER",
      "GITHUB ACTIONS",
      "AWS",
    ],
    github: "https://github.com/KeZhang-dev/LingoHub",
    demo: "http://13.238.249.98/",
  },
];
