import type { Variants } from "motion/react";

/** Fast-out, slow-settle. Used for entrances. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Symmetric ease used for the boot -> profile scan transition. */
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/** Parent container: staggers its `reveal` children once `animate="show"` is set. */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } },
};

/** Section entrance. Children inherit the parent's `hidden` / `show` state. */
export const reveal: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};
