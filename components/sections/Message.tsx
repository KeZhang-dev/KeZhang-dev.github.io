import { MessageSquare } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { MessageForm } from "@/components/widgets/MessageForm";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** MESSAGE (009): the contact form. The section is static; all behaviour is in widgets/MessageForm. */
export function Message({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-009"
      variants={reveal}
      aria-labelledby="message"
      className={cn("frame-corners relative scroll-mt-20 border border-line bg-panel/70", className)}
    >
      <SectionHeader id="message" label="MESSAGE" index="009" icon={MessageSquare} />
      <MessageForm />
    </motion.section>
  );
}
