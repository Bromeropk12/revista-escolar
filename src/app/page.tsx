'use client'

import { lazy, Suspense } from 'react'
import { useDeviceType } from '@/hooks/useDeviceType'

// Lazy load components por dispositivo para optimizar bundle splitting
const HomePageDesktop = lazy(() => import('@/components/home/desktop/HomePageDesktop'))
const HomePageMobile = lazy(() => import('@/components/home/mobile/HomePageMobile'))

/**
 * Componente wrapper que elige la versión apropiada de la página principal
 * basado en el tipo de dispositivo del usuario.
 *
 * Esta arquitectura permite:
 * - Bundle splitting por dispositivo
 * - Optimizaciones específicas por plataforma
 * - Mejor mantenibilidad y separación de responsabilidades
 * - Performance óptima en cada dispositivo
 */
export default function HomePage() {
  const { isMobile } = useDeviceType()

  return (
    <Suspense fallback={<div className="min-h-screen bg-white animate-pulse" />}>
      {isMobile ? <HomePageMobile /> : <HomePageDesktop />}
    </Suspense>
  )
}
