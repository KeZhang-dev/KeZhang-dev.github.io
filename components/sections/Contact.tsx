import { Mail } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { EmailCell, LinkCell, LocationCell } from "@/components/widgets/ContactCells";
import { contact } from "@/data/contact";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** CONTACT (008): four independent data cells (email, GitHub, LinkedIn, location) in a 2x2 grid. */
export function Contact({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-008"
      variants={reveal}
      aria-labelledby="contact"
      className={cn("frame-corners scroll-mt-20 border border-line bg-panel/70", className)}
    >
      <SectionHeader id="contact" label="CONTACT" index="008" icon={Mail} />
      {/* Cells overlap the wrapper's right/bottom edge by 1px so shared borders stay single lines. */}
      <div className="overflow-hidden">
        <ul className="-mb-px -mr-px grid md:grid-cols-2">
          <EmailCell />
          <LinkCell label="GITHUB" tag="C/02" href={contact.github.href} display={contact.github.display} />
          <LinkCell
            label="LINKEDIN"
            tag="C/03"
            href={contact.linkedin.href}
            display={contact.linkedin.display}
          />
          <LocationCell />
        </ul>
      </div>
    </motion.section>
  );
}
