import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['yahoo-finance2', 'cheerio', 'node-cache'],
  experimental: {},
  devIndicators: false,
};

export default nextConfig;
