import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configured for IONOS static deployment
  output: 'export',
  distDir: 'out',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;