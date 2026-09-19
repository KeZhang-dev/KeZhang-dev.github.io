import { Biography } from "@/components/Biography";
import { Contact } from "@/components/Contact";
import { Message } from "@/components/Message";
import { DeveloperProfile } from "@/components/DeveloperProfile";
import { PerformanceData } from "@/components/PerformanceData";
import { Principles } from "@/components/Principles";
import { OpenSource } from "@/components/OpenSource";
import { SelectedProjects } from "@/components/SelectedProjects";
import { TechStack } from "@/components/TechStack";
import { SystemFooter } from "@/components/SystemFooter";
import { SystemNav } from "@/components/SystemNav";
import { SystemShell } from "@/components/SystemShell";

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
        <OpenSource className="mt-3" />
        <SelectedProjects className="mt-3" />
        <Contact className="mt-3" />
        <TechStack className="mt-3" />
        <Message className="mt-3" />
        <SystemFooter />
      </div>
    </SystemShell>
  );
}
