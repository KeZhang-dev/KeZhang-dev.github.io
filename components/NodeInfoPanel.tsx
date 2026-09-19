"use client";

import type { Ref } from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";
import type { SoftSkill } from "@/data/softSkills";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface NodeInfoPanelProps {
  skill: SoftSkill;
  side: "left" | "right";
  /** Which edge the panel hugs; the canvas anchors its leader line to the opposite-facing edge. */
  vertical: "top" | "bottom";
  onClose: () => void;
  /** Lets the canvas read the panel's position to draw the leader line. */
  ref?: Ref<HTMLDivElement>;
}

/** Small technical readout for the selected NODE_MAP node. Not a tooltip: it is anchored, bordered and dismissible. */
export function NodeInfoPanel({ skill, side, vertical, onClose, ref }: NodeInfoPanelProps) {
  return (
    <motion.div
      ref={ref}
      role="region"
      aria-label={`Soft skill: ${skill.name}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4, transition: { duration: 0.12 } }}
      transition={{ duration: 0.24, ease: EASE_OUT }}
      className={cn(
        "frame-corners absolute z-10 w-[14rem] max-w-[calc(100%-1.5rem)] border border-accent/35 bg-[#070908]/95 [--corner-inset:-1px] [--corner-size:6px]",
        side === "left" ? "left-3" : "right-3",
        vertical === "top" ? "top-9" : "bottom-3",
      )}
    >
      <div className="flex h-6 items-center justify-between gap-2 border-b border-accent/20 pl-3 pr-0.5">
        <span className="t-label flex items-center gap-2 text-[9px] text-dim">
          <span aria-hidden="true" className="size-[5px] bg-accent" />
          [ SOFT_SKILL ]
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close skill details"
          className="grid size-6 place-items-center text-dim transition-colors hover:text-accent"
        >
          <X aria-hidden="true" size={12} strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-3 pb-2.5 pt-2">
        <h4 className="t-label text-[10.5px] tracking-[0.16em] text-accent">{skill.name}</h4>
        <p className="mt-1.5 text-[11.5px] leading-[1.5] text-soft">{skill.description}</p>
        <p className="t-label mt-2 text-[9px] text-dim">{`// SKILL_${skill.id}`}</p>
      </div>
    </motion.div>
  );
}
