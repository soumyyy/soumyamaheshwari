import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.29.30"],
  async redirects() {
    return [{ source: "/work/imagenerve", destination: "/work/kin", permanent: true }];
  },
};

export default nextConfig;
