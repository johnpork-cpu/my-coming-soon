import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configured for IONOS static deployment - minimal version
  output: 'export',
  distDir: 'out',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Only include specific pages for static export
  async rewrites() {
    return [
      // Redirect all API routes to 404 for static export
      {
        source: '/api/:path*',
        destination: '/404',
      },
      // Redirect fluxus routes to 404 for static export
      {
        source: '/fluxus/:path*',
        destination: '/404',
      },
      // Redirect AI route to 404 for static export
      {
        source: '/ai/:path*',
        destination: '/404',
      },
    ];
  },
};

export default nextConfig;
