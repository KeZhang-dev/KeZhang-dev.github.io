import { Cpu } from "lucide-react";
import * as motion from "motion/react-client";
import { DataRain } from "@/components/DataRain";
import { SectionHeader } from "@/components/SectionHeader";
import { techStack, type TechCategory, type Technology } from "@/data/techStack";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/**
 * Per-category footprint (block) and card columns (cards). Every category has an even item count,
 * so 2 columns fills its rows exactly on phones/tablets; wider breakpoints step up to a column
 * count that also divides the count evenly (no orphan cards, no empty filler cards):
 *   Backend 8  -> 2 / 4 (md) / 8 (xl, one row)     AI 10 -> 2 / 5 (md+, two rows)
 *   Frontend 8 -> 2 / 4 (xl)  |  Data 4 -> 2       (xl: same card width, same height)
 *   Cloud 6    -> 2 / 3 (xl)  |  Tools 8 -> 2 / 4 (xl)
 * On the 12-column xl grid every row sums to 12; below xl Backend and AI span both columns.
 */
const LAYOUT: Record<string, { block: string; cards: string }> = {
  backend: { block: "md:col-span-2 xl:col-span-12", cards: "md:grid-cols-4 xl:grid-cols-8" },
  ai: { block: "md:col-span-2 xl:col-span-12", cards: "md:grid-cols-5" },
  frontend: { block: "xl:col-span-8", cards: "xl:grid-cols-4" },
  data: { block: "xl:col-span-4", cards: "" },
  cloud: { block: "xl:col-span-5", cards: "xl:grid-cols-3" },
  tools: { block: "xl:col-span-7", cards: "xl:grid-cols-4" },
};

export function TechStack({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-005"
      variants={reveal}
      aria-labelledby="tech-stack"
      className={cn("frame-corners scroll-mt-20 border border-line bg-panel/70", className)}
    >
      <SectionHeader id="tech-stack" label="TECH_STACK" index="005" icon={Cpu} />
      {/* Blocks overlap their neighbours' borders by 1px so shared edges stay a single line. */}
      <div className="overflow-hidden">
        <div className="-ml-px -mt-px grid md:grid-cols-2 xl:grid-cols-12">
          {techStack.map((category) => (
            <Category key={category.id} category={category} />
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function Category({ category }: { category: TechCategory }) {
  const { id, label, primary, items } = category;
  const layout = LAYOUT[id];
  const headingId = `tech-${id}`;

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col border-l border-t border-line",
        primary && "bg-accent/[0.025]",
        layout.block,
      )}
    >
      <div
        className={cn(
          "flex h-9 items-center gap-3 border-b border-line px-3 sm:px-4",
          primary && "border-b-accent/25 bg-accent/[0.04]",
        )}
      >
        <h3 id={headingId} className="t-label whitespace-nowrap text-[10.5px]">
          <span className="text-dim">[</span>{" "}
          <span className={cn("normal-case", primary ? "text-accent" : "text-soft")}>{label}</span>{" "}
          <span className="text-dim">]</span>
        </h3>
        <span
          aria-hidden="true"
          className="h-1.5 min-w-0 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0,var(--color-line-strong)_1px,transparent_1px,transparent_6px)]"
        />
        {primary && (
          <span className="t-label hidden whitespace-nowrap text-[9px] text-accent/80 sm:inline">
            PRIMARY_FOCUS
          </span>
        )}
      </div>

      {/* Cards overlap by 1px (-mr/-mb) and the list pads 1px back, so borders never double. */}
      <ul
        className={cn(
          "grid flex-1 grid-cols-2 content-start max-[340px]:grid-cols-1 p-3 pb-[calc(0.75rem+1px)] pr-[calc(0.75rem+1px)] sm:p-4 sm:pb-[calc(1rem+1px)] sm:pr-[calc(1rem+1px)]",
          layout.cards,
        )}
      >
        {items.map((item) => (
          <TechCard key={item.name} item={item} />
        ))}
      </ul>
    </div>
  );
}

function TechCard({ item }: { item: Technology }) {
  return (
    <li
      data-rain-host
      className="group relative -mb-px -mr-px h-12 overflow-hidden border border-line transition-colors duration-200 hover:z-10 hover:border-accent/45 hover:bg-accent/[0.04]"
    >
      {/* Hover: faint data rain, clipped to the card and kept well below text brightness. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-45"
      >
        <DataRain variant="compact" />
      </div>
      <div className="relative flex h-full items-center gap-2.5 px-2.5">
        <TechIcon item={item} />
        <span className="line-clamp-3 min-w-0 text-[12.5px] font-medium leading-[1.15] text-soft transition-colors duration-200 group-hover:text-fg">
          {item.name}
        </span>
      </div>
    </li>
  );
}

/**
 * Fixed 24px slot: the layout is identical with the placeholder or a real icon. Brand logos are
 * greyed until hover; our own wireframe icons follow the card's text colour.
 */
function TechIcon({ item }: { item: Technology }) {
  const { icon: Icon, iconStyle } = item;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-6 shrink-0 place-items-center border border-line-strong transition-colors duration-200 group-hover:border-accent/50",
        !Icon && "border-dashed",
      )}
    >
      {Icon ? (
        <Icon
          size={iconStyle === "wire" ? 18 : 16}
          className={cn(
            "transition-[filter,opacity,color] duration-200",
            iconStyle === "wire" && "text-muted group-hover:text-accent",
            iconStyle === "mono" && "opacity-80 brightness-0 invert group-hover:opacity-100",
            iconStyle === "invert" && "opacity-75 grayscale invert group-hover:opacity-100",
            iconStyle === "brand" && "opacity-75 grayscale group-hover:opacity-100 group-hover:grayscale-0",
          )}
        />
      ) : (
        <span className="size-[3px] bg-dim transition-colors duration-200 group-hover:bg-accent" />
      )}
    </span>
  );
}
