import {
  AWS,
  Azure,
  CSS3,
  ClaudeAI,
  CSharp,
  Django,
  Docker,
  FlaskLight,
  Git,
  GitHubCopilot,
  GitHubLight,
  HTML5,
  JavaScript,
  Jira,
  Linux,
  MongoDB,
  MySQL,
  NextJs,
  PostgreSQL,
  Postman,
  Python,
  React as ReactLogo,
  ShadcnUI,
  Swagger,
  TailwindCSS,
  TypeScript,
} from "developer-icons";
import type { ComponentType } from "react";
import {
  AgentIcon,
  AzureOpenAiIcon,
  ChunkingIcon,
  EmbeddingsIcon,
  LlmIcon,
  PgVectorIcon,
  RagIcon,
  ToolCallIcon,
  VectorSearchIcon,
  WorkflowIcon,
} from "@/components/icons/AiIcons";

export type TechIcon = ComponentType<{ size?: number; className?: string }>;

/**
 * How an icon is drawn on the dark card:
 * - "brand": a logo from `developer-icons`, greyed at rest and in full colour on hover
 * - "mono":  a single dark colour (e.g. black, dark teal); forced to a white silhouette
 * - "invert": dark logo on a dark plate (or dark text); colours inverted so it reads on dark cards
 * - "wire":  our own stroke-only icon; muted at rest, accent on hover
 */
export type TechIconStyle = "brand" | "mono" | "invert" | "wire";

export interface Technology {
  name: string;
  /**
   * Optional icon component. Without one the card shows a fixed-size dashed placeholder slot, so
   * adding an icon later never shifts the layout.
   */
  icon?: TechIcon;
  iconStyle?: TechIconStyle;
}

export interface TechCategory {
  id: string;
  label: string;
  /** Marks the category the portfolio leans on most; styled slightly more prominently. */
  primary?: boolean;
  items: readonly Technology[];
}

const tech = (name: string, icon?: TechIcon, iconStyle: TechIconStyle = "brand"): Technology =>
  icon ? { name, icon, iconStyle } : { name };

/**
 * Only technologies, tools and practices actually used. Every technology appears in exactly
 * one category. Categories intentionally have different numbers of items. Items without an icon
 * (no matching logo in developer-icons) keep the placeholder slot.
 */
export const techStack: readonly TechCategory[] = [
  {
    id: "backend",
    label: "BACKEND & APIs",
    items: [
      tech("C#", CSharp),
      tech("ASP.NET Core"),
      tech(".NET Web API"),
      tech("Entity Framework Core"),
      tech("Python", Python),
      tech("Django", Django, "mono"),
      tech("Flask", FlaskLight),
      tech("REST APIs"),
    ],
  },
  {
    id: "ai",
    label: "AI ENGINEERING",
    primary: true,
    items: [
      tech("LLM Integration", LlmIcon, "wire"),
      tech("AI Agents", AgentIcon, "wire"),
      tech("Agent Workflows", WorkflowIcon, "wire"),
      tech("Tool Calling", ToolCallIcon, "wire"),
      tech("RAG", RagIcon, "wire"),
      tech("Chunking", ChunkingIcon, "wire"),
      tech("Embeddings", EmbeddingsIcon, "wire"),
      tech("Vector Search", VectorSearchIcon, "wire"),
      tech("pgvector", PgVectorIcon, "wire"),
      tech("Azure OpenAI", AzureOpenAiIcon, "wire"),
    ],
  },
  {
    id: "frontend",
    label: "FRONTEND",
    items: [
      tech("React", ReactLogo),
      tech("TypeScript", TypeScript),
      tech("JavaScript", JavaScript),
      tech("Next.js", NextJs, "invert"),
      tech("Tailwind CSS", TailwindCSS),
      tech("shadcn/ui", ShadcnUI, "invert"),
      tech("HTML5", HTML5),
      tech("CSS3", CSS3),
    ],
  },
  {
    id: "data",
    label: "DATA & STORAGE",
    items: [tech("PostgreSQL", PostgreSQL), tech("MySQL", MySQL, "mono"), tech("SQLite"), tech("MongoDB", MongoDB)],
  },
  {
    id: "cloud",
    label: "CLOUD & DEVOPS",
    items: [
      tech("Azure", Azure),
      tech("AWS", AWS, "invert"),
      tech("Docker", Docker),
      tech("GitHub Actions"),
      tech("CI/CD"),
      tech("Automated Testing"),
    ],
  },
  {
    id: "tools",
    label: "TOOLS & ENGINEERING",
    items: [
      tech("Git", Git),
      tech("GitHub", GitHubLight),
      tech("Swagger", Swagger),
      tech("Postman", Postman),
      tech("Linux", Linux),
      tech("Claude Code", ClaudeAI),
      tech("GitHub Copilot", GitHubCopilot, "mono"),
      tech("Jira", Jira),
    ],
  },
];
