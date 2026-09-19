import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SystemBackground } from "@/components/SystemBackground";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ke Zhang — Software Developer",
  description:
    "Personal developer profile of Ke Zhang: backend, AI-enabled applications and full-stack software.",
  openGraph: {
    title: "Ke Zhang — Software Developer",
    description: "Backend · AI · Full-stack.",
    type: "profile",
  },
};

export const viewport: Viewport = {
  themeColor: "#050606",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {/* Without JS the boot screen can never finish: hide it and reveal the profile. */}
        <noscript>
          <style>{`.boot-root{display:none!important}[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <SystemBackground />
        {children}
      </body>
    </html>
  );
}
