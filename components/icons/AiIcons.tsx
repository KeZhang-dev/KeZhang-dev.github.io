import type { SVGProps } from "react";

/**
 * Wireframe icons for the AI_ENGINEERING category: 24x24 grid, 1.4 stroke, no fills, square-ish
 * terminal geometry. They draw in `currentColor`, so the card decides the colour (muted -> accent
 * on hover). Add new ones the same way: keep to the 24 grid and stroke-only shapes.
 */
interface WireIconProps {
  size?: number;
  className?: string;
}

function Wire({ size = 16, className, children, ...rest }: WireIconProps & SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Model block with I/O pins and token rows. */
export const LlmIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <rect x="6" y="6" width="12" height="12" rx="1.5" />
    <path d="M9 10h6M9 12.5h6M9 15h3.5" />
    <path d="M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3" />
  </Wire>
);

/** Robot head: antenna, eyes, ear stubs. */
export const AgentIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <rect x="5" y="8" width="14" height="11" rx="2" />
    <path d="M12 8V4.5" />
    <circle cx="12" cy="3.5" r="1" />
    <path d="M9 12.5v1.5M15 12.5v1.5M9.5 17h5" />
    <path d="M2.5 12v4M21.5 12v4" />
  </Wire>
);

/** Step -> decision -> result, with a branch. */
export const WorkflowIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <rect x="2" y="9" width="6" height="6" rx="1" />
    <path d="M8 12h1" />
    <path d="M12 8.5l3.5 3.5-3.5 3.5L8.5 12z" />
    <path d="M15.5 12H16" />
    <circle cx="19.2" cy="12" r="2.8" />
    <path d="M12 15.5V18" />
    <rect x="9.8" y="18" width="4.4" height="3.5" rx="0.8" />
  </Wire>
);

/** Terminal window with a prompt and a call signature. */
export const ToolCallIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="1.5" />
    <path d="M2.5 8.5h19" />
    <path d="M6.5 12l2.5 2-2.5 2" />
    <path d="M11 16.2h2.5" />
    <path d="M16.2 11.5c-.9.8-.9 3.2 0 4M19 11.5c.9.8.9 3.2 0 4" />
  </Wire>
);

/** Document being searched: retrieval feeding generation. */
export const RagIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <path d="M13 21H4.5A1.5 1.5 0 0 1 3 19.5v-16A1.5 1.5 0 0 1 4.5 2H13l4 4v3" />
    <path d="M13 2v4h4" />
    <path d="M6.5 8h4M6.5 11h3M6.5 14h2.5" />
    <circle cx="15.5" cy="16" r="4" />
    <path d="M18.4 19l3 3" />
  </Wire>
);

/** Axes with a vector and points in the space. */
export const EmbeddingsIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <path d="M3.5 3v17.5H21" />
    <path d="M3.5 20.5L17 7.5" />
    <path d="M13.2 7.3H17v3.8" />
    <circle cx="10.5" cy="10.5" r="1.1" />
    <circle cx="9" cy="16" r="1.1" />
    <circle cx="16.5" cy="15.5" r="1.1" />
  </Wire>
);

/** Nearest-neighbour target: reticle around the closest point. */
export const VectorSearchIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <circle cx="12" cy="12" r="7.5" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    <circle cx="12" cy="12" r="0.4" />
  </Wire>
);

/** Database cylinder with a vector arrow leaving it. */
export const PgVectorIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <ellipse cx="9.5" cy="6" rx="6" ry="2.5" />
    <path d="M3.5 6v11.5c0 1.4 2.7 2.5 6 2.5" />
    <path d="M15.5 6v4" />
    <path d="M3.5 11.8c0 1.4 2.7 2.5 6 2.5" />
    <path d="M13.5 21.5l7-7" />
    <path d="M15.8 14.5h4.7v4.7" />
  </Wire>
);

/** Cloud hosting a model core. */
export const AzureOpenAiIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <path d="M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.6 4.7 4.7 0 0 1 17.5 19z" />
    <path d="M12 11.2l2.6 1.5v3L12 17.2l-2.6-1.5v-3z" />
    <path d="M12 14.2v.01" />
  </Wire>
);

/** Four-point star (the Gemini mark, drawn as an outline) with a small companion. */
export const GeminiIcon = (p: WireIconProps) => (
  <Wire {...p}>
    <path d="M11 2.5C11 8 14 11 19.5 11 14 11 11 14 11 19.5 11 14 8 11 2.5 11 8 11 11 8 11 2.5z" />
    <path d="M19 16.5c0 1.5.9 2.5 2.5 2.5-1.6 0-2.5 1-2.5 2.5 0-1.5-.9-2.5-2.5-2.5 1.6 0 2.5-1 2.5-2.5z" />
  </Wire>
);
