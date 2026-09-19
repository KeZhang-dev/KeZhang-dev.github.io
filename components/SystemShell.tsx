"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BootScreen } from "@/components/BootScreen";
import { stagger } from "@/lib/motion";

/**
 * Owns the boot -> profile phase. The profile is always rendered (so it is in the
 * server HTML) but stays hidden and inert until the boot sequence completes;
 * its `reveal` children then stagger in beneath the departing boot screen.
 */
export function SystemShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const handleComplete = useCallback(() => setReady(true), []);

  useEffect(() => {
    document.body.style.overflow = ready ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [ready]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial="hidden"
        animate={ready ? "show" : "hidden"}
        variants={stagger}
        inert={!ready}
      >
        {children}
      </motion.div>
      <AnimatePresence>
        {!ready && <BootScreen onComplete={handleComplete} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
