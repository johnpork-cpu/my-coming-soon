/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use basePath only for production export, not for development
  basePath: process.env.NODE_ENV === 'production' ? '/quantgpt' : '',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  reactStrictMode: true,
  // Only use 'export' output for production builds
  ...(process.env.NEXT_PUBLIC_EXPORT === 'true' && { output: 'export', distDir: 'out' }),
};

module.exports = nextConfig;

