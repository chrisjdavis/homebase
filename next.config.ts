import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    PORT: process.env.PORT || "3000",
  },
  // Enable Turbopack
  turbopack: {
    rules: {
      // Add any custom rules if needed
    }
  },
};

export default nextConfig; 