import { Activity } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { NodeMap } from "@/components/widgets/NodeMap";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/**
 * Left: four headline metrics (2x2). Right: the interactive NODE_MAP canvas. The `M/01` tags are
 * decorative cell numbers in the same system-readout style as the rest of the page.
 */
export function PerformanceData() {
  return (
    <motion.section id="sec-004" className="scroll-mt-20" variants={reveal} aria-labelledby="performance-data">
      <SectionHeader
        id="performance-data"
        label="PERFORMANCE_DATA"
        index="004"
        icon={Activity}
        meta={
          <>
            PLACEHOLDER<span className="hidden sm:inline">_DATA</span>
          </>
        }
      />
      <div className="grid sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <dl className="grid grid-cols-2">
          {profile.metrics.map((m, i) => (
            <div
              key={m.label}
              className={cn(
                "group relative flex flex-col-reverse justify-end gap-3 border-line px-4 py-6 transition-colors duration-200 hover:bg-accent/[0.04] sm:px-5",
                i % 2 === 1 && "border-l",
                i >= 2 && "border-t",
              )}
            >
              <dt className="t-label text-[10px] leading-snug text-muted">{m.label}</dt>
              <dd className="text-[clamp(2.25rem,3.6vw,3.25rem)] font-semibold leading-none tracking-[-0.02em] text-fg tabular-nums transition-colors duration-200 group-hover:text-accent">
                {m.value}
              </dd>
              <span
                aria-hidden="true"
                className="t-label absolute right-3 top-3 text-[9px] text-dim"
              >
                M/{String(i + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
        </dl>
        <NodeMap className="min-h-72 border-t border-line sm:min-h-56 sm:border-l sm:border-t-0" />
      </div>
    </motion.section>
  );
}
