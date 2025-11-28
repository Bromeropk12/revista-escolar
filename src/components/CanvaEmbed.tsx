'use client'

import { useState, useEffect, useRef, memo } from 'react'
import { useDeviceType } from '@/hooks/useDeviceType'
import { useCanvaEmbedCache } from '@/hooks/useOptimizedImage'

interface CanvaEmbedProps {
  htmlContent: string
  title: string
  isMobile: boolean
  priority?: boolean
  interactive?: boolean
}

/**
 * Componente optimizado para embeds de Canva con lazy loading inteligente
 * - Lazy loading con Intersection Observer (una vez visible, permanece visible)
 * - Cache inteligente para evitar recargas
 * - Animaciones desactivadas para mejor UX
 * - Placeholders optimizados para móvil y desktop mientras carga
 * - Estados de carga diferenciados por dispositivo
 */
const CanvaEmbed = memo(function CanvaEmbed({
  htmlContent,
  title,
  isMobile,
  priority = false,
  interactive = false
}: CanvaEmbedProps) {
  // Generar ID único para el cache basado en el contenido
  const embedId = useRef<string>(
    `canva_${btoa(htmlContent.substring(0, 100)).replace(/[^a-zA-Z0-9]/g, '').substring(0, 20)}`
  )

  const { cachedEmbed, saveToCache } = useCanvaEmbedCache(embedId.current)

  const [isVisible, setIsVisible] = useState(priority) // Si es priority, cargar inmediatamente
  const [isLoaded, setIsLoaded] = useState(!!cachedEmbed) // Si hay cache, marcar como cargado
  const [hasError, setHasError] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const { prefersReducedMotion } = useDeviceType()

  // Cache global para embeds ya procesados
  const processedHtmlRef = useRef<string | null>(cachedEmbed || null)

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

    // Corregir atributos conflictivos en iframes
    // Remover allowfullscreen ya que allow tiene precedencia
    processed = processed.replace(/allowfullscreen\s*=\s*["'][^"']*["']/gi, '')
    processed = processed.replace(/\s+allowfullscreen(?:\s*=?\s*["'][^"']*["'])?/gi, '')

    // Asegurar que el atributo allow tenga los permisos correctos
    processed = processed.replace(
      /allow\s*=\s*["']([^"']*)["']/gi,
      (match, permissions) => {
        // Si ya incluye fullscreen, mantenerlo; si no, agregarlo
        if (!permissions.includes('fullscreen')) {
          return `allow="${permissions} fullscreen"`
        }
        return match
      }
    )

    // Si no hay atributo allow, agregarlo con fullscreen
    if (!processed.includes('allow=')) {
      processed = processed.replace(
        /<iframe([^>]*)>/gi,
        '<iframe$1 allow="fullscreen">'
      )
    }

    // Cache el resultado
    processedHtmlRef.current = processed

    // Guardar en cache persistente
    saveToCache(processed)

    return processed
  }

  // Intersection Observer para lazy loading - Una vez visible, permanece visible
  useEffect(() => {
    if (priority || isVisible || !containerRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true)
            // Desconectar el observer una vez que se active
            observer.disconnect()
          }
        })
      },
      {
        rootMargin: isMobile ? '50px' : '100px', // Cargar antes en móviles
        threshold: 0.1
      }
    )

    observer.observe(containerRef.current)
    observerRef.current = observer

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [priority, isVisible, isMobile])

  // Manejar carga del embed
  useEffect(() => {
    if (!isVisible || isLoaded) return

    const timer = setTimeout(() => {
      setIsLoaded(true)
    }, isMobile ? 100 : 50) // Delay mínimo para mejor UX

    return () => clearTimeout(timer)
  }, [isVisible, isLoaded, isMobile])

  // Detectar errores en imágenes dentro del embed
  useEffect(() => {
    if (!isLoaded) return

    const container = document.querySelector('.canva-preview-container')
    if (!container) return

    const images = container.querySelectorAll('img')
    images.forEach((img) => {
      img.addEventListener('error', () => {
        console.warn('Canva image failed to load:', img.src)
        // Reemplazar imagen fallida con placeholder
        img.src = 'data:image/svg+xml;base64,' + btoa(`
          <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="300" fill="#f3f4f6"/>
            <text x="200" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#6b7280">
              Vista previa no disponible
            </text>
            <text x="200" y="165" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#9ca3af">
              El contenido de Canva ha expirado
            </text>
          </svg>
        `)
        img.style.objectFit = 'contain'
      })
    })
  }, [isLoaded])

  // Placeholder optimizado mientras carga o no es visible
  if (!isVisible || !isLoaded || hasError) {
    return (
      <div
        ref={containerRef}
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${
          isMobile
            ? 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
            : 'bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 border border-gray-200 rounded-lg'
        }`}
      >
        {/* Patrón de fondo sutil */}
        <div className="absolute inset-0 opacity-10">
          <div className={`absolute top-4 left-4 ${isMobile ? 'w-8 h-8' : 'w-12 h-12'} border-2 border-blue-300 rounded`}></div>
          <div className={`absolute top-8 right-8 ${isMobile ? 'w-6 h-6' : 'w-10 h-10'} border-2 border-purple-300 rounded-full`}></div>
          <div className={`absolute bottom-6 left-6 ${isMobile ? 'w-4 h-4' : 'w-6 h-6'} bg-indigo-300 rounded`}></div>
        </div>

        <div className={`text-center ${isMobile ? 'p-4' : 'p-6'} relative z-10`}>
          {hasError ? (
            // Estado de error
            <div className="space-y-3">
              <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16'} bg-red-100 rounded-lg flex items-center justify-center mx-auto`}>
                <svg className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} text-red-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <p className={`${isMobile ? 'text-xs' : 'text-sm'} font-bold text-red-700`}>Error al cargar</p>
              <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-red-500`}>Haz clic para reintentar</p>
            </div>
          ) : (
            // Estado de carga
            <div className="space-y-4">
              <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16'} bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto shadow-lg`}>
                <svg className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} text-white ${prefersReducedMotion ? '' : 'animate-pulse'}`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <div className="space-y-2">
                <p className={`${isMobile ? 'text-sm' : 'text-lg'} font-bold text-gray-700`}>
                  {isVisible ? 'Cargando preview' : 'Preview disponible'}
                </p>
                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500`}>Portafolio Canva</p>
                {!isVisible && (
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-blue-600 font-medium`}>
                    Se cargará al hacer scroll
                  </p>
                )}
              </div>
              {/* Barra de progreso sutil */}
              <div className={`${isMobile ? 'w-20' : 'w-32'} h-1 bg-gray-200 rounded-full mx-auto overflow-hidden`}>
                <div className={`h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full ${prefersReducedMotion ? '' : 'animate-pulse'}`}></div>
              </div>
            </div>
          )}
        </div>

        {/* Overlay con título */}
        <div className={`absolute bottom-0 left-0 right-0 ${isMobile ? 'bg-gradient-to-t from-black/60 to-transparent p-3' : 'bg-gradient-to-t from-gray-800/80 to-transparent p-4'}`}>
          <p className={`${isMobile ? 'text-white text-xs' : 'text-white text-sm'} font-bold truncate`}>{title}</p>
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
          className={interactive ? "" : "pointer-events-none"}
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