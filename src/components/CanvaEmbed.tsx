'use client'

import { useState, useEffect, useRef, memo } from 'react'
import { useDeviceType } from '@/hooks/useDeviceType'

interface CanvaEmbedProps {
  htmlContent: string
  title: string
  isMobile: boolean
  priority?: boolean
}

/**
 * Componente optimizado para embeds de Canva con lazy loading inteligente
 * - Lazy loading con Intersection Observer
 * - Cache inteligente para evitar recargas
 * - Animaciones desactivadas para mejor UX
 * - Placeholders optimizados mientras carga
 */
const CanvaEmbed = memo(function CanvaEmbed({
  htmlContent,
  title,
  isMobile,
  priority = false
}: CanvaEmbedProps) {
  const [isVisible, setIsVisible] = useState(priority) // Si es priority, cargar inmediatamente
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion } = useDeviceType()

  // Cache global para embeds ya procesados
  const processedHtmlRef = useRef<string | null>(null)

  // Procesar HTML para optimizar rendimiento
  const processHtml = (html: string): string => {
    if (processedHtmlRef.current) return processedHtmlRef.current

    let processed = html

    // Desactivar animaciones automáticas de Canva
    processed = processed.replace(
      /autoplay[^"'\s]*/g,
      'autoplay=false'
    )

    // Optimizar para móviles - reducir complejidad
    if (isMobile) {
      processed = processed.replace(
        /animation[^"'\s]*/g,
        'animation=false'
      )
    }

    // Cache el resultado
    processedHtmlRef.current = processed
    return processed
  }

  // Intersection Observer para lazy loading
  useEffect(() => {
    if (priority || !containerRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true)
          }
        })
      },
      {
        rootMargin: isMobile ? '50px' : '100px', // Cargar antes en móviles
        threshold: 0.1
      }
    )

    observer.observe(containerRef.current)

    return () => observer.disconnect()
  }, [priority, isVisible, isMobile])

  // Manejar carga del embed
  useEffect(() => {
    if (!isVisible || isLoaded) return

    const timer = setTimeout(() => {
      setIsLoaded(true)
    }, isMobile ? 100 : 50) // Delay mínimo para mejor UX

    return () => clearTimeout(timer)
  }, [isVisible, isLoaded, isMobile])

  // Placeholder optimizado mientras carga
  if (!isLoaded || hasError) {
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center overflow-hidden"
      >
        {/* Patrón de fondo sutil */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-8 h-8 border-2 border-blue-300 rounded"></div>
          <div className="absolute top-8 right-8 w-6 h-6 border-2 border-purple-300 rounded-full"></div>
          <div className="absolute bottom-6 left-6 w-4 h-4 bg-indigo-300 rounded"></div>
        </div>

        <div className="text-center p-4 relative z-10">
          {hasError ? (
            // Estado de error
            <div className="space-y-2">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <p className="text-xs font-bold text-red-700">Error al cargar</p>
              <p className="text-xs text-red-500">Toca para reintentar</p>
            </div>
          ) : (
            // Estado de carga
            <div className="space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto shadow-lg">
                <svg className="w-6 h-6 text-white animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-700">Cargando preview</p>
                <p className="text-xs text-gray-500">Portafolio Canva</p>
              </div>
              {/* Barra de progreso sutil */}
              <div className="w-20 h-1 bg-gray-200 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
              </div>
            </div>
          )}
        </div>

        {/* Overlay con título */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
          <p className="text-white text-xs font-bold truncate">{title}</p>
        </div>
      </div>
    )
  }

  // Embed cargado
  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      <div
        className={`canva-preview-container w-full h-full transform ${isMobile ? 'scale-[0.25] origin-top-left' : 'scale-[0.3] origin-top-left'}`}
        style={{ width: isMobile ? '400%' : '333%', height: isMobile ? '400%' : '333%' }}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: processHtml(htmlContent)
          }}
          className="pointer-events-none"
          onError={() => setHasError(true)}
        />
      </div>

      {/* Overlay informativo */}
      <div className={`absolute inset-0 bg-gradient-to-t ${isMobile ? 'from-black/70' : 'from-black/60 via-transparent to-transparent'} flex items-end p-3 ${isMobile ? '' : 'md:p-4'}`}>
        <div className="text-white">
          <p className={`font-bold ${isMobile ? 'text-xs' : 'text-sm'}`}>Portafolio Canva</p>
          <p className={`opacity-90 ${isMobile ? 'text-xs' : 'text-xs'}`}>Vista previa interactiva</p>
        </div>
      </div>
    </div>
  )
})

CanvaEmbed.displayName = 'CanvaEmbed'

export default CanvaEmbed