import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90 keeps the thin lines in project covers sharp.
    qualities: [75, 90],
  },
};

export default nextConfig;
