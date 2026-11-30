import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.GPANOSSO_TEST === "1" ? ".next-test" : ".next",
  ...(process.env.GPANOSSO_TEST === "1" && { devIndicators: false }),
};

export default nextConfig;
