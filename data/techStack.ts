export interface Technology {
  name: string;
  /**
   * Optional icon path under /public (SVG or PNG), e.g. "/icons/tech/react.svg".
   * Without it the card shows a fixed-size placeholder slot, so swapping icons in
   * later never shifts the layout.
   */
  icon?: string;
}

export interface TechCategory {
  /** Category number, "001"–"006". */
  index: string;
  id: string;
  label: string;
  /** Marks the category the portfolio leans on most; styled slightly more prominently. */
  primary?: boolean;
  items: readonly Technology[];
}

const tech = (name: string): Technology => ({ name });

/**
 * Only technologies, tools and practices actually used. Every technology appears in exactly
 * one category. Categories intentionally have different numbers of items.
 */
export const techStack: readonly TechCategory[] = [
  {
    index: "001",
    id: "backend",
    label: "BACKEND & APIs",
    items: [
      "C#",
      "ASP.NET Core",
      ".NET Web API",
      "Entity Framework Core",
      "REST APIs",
      "JWT Authentication",
      "RBAC",
      "API Architecture",
    ].map(tech),
  },
  {
    index: "002",
    id: "ai",
    label: "AI ENGINEERING",
    primary: true,
    items: [
      "LLM Integration",
      "AI Agents",
      "Agent Workflows",
      "Tool Calling",
      "RAG",
      "Embeddings",
      "Vector Search",
      "pgvector",
      "Azure OpenAI",
      "Gemini API",
    ].map(tech),
  },
  {
    index: "003",
    id: "frontend",
    label: "FRONTEND",
    items: [
      "React",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "Tailwind CSS",
      "shadcn/ui",
      "HTML5",
      "CSS3",
    ].map(tech),
  },
  {
    index: "004",
    id: "data",
    label: "DATA & STORAGE",
    items: ["PostgreSQL", "MySQL", "SQLite", "MongoDB"].map(tech),
  },
  {
    index: "005",
    id: "cloud",
    label: "CLOUD & DEVOPS",
    items: ["Azure", "AWS", "Docker", "GitHub Actions", "CI/CD", "Automated Testing"].map(tech),
  },
  {
    index: "006",
    id: "tools",
    label: "TOOLS & ENGINEERING",
    items: [
      "Git",
      "GitHub",
      "Swagger",
      "Postman",
      "Linux",
      "Claude Code",
      "GitHub Copilot",
      "Jira",
    ].map(tech),
  },
];
