import Image from "next/image";
import { DataRain } from "@/components/ui/DataRain";
import { cn } from "@/lib/cn";

interface ScanlineImageProps {
  /** Path under /public. Omit to render the placeholder frame. */
  src?: string | null;
  alt: string;
  /** Classification marker drawn over the lower part of the image (never baked into it). */
  overlayLabel?: string;
  className?: string;
}

/**
 * Technical image frame: monochrome portrait under a security-scan treatment
 * (dense scanlines, moving sweep, green interference, rare flicker/glitch) and a
 * hover-only data rain behind the subject. Fills its parent — size it via `className`.
 */
export function ScanlineImage({ src, alt, overlayLabel, className }: ScanlineImageProps) {
  return (
    <div
      data-rain-host
      className={cn(
        // `@container` makes the frame a size container so the overlay label can scale with it (cqw).
        "group @container frame-corners relative isolate overflow-hidden border border-accent/50 bg-[#040505] [--corner-inset:6px]",
        className,
      )}
    >
      {/* Depth: a faint green glow behind the subject. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_38%,rgb(73_177_127/0.11),transparent_70%)]"
      />

      {/* Hover: data rain BEHIND the subject (visible around the cut-out), very faint. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-80"
      >
        <DataRain />
      </div>

      <div className="absolute inset-0 animate-scan-flicker">
        {/* Hover zoom is applied to the image layer only, so the frame and layout never move. */}
        <div className="absolute inset-0 origin-[50%_30%] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              priority
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="object-cover object-top brightness-90 contrast-125 grayscale"
            />
          ) : (
            <Placeholder />
          )}
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Green tint + vignette keep the frame cohesive without hiding the subject. */}
        <div className="absolute inset-0 bg-accent/[0.05]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgb(0_0_0/0.55)_100%)]" />

        {/* Digital interference: jittering green noise. */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="scan-noise absolute -inset-8 animate-scan-noise opacity-[0.07]" />
        </div>

        {/* Dense scanlines. */}
        <div className="scanlines absolute inset-0" />

        {/* Moving sweep with a brighter leading edge. */}
        <div className="absolute inset-x-0 top-0 h-1/4 animate-scan-band will-change-transform">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/[0.13]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-accent/40" />
        </div>

        {/* Occasional interference strips. */}
        <div className="absolute inset-0 overflow-hidden">
          <span className="absolute inset-x-0 top-[22%] h-[2px] animate-scan-glitch bg-accent/30 [animation-delay:-1s]" />
          <span className="absolute inset-x-0 top-[57%] h-[5px] animate-scan-glitch bg-accent/[0.14] [animation-delay:-4.5s]" />
          <span className="absolute inset-x-0 top-[81%] h-px animate-scan-glitch bg-accent/40 [animation-delay:-7s]" />
        </div>

        <span className="t-label absolute left-4 top-3.5 text-[9px] text-accent/70">IMG_001</span>
        <span className="t-label absolute bottom-3.5 right-4 text-[9px] text-dim">MONO / 100%</span>
      </div>

      {/* HUD marker over the chest area. Sits above every image effect, so it stays crisp; the
          frosted panel blurs only the pixels directly behind it. Static: it never intercepts input.
          Vertical offsets differ per layout because the portrait is cropped differently: full height
          on desktop (bottom-[17%]), shorter 4:3 frame when stacked (max-lg), and clear of the
          MONO/100% corner label on phones (max-sm). Font size is min(19px, 6.3% of frame width) so the
          label always fits on one line. */}
      {overlayLabel && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[17%] flex justify-center px-3 max-lg:bottom-[9%] max-sm:bottom-[13%]">
          <p className="frame-corners relative max-w-full whitespace-nowrap rounded-[3px] border border-accent/20 bg-black/50 px-3.5 py-2 text-[clamp(12px,6.3cqw,19px)] font-extrabold uppercase leading-none tracking-[0.12em] text-accent backdrop-blur-[6px] [--corner-inset:-1px] [--corner-size:5px] min-[380px]:px-4">
            {overlayLabel}
          </p>
        </div>
      )}
    </div>
  );
}

function Placeholder() {
  return (
    <div className="dot-grid absolute inset-0 flex flex-col items-center justify-center gap-5">
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="w-[46%] max-w-[190px] text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <circle cx="100" cy="100" r="76" opacity="0.35" />
        <circle cx="100" cy="100" r="44" opacity="0.5" strokeDasharray="2 5" />
        <circle cx="100" cy="100" r="3" fill="currentColor" stroke="none" />
        <path d="M100 8v62M100 130v62M8 100h62M130 100h62" opacity="0.55" />
        <path d="M100 22v6M100 172v6M22 100h6M172 100h6" opacity="0.35" />
      </svg>
      <div className="text-center">
        <p className="t-label text-accent">[ IMAGE_PENDING ]</p>
        <p className="t-label mt-2.5 text-[9px] text-dim">public/images/profile.jpg</p>
      </div>
    </div>
  );
}
