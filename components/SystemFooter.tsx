import * as motion from "motion/react-client";
import { profile } from "@/data/profile";
import { reveal } from "@/lib/motion";

/** Closing line beneath the interface frame. */
export function SystemFooter() {
  return (
    <motion.footer
      variants={reveal}
      className="t-label mt-3 flex items-center justify-between gap-4 text-[10px] text-dim"
    >
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span>
        END_OF_RECORD
        <span aria-hidden="true" className="cursor ml-0.5 text-accent">
          _
        </span>
      </span>
    </motion.footer>
  );
}
