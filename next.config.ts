/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    esmExternals: true, // Ensure CommonJS compatibility
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.mjs$/,
      include: /node_modules/,
      type: "javascript/auto",
    });
    return config;
  },
};

module.exports = nextConfig;
