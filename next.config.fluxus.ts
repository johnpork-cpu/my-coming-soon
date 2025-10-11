import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // Configure for subdomain hosting
  assetPrefix: process.env.NODE_ENV === 'production' ? '' : '',
  basePath: '',
  trailingSlash: true,
  // Ensure CSS is properly exported
  experimental: {
    optimizeCss: true,
  },
};

export default nextConfig;
