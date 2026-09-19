import { ArrowUpRight, FolderGit2 } from "lucide-react";
import * as motion from "motion/react-client";
import Image from "next/image";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { DataRain } from "@/components/ui/DataRain";
import { projects, type Project } from "@/data/projects";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** SELECTED_PROJECTS (007): 2-column grid of project cards driven by data/projects.ts. */
export function SelectedProjects({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-007"
      variants={reveal}
      aria-labelledby="selected-projects"
      className={cn("frame-corners scroll-mt-20 border border-line bg-panel/70", className)}
    >
      <SectionHeader
        id="selected-projects"
        label="SELECTED_PROJECTS"
        index="007"
        icon={FolderGit2}
        description="SELECTED PROJECTS, SYSTEMS, AND DIGITAL EXPERIENCES."
      />
      <ul className="grid gap-3 p-3 sm:gap-4 sm:p-4 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.index} project={project} />
        ))}
      </ul>
    </motion.section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { index, name, description, tech, poster, github, demo, reserved } = project;
  const headingId = `project-${index}`;

  return (
    <li
      aria-labelledby={headingId}
      data-rain-host
      className={cn(
        "group/card relative flex min-w-0 flex-col overflow-hidden border bg-bg/40 transition-colors duration-200",
        reserved
          ? "border-dashed border-line-strong hover:border-accent/40"
          : "border-line hover:border-accent/40",
      )}
    >
      {/* Card-wide rain: barely there, so text stays crisp. The poster gets a stronger layer. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-[0.14]"
      >
        <DataRain variant="compact" />
      </div>

      <Poster index={index} name={name} poster={poster} reserved={reserved} />

      <div className="relative flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3
            id={headingId}
            className={cn(
              "text-[15px] font-semibold leading-tight tracking-[0.08em]",
              reserved ? "text-muted" : "text-fg",
            )}
          >
            {name}
          </h3>
          <span className="t-label shrink-0 tabular-nums text-[10.5px] text-dim">
            PRJ_<span className="text-muted">{index}</span>
          </span>
        </div>

        <p className="text-[12.5px] leading-[1.6] text-soft">{description}</p>

        <ul aria-label="Technologies" className="flex flex-wrap gap-1.5">
          {tech ? (
            tech.map((t) => <Tag key={t}>{t}</Tag>)
          ) : (
            <Tag muted>{reserved ? "STACK / RESERVED" : "STACK / TBA"}</Tag>
          )}
        </ul>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-3">
          <ActionLink href={github} label="GITHUB" project={name} />
          <ActionLink href={demo} label="VIEW PROJECT" project={name} />
        </div>
      </div>
    </li>
  );
}

/**
 * Fixed 16:5 poster slot. With a `poster` the image fills it (object-cover); without one a
 * placeholder is shown. The frame never changes size, so swapping in a real image is layout-neutral.
 */
function Poster({
  index,
  name,
  poster,
  reserved,
}: {
  index: string;
  name: string;
  poster?: Project["poster"];
  reserved?: boolean;
}) {
  return (
    <div className="relative border-b border-line p-2 sm:p-2.5">
      <div className="frame-corners relative aspect-[16/5] w-full [--corner-inset:-1px]">
        <div className="absolute inset-0 overflow-hidden bg-panel">
          {poster ? (
            <Image
              src={poster.src}
              alt={poster.alt}
              fill
              sizes="(min-width: 1440px) 680px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="dot-grid absolute inset-0 grid place-items-center text-center"
            >
              <div className="bg-panel/90 px-3 py-1.5">
                <p className="t-label text-[10px] text-muted">[ POSTER_{index} ]</p>
                <p className="t-label mt-1 text-[9px] text-dim">
                  {reserved ? "PROJECT IN DEVELOPMENT" : "AWAITING ASSET"}
                </p>
              </div>
            </div>
          )}
          {/* Strongest rain sits on the poster. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-50"
          >
            <DataRain variant="compact" />
          </div>
        </div>
        {!poster && <span className="sr-only">{`Poster placeholder for ${name}`}</span>}
      </div>
    </div>
  );
}

function Tag({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <li
      className={cn(
        "border px-1.5 py-[3px] font-mono text-[10.5px] leading-none",
        muted ? "border-dashed border-line-strong text-dim" : "border-line text-muted",
      )}
    >
      {children}
    </li>
  );
}

/**
 * Real link when a URL exists; otherwise the same control, visibly disabled. Both are their own
 * rain host, so hovering one runs the data rain inside just that button.
 */
function ActionLink({ href, label, project }: { href?: string; label: string; project: string }) {
  const className = cn(
    "group/btn t-label relative inline-flex h-7 items-center overflow-hidden border px-2.5 text-[10.5px] transition-colors duration-150",
    href
      ? "border-line-strong text-soft hover:border-accent hover:bg-accent/10 hover:text-accent"
      : "cursor-default border-line text-dim/70 hover:border-accent/40 hover:text-muted",
  );
  const content = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover/btn:opacity-50"
      >
        <DataRain variant="compact" />
      </span>
      <span className="relative inline-flex items-center gap-1.5">
        {label}
        <ArrowUpRight aria-hidden="true" size={12} strokeWidth={1.5} />
      </span>
    </>
  );

  if (!href) {
    return (
      <span data-rain-host aria-disabled="true" title="Link coming soon" className={className}>
        {content}
      </span>
    );
  }
  return (
    <a
      data-rain-host
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} — ${project} (opens in a new tab)`}
      className={className}
    >
      {content}
    </a>
  );
}
