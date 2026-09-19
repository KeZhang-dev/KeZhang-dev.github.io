import { Download, FileText, TriangleAlert } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** BIOGRAPHY (002): headline, DOWNLOAD CV action, two paragraphs and the easter-egg warning callout. */
export function Biography() {
  const { headline, paragraphs, warning } = profile.biography;
  return (
    <motion.section id="sec-002" className="scroll-mt-20" variants={reveal} aria-labelledby="biography">
      <SectionHeader id="biography" label="BIOGRAPHY" index="002" icon={FileText} />
      <div className="p-4 sm:p-6">
        {/* Headline left, primary action in the otherwise empty top-right corner (stacks on phones). */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between sm:gap-6">
          <h3 className="max-w-[28ch] text-[clamp(1.35rem,2.2vw,2rem)] font-bold uppercase leading-[1.1] tracking-[-0.01em] text-fg">
            {headline}
          </h3>
          <CvButton href={profile.cv.href} />
        </div>
        <div className="mt-5 space-y-3 text-[14.5px] leading-7 text-soft">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <p
          role="note"
          className="mt-6 flex items-start gap-3 border border-warn/30 border-l-2 border-l-warn bg-warn/[0.06] px-4 py-3 font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.03em] text-soft"
        >
          <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-[3px] shrink-0 text-warn" />
          <span>
            <strong className="font-semibold text-warn">{warning.label}</strong> {warning.text}
          </span>
        </p>
      </div>
    </motion.section>
  );
}

/** Primary action: accent tint + accent border. Disabled (not a dead link) until a CV file is set. */
function CvButton({ href }: { href: string | null }) {
  const className = cn(
    "t-label inline-flex h-9 shrink-0 items-center gap-2 border px-4 text-[11px] font-semibold transition-colors duration-150",
    href
      ? "border-accent bg-accent/10 text-accent hover:bg-accent hover:text-bg"
      : "cursor-default border-line-strong text-dim",
  );
  const content = (
    <>
      <Download aria-hidden="true" size={14} strokeWidth={1.75} />
      DOWNLOAD CV
    </>
  );
  return href ? (
    <a href={href} download className={className}>
      {content}
    </a>
  ) : (
    <span aria-disabled="true" title="CV file not added yet" className={className}>
      {content}
    </span>
  );
}
