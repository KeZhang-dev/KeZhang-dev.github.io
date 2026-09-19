export interface ProfileImage {
  /** Path under /public, e.g. "/images/profile.jpg". */
  src: string;
  alt: string;
}

/** One PERFORMANCE_DATA figure. `value` is a display string so "04+" and "∞" render as written. */
export interface Metric {
  value: string;
  label: string;
}

/**
 * Content for DEVELOPER_PROFILE, BIOGRAPHY and PERFORMANCE_DATA. All copy shown in those sections
 * lives here so it can be edited without touching components.
 */
export const profile = {
  name: "KE ZHANG",
  role: "SOFTWARE DEVELOPER",
  tagline: ["BACKEND", "AI", "FULL-STACK"],

  /**
   * Portrait shown in DEVELOPER_PROFILE. A transparent-background PNG works best (the data rain
   * shows behind the subject). Set to `null` to render the placeholder frame instead.
   */
  image: { src: "/images/profile.png", alt: "Portrait of Ke Zhang" } as ProfileImage | null,

  metadata: [
    { label: "EXPERIENCE", value: "Software Development" },
    { label: "FOCUS", value: "Backend · AI Agents" },
  ],
  /**
   * CV download. Set `href` to a file under /public (e.g. "/cv/Ke_Zhang_CV.pdf"). While it is
   * `null` the DOWNLOAD CV button shows as disabled instead of linking to a missing file.
   */
  cv: { href: "/cv/Ke_Zhang_CV.pdf" as string | null },
  status: { detail: "OPEN TO OPPORTUNITIES" },

  biography: {
    headline: "BUILDING BACKENDS AND AI AGENTS THAT WORK.",
    paragraphs: [
      "I'm a software developer focused on backend development and AI-enabled applications, with experience building practical software using C#, .NET, React, databases, cloud services, and LLMs.",
      "I like turning unclear requirements into practical solutions, taking ownership from idea to implementation, and keeping communication clear across technical and business contexts. I learn quickly, work independently, and enjoy figuring out how technology can solve problems that actually matter.",
    ],
    /** Easter-egg alert shown under the biography. The icon is drawn by the component. */
    warning: {
      label: "WARNING:",
      text: "THIS SUBJECT IS CURRENTLY ONE OF THE WORLD'S MOST WANTED BUG DEVELOPERS!",
    },
  },

  /**
   * PERFORMANCE_DATA figures (four cells in a 2x2 grid). The section header still carries a
   * "PLACEHOLDER_DATA" tag; remove it in sections/PerformanceData.tsx once these are final.
   */
  metrics: [
    { value: "04+", label: "PROJECTS" },
    { value: "02", label: "AI AGENTS" },
    { value: "02+", label: "EXPERIENCE" },
    { value: "∞", label: "CURIOSITY" },
  ] satisfies Metric[],
};
