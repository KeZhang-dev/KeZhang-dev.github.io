import { FileText } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/SectionHeader";
import { profile } from "@/data/profile";
import { reveal } from "@/lib/motion";

export function Biography() {
  const { headline, paragraphs, highlight } = profile.biography;
  return (
    <motion.section id="sec-002" className="scroll-mt-20" variants={reveal} aria-labelledby="biography">
      <SectionHeader id="biography" label="BIOGRAPHY" index="002" icon={FileText} />
      <div className="p-4 sm:p-6">
        <h3 className="max-w-[28ch] text-[clamp(1.35rem,2.2vw,2rem)] font-bold uppercase leading-[1.1] tracking-[-0.01em] text-fg">
          {headline}
        </h3>
        <div className="mt-5 max-w-[68ch] space-y-3 text-[14.5px] leading-7 text-soft">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <p className="mt-6 border-l-2 border-accent bg-accent/[0.06] px-4 py-3 font-mono text-[13px] leading-relaxed text-accent">
          {highlight}
          <span aria-hidden="true" className="cursor ml-1">
            ▍
          </span>
        </p>
      </div>
    </motion.section>
  );
}
