import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configuración básica para whatsapp-web.js
  serverExternalPackages: ['whatsapp-web.js', 'puppeteer', 'qrcode-terminal'],
};

export default nextConfig;
