import * as motion from "motion/react-client";
import { StatusIndicator } from "@/components/StatusIndicator";
import { profile } from "@/data/profile";
import { system } from "@/data/system";
import { reveal } from "@/lib/motion";

/** Thin top status bar: system name, record id, session state. */
export function SystemBar() {
  return (
    <motion.header
      variants={reveal}
      className="t-label mb-3 flex items-center justify-between gap-4 text-muted"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-accent">&lt;/&gt;</span>
        <span className="text-fg">{system.name}</span>
        <span className="hidden normal-case text-dim sm:inline">{system.version}</span>
      </div>
      <div className="flex items-center gap-5">
        <span className="hidden sm:inline">
          RECORD: <span className="text-fg">{profile.name.replace(" ", "_")}</span>
        </span>
        <StatusIndicator label="ACCESS_GRANTED" pulse />
      </div>
    </motion.header>
  );
}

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
