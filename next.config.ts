import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@react-pdf/renderer'],
  async redirects() {
    return [
      // nomnom was retired on 21 Dec 2026; its case study now lives on the Tempo page.
      { source: '/projects/nomnom', destination: '/projects/tempo#nomnom', permanent: true },
    ];
  },
};

export default nextConfig;
