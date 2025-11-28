import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimizaciones para reducir memoria y mejorar performance
  compress: true,
  poweredByHeader: false,

  // Optimización de imágenes mejorada
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 31536000, // 1 año para imágenes optimizadas
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Configuración específica para imágenes de Canva
    qualities: [75, 80, 85, 90, 95],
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
      {
        protocol: 'https',
        hostname: 'media.canva.com',
        pathname: '/v2/image-resize/**',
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

  // Headers de seguridad, cache y optimización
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
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      // Cache agresivo para assets estáticos
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache para imágenes optimizadas
      {
        source: '/_next/image(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=86400',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
