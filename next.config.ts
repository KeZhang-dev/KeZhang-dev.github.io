import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hides the dev-only "N" route indicator. Compile/runtime errors are still shown.
  devIndicators: false,
};

export default nextConfig;
