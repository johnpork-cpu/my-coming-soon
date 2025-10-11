/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Disable static optimization for better compatibility
  experimental: {
    optimizeCss: false,
  },
}

module.exports = nextConfig
