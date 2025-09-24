import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimizaciones para reducir memoria y mejorar performance
  compress: true,
  poweredByHeader: false,

  // Optimización de imágenes
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'ejuuojqpnkgqudeblasz.supabase.co',
      },
    ],
  },

  // Optimización de build
  experimental: {
    optimizePackageImports: ['@supabase/supabase-js'],
  },


  // Deshabilitar ESLint en build para optimización (temporal)
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Headers de seguridad y cache
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
