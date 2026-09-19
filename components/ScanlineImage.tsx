import Image from "next/image";
import { cn } from "@/lib/cn";

interface ScanlineImageProps {
  /** Path under /public. Omit to render the placeholder frame. */
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Technical image frame: monochrome image, scanlines, faint green overlay and
 * thin green border. Fills its parent's size — size it via `className`.
 */
export function ScanlineImage({ src, alt, className }: ScanlineImageProps) {
  return (
    <div
      className={cn(
        "frame-corners relative isolate overflow-hidden border border-accent/50 bg-[#040505] [--corner-inset:6px]",
        className,
      )}
    >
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

      {/* Overlays: tint, vignette, scanlines, slow scan band. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-accent/[0.06]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(0_0_0/0.6)_100%)]" />
        <div className="scanlines absolute inset-0" />
        <div className="absolute inset-x-0 top-0 h-1/3 animate-scan-band bg-gradient-to-b from-transparent via-accent/[0.07] to-transparent will-change-transform" />
        <span className="t-label absolute left-4 top-3.5 text-[9px] text-accent/70">IMG_001</span>
        <span className="t-label absolute bottom-3.5 right-4 text-[9px] text-dim">MONO / 100%</span>
      </div>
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
