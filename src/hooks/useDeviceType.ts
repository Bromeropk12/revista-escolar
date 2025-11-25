import { useState, useEffect } from 'react'

export type ScreenSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type DeviceType = 'mobile' | 'tablet' | 'desktop'

export interface DeviceInfo {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  deviceType: DeviceType
  screenSize: ScreenSize
  prefersReducedMotion: boolean
  screenWidth: number
  screenHeight: number
  isTouchDevice: boolean
}

/**
 * Hook personalizado para detectar el tipo de dispositivo y características del usuario
 * Optimizado para performance con throttling de resize events
 */
export function useDeviceType(): DeviceInfo {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => {
    // Valores iniciales optimistas para SSR
    const isClient = typeof window !== 'undefined'
    const width = isClient ? window.innerWidth : 1024
    const height = isClient ? window.innerHeight : 768

    return {
      isMobile: width < 768,
      isTablet: width >= 768 && width < 1024,
      isDesktop: width >= 1024,
      deviceType: width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop',
      screenSize: getScreenSize(width),
      prefersReducedMotion: isClient ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
      screenWidth: width,
      screenHeight: height,
      isTouchDevice: isClient ? 'ontouchstart' in window || navigator.maxTouchPoints > 0 : false
    }
  })

  useEffect(() => {
    let timeoutId: NodeJS.Timeout

    const updateDeviceInfo = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0

      const isMobile = width < 768
      const isTablet = width >= 768 && width < 1024
      const isDesktop = width >= 1024

      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        deviceType: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
        screenSize: getScreenSize(width),
        prefersReducedMotion,
        screenWidth: width,
        screenHeight: height,
        isTouchDevice
      })
    }

    // Throttled resize handler para mejor performance
    const handleResize = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(updateDeviceInfo, 100)
    }

    // Listener para cambios de preferencias de movimiento reducido
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      setDeviceInfo(prev => ({
        ...prev,
        prefersReducedMotion: e.matches
      }))
    }

    // Event listeners
    window.addEventListener('resize', handleResize, { passive: true })
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', handleReducedMotionChange)

    // Cleanup
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('resize', handleResize)
      window.matchMedia('(prefers-reduced-motion: reduce)').removeEventListener('change', handleReducedMotionChange)
    }
  }, [])

  return deviceInfo
}

/**
 * Convierte ancho de pantalla a tamaño semántico
 */
function getScreenSize(width: number): ScreenSize {
  if (width < 640) return 'xs'
  if (width < 768) return 'sm'
  if (width < 1024) return 'md'
  if (width < 1280) return 'lg'
  return 'xl'
}

/**
 * Hook simplificado para casos donde solo necesitas saber si es móvil
 */
export function useIsMobile(): boolean {
  const { isMobile } = useDeviceType()
  return isMobile
}

/**
 * Hook para saber si debe usar animaciones reducidas
 */
export function useShouldReduceMotion(): boolean {
  const { prefersReducedMotion, isMobile } = useDeviceType()
  return prefersReducedMotion || isMobile
}