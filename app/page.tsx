import { SystemFooter } from "@/components/layout/SystemFooter";
import { SystemNav } from "@/components/layout/SystemNav";
import { SystemShell } from "@/components/layout/SystemShell";
import { Biography } from "@/components/sections/Biography";
import { Contact } from "@/components/sections/Contact";
import { DeveloperProfile } from "@/components/sections/DeveloperProfile";
import { Message } from "@/components/sections/Message";
import { OpenSource } from "@/components/sections/OpenSource";
import { PerformanceData } from "@/components/sections/PerformanceData";
import { Principles } from "@/components/sections/Principles";
import { SelectedProjects } from "@/components/sections/SelectedProjects";
import { TechStack } from "@/components/sections/TechStack";

/**
 * The single page. Section *order* is decided here; the section *numbers* (001-009) are fixed labels
 * used by headers and the top nav (data/navigation.ts), so reordering never needs renumbering.
 * Sections are server components; SystemShell (a client component) wraps them and reveals them once
 * the boot screen finishes.
 */
export default function Home() {
  return (
    <SystemShell>
      <div className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col px-3 py-3 sm:px-6 sm:py-5">
        <SystemNav />
        <main className="frame-corners grid flex-1 border border-line bg-panel/70 lg:grid-cols-[33fr_67fr]">
          <DeveloperProfile className="border-b border-line lg:border-b-0 lg:border-r" />
          <div className="flex min-w-0 flex-col divide-y divide-line">
            <Biography />
            <Principles />
            <PerformanceData />
          </div>
        </main>
        <Contact className="mt-3" />
        <OpenSource className="mt-3" />
        <SelectedProjects className="mt-3" />
        <TechStack className="mt-3" />
        <Message className="mt-3" />
        <SystemFooter />
      </div>
    </SystemShell>
  );
}
