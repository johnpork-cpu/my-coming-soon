import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configured for Vercel deployment with full SSR support
  // No static export - enables API routes and database connectivity
  images: {
    unoptimized: true,
  },
  // Optional: Add trailing slash if needed
  trailingSlash: true,
};

export default nextConfig;