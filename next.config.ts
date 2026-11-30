import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
};
export default nextConfig;
