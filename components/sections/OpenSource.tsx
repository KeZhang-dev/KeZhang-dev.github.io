import { GitBranch } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { ContributionMap } from "@/components/widgets/ContributionMap";
import { openSourceStats } from "@/data/openSource";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** OPEN_SOURCE (006): static contribution stats plus the animated CONTRIBUTION_MAP heatmap. */
export function OpenSource({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-006"
      variants={reveal}
      aria-labelledby="open-source"
      className={cn("frame-corners scroll-mt-20 border border-line bg-panel/70", className)}
    >
      <SectionHeader
        id="open-source"
        label="OPEN_SOURCE"
        index="006"
        icon={GitBranch}
        description="BUILDING IN PUBLIC AND CONTRIBUTING TO THE ECOSYSTEM."
      />

      {/* Cells overlap the wrapper's right/bottom edge by 1px so shared borders stay single lines. */}
      <div className="overflow-hidden border-b border-line">
        <dl className="-mb-px -mr-px grid grid-cols-2 lg:grid-cols-4">
          {openSourceStats.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-0 flex-col gap-2.5 border-b border-r border-line px-4 py-5 sm:px-5 sm:py-6"
            >
              <dd className="order-first font-mono text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-none tabular-nums text-accent">
                {stat.value}
              </dd>
              <dt className="t-label text-[10.5px] leading-snug text-muted">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      <div className="p-3 sm:p-4">
        <ContributionMap />
      </div>
    </motion.section>
  );
}
