import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimizaciones para reducir memoria y mejorar performance
  compress: true,
  poweredByHeader: false,

  // Optimización de imágenes
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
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
