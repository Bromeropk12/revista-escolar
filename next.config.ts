import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Excluir whatsapp-web.js del bundle del cliente
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        child_process: false,
        readline: false,
      };
    }
    return config;
  },
  experimental: {
    serverComponentsExternalPackages: ['whatsapp-web.js', 'puppeteer', 'qrcode-terminal'],
  },
};

export default nextConfig;
