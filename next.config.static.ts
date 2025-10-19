import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configured for IONOS static deployment
  output: 'export',
  distDir: 'out',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Exclude API routes and dynamic pages for static export
  webpack: (config, { isServer }) => {
    // Exclude API routes from static build
    config.module.rules.push({
      test: /\.(tsx?|jsx?)$/,
      include: /\/api\//,
      use: 'ignore-loader'
    });
    
    // Exclude fluxus pages that require API routes
    config.module.rules.push({
      test: /\.(tsx?|jsx?)$/,
      include: /\/fluxus\//,
      use: 'ignore-loader'
    });
    
    // Exclude AI page that has dynamic features
    config.module.rules.push({
      test: /\.(tsx?|jsx?)$/,
      include: /\/ai\//,
      use: 'ignore-loader'
    });
    
    // Exclude quantgpt directories
    config.module.rules.push({
      test: /\.(tsx?|jsx?)$/,
      include: /quantgpt-(frontend|api)/,
      use: 'ignore-loader'
    });
    
    return config;
  },
};

export default nextConfig;
