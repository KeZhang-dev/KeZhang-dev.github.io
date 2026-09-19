import { ListChecks } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { principles } from "@/data/principles";
import { reveal } from "@/lib/motion";

/** PRINCIPLES (003): six working principles in a numbered two-column list. */
export function Principles() {
  return (
    <motion.section id="sec-003" className="scroll-mt-20" variants={reveal} aria-labelledby="principles">
      <SectionHeader id="principles" label="PRINCIPLES" index="003" icon={ListChecks} />
      <ol className="grid sm:grid-cols-2">
        {principles.map((p) => (
          <li
            key={p.id}
            className="group flex items-center gap-3 border-b border-line px-4 py-4 transition-colors duration-200 last:border-b-0 hover:bg-accent/[0.05] sm:px-5 sm:even:border-l sm:[&:nth-last-child(-n+2)]:border-b-0"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 bg-accent transition-transform duration-200 group-hover:scale-125"
            />
            <span className="flex-1 text-[13px] font-medium uppercase leading-snug tracking-[0.05em] text-soft transition-colors duration-200 group-hover:text-fg">
              {p.title}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-dim transition-colors duration-200 group-hover:text-accent">
              {p.id}
            </span>
          </li>
        ))}
      </ol>
    </motion.section>
  );
}
