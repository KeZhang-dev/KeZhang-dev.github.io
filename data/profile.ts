export interface ProfileImage {
  /** Path under /public, e.g. "/images/profile.jpg". */
  src: string;
  alt: string;
}

export interface Metric {
  value: string;
  label: string;
}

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
    { label: "FOCUS", value: "Backend · AI" },
  ],
  status: { badge: "OPEN", detail: "OPEN TO OPPORTUNITIES" },

  biography: {
    headline: "ENGINEERING CLARITY THROUGH CODE, SYSTEMS, AND INTERFACES.",
    paragraphs: [
      "I'm a software developer focused on backend development and AI-enabled applications, with experience building practical software using C#, .NET, React, databases, cloud services, and LLMs.",
      "I enjoy turning technical and business requirements into practical software solutions, with a particular interest in backend engineering and AI agent development.",
    ],
    highlight:
      "My strongest work happens where engineering, product thinking, and practical AI meet.",
  },

  /**
   * PLACEHOLDER values — rendered with a visible "PLACEHOLDER_DATA" flag.
   * Replace with real figures before presenting them as achievements.
   */
  metrics: [
    { value: "03+", label: "PROJECTS" },
    { value: "01", label: "AI AGENT" },
    { value: "01", label: "MASTER'S DEGREE" },
    { value: "∞", label: "CURIOSITY" },
  ] satisfies Metric[],
};
