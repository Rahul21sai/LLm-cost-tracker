/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // better-sqlite3 is a native Node module; exclude it from the browser bundle
  // and tell Next.js to treat it as an external in server components / API routes.
  serverExternalPackages: ["better-sqlite3"],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Prevent client bundles from trying to resolve Node-only modules
      config.resolve.fallback = { ...config.resolve.fallback, "better-sqlite3": false };
    }
    return config;
  },
};

module.exports = nextConfig;

// Made with Bob
