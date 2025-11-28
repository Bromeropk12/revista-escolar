'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useDeviceType } from './useDeviceType'

interface OptimizedImageOptions {
  src: string
  alt: string
  priority?: boolean
  quality?: number
  sizes?: string
  className?: string
  onLoad?: () => void
  onError?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void
}

interface OptimizedImageReturn {
  src: string
  alt: string
  priority: boolean
  quality: number
  sizes: string
  className: string
  loading: 'lazy' | 'eager'
  isVisible: boolean
  shouldLoad: boolean
  onLoad: () => void
  onError: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void
  ref: React.RefObject<HTMLDivElement | null>
}

export function useOptimizedImage(options: OptimizedImageOptions): OptimizedImageReturn {
  const { isMobile, prefersReducedMotion } = useDeviceType()
  const [isVisible, setIsVisible] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Configuración de calidad basada en dispositivo
  const quality = options.quality || (isMobile ? 75 : 90)

  // Configuración de sizes por defecto si no se proporciona
  const defaultSizes = isMobile
    ? "(max-width: 768px) 100vw, 50vw"
    : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"

  const sizes = options.sizes || defaultSizes

  // Lazy loading agresivo: solo cargar cuando sea visible
  const shouldLoad = options.priority || isVisible

  // Intersection Observer para lazy loading agresivo
  useEffect(() => {
    const element = ref.current
    if (!element || options.priority) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      {
        rootMargin: '50px', // Cargar 50px antes de que sea visible
        threshold: 0.1
      }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [options.priority])

  // Handlers
  const handleLoad = useCallback(() => {
    setHasLoaded(true)
    options.onLoad?.()
  }, [options.onLoad])

  const handleError = useCallback((event: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.error('Error loading optimized image:', options.src)
    options.onError?.(event)
  }, [options.src, options.onError])

  // Determinar loading strategy
  const loading: 'lazy' | 'eager' = options.priority ? 'eager' : 'lazy'

  return {
    src: options.src,
    alt: options.alt,
    priority: options.priority || false,
    quality,
    sizes,
    className: options.className || '',
    loading,
    isVisible,
    shouldLoad,
    onLoad: handleLoad,
    onError: handleError,
    ref
  }
}

// Hook para generar URLs optimizadas (puede extenderse para WebP conversion)
export function useImageOptimization(src: string, format: 'webp' | 'auto' = 'auto') {
  const [optimizedSrc, setOptimizedSrc] = useState(src)

  useEffect(() => {
    if (format === 'webp' && !src.includes('.webp')) {
      // Forzar conversión a WebP si es necesario
      // Next.js lo hace automáticamente, pero podemos agregar lógica adicional aquí
      setOptimizedSrc(src)
    } else {
      setOptimizedSrc(src)
    }
  }, [src, format])

  return optimizedSrc
}

// Hook para cache de embeds de Canva
export function useCanvaEmbedCache(embedId: string) {
  const [cachedEmbed, setCachedEmbed] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const cacheKey = `canva_embed_${embedId}`
      const cached = localStorage.getItem(cacheKey)

      if (cached) {
        const { html, timestamp } = JSON.parse(cached)
        const isExpired = Date.now() - timestamp > 24 * 60 * 60 * 1000 // 24 horas

        if (!isExpired) {
          setCachedEmbed(html)
          return
        } else {
          // Remover cache expirado
          localStorage.removeItem(cacheKey)
        }
      }
    } catch (error) {
      console.warn('Error reading Canva embed cache:', error)
    }
  }, [embedId])

  const saveToCache = useCallback((html: string) => {
    if (typeof window === 'undefined') return

    try {
      const cacheKey = `canva_embed_${embedId}`
      const cacheData = {
        html,
        timestamp: Date.now()
      }
      localStorage.setItem(cacheKey, JSON.stringify(cacheData))
    } catch (error) {
      console.warn('Error saving Canva embed to cache:', error)
    }
  }, [embedId])

  return { cachedEmbed, saveToCache, isLoading, setIsLoading }
}