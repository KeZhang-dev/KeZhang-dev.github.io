import { Fingerprint } from "lucide-react";
import * as motion from "motion/react-client";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Barcode } from "@/components/ui/Barcode";
import { ScanlineImage } from "@/components/ui/ScanlineImage";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** DEVELOPER_PROFILE (001): scan-effect portrait, name + barcode, and the metadata rows. */
export function DeveloperProfile({ className }: { className?: string }) {
  return (
    <motion.section
      id="sec-001"
      variants={reveal}
      aria-labelledby="developer-profile"
      className={cn("flex scroll-mt-20 flex-col", className)}
    >
      <SectionHeader id="developer-profile" label="DEVELOPER_PROFILE" index="001" icon={Fingerprint} />

      {/* Image frame — fills remaining height on desktop, fixed ratio when stacked. */}
      <div className="flex flex-1 p-4 sm:p-5 md:justify-center lg:px-8 lg:py-7">
        <ScanlineImage
          src={profile.image?.src}
          alt={profile.image?.alt ?? `Portrait of ${profile.name}`}
          overlayLabel="HIGH-VALUE TARGET"
          className="aspect-[4/3] w-full md:max-w-[34rem] lg:aspect-auto lg:max-w-none lg:min-h-[22rem]"
        />
      </div>

      {/* Name + barcode */}
      <div className="flex items-start justify-between gap-4 px-4 pb-5 sm:px-5">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-bold leading-[0.95] tracking-[-0.02em] text-fg">
            {profile.name}
          </h1>
          <p className="t-label mt-3 text-accent">{profile.role}</p>
          <p className="t-label mt-2 text-[10px] text-muted">
            {profile.tagline.map((item, i) => (
              <span key={item}>
                {i > 0 && <span className="mx-1.5 text-dim">·</span>}
                {item}
              </span>
            ))}
          </p>
        </div>
        <Barcode className="mt-0.5 h-7 w-20 shrink-0 min-[380px]:h-9 min-[380px]:w-28 sm:h-10 sm:w-32 lg:h-[22px] lg:w-16 xl:h-10 xl:w-32" />
      </div>

      {/* Technical metadata */}
      <dl className="border-t border-line">
        {profile.metadata.map((row) => (
          <MetaRow key={row.label} label={row.label}>
            <span className="font-mono text-[12.5px] text-fg">{row.value}</span>
          </MetaRow>
        ))}
        <MetaRow label="STATUS">
          <StatusIndicator label={profile.status.detail} pulse className="leading-snug" />
        </MetaRow>
      </dl>
    </motion.section>
  );
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 border-b border-line px-4 py-3.5 last:border-b-0 sm:px-5">
      <dt className="t-label text-[10px] text-muted">{label}:</dt>
      <dd>{children}</dd>
    </div>
  );
}
