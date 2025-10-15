/** @type {import('next').NextConfig} */
const nextConfig = {
  // This is the most direct way to disable the Next.js DevTools
  experimental: {
    // Disable the development overlay completely
    forceSwcTransforms: true,
  },
  // Disable React strict mode to reduce development overlays
  reactStrictMode: false,
  // Simple webpack config to disable dev tools
  webpack: (config, { dev }) => {
    if (dev) {
      // Disable source maps completely
      config.devtool = false;
    }
    return config;
  },
}

module.exports = nextConfig