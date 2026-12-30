import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static site: `next build` writes plain HTML/CSS/JS to out/, which GitHub Pages serves as is.
  output: "export",
  // The default image optimizer needs a server, so images are served as they are in public/.
  images: { unoptimized: true },
  // Hides the dev-only "N" route indicator. Compile/runtime errors are still shown.
  devIndicators: false,
};

export default nextConfig;
