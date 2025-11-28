'use client'

import React from 'react'
import Image from 'next/image'
import { useOptimizedImage } from '@/hooks/useOptimizedImage'

interface OptimizedImageProps {
  src: string
  alt: string
  priority?: boolean
  quality?: number
  sizes?: string
  className?: string
  onLoad?: () => void
  onError?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void
  width?: number
  height?: number
  fill?: boolean
  style?: React.CSSProperties
}

export default function OptimizedImage({
  src,
  alt,
  priority = false,
  quality,
  sizes,
  className,
  onLoad,
  onError,
  width,
  height,
  fill = false,
  style,
  ...props
}: OptimizedImageProps) {
  const optimized = useOptimizedImage({
    src,
    alt,
    priority,
    quality,
    sizes,
    className,
    onLoad,
    onError
  })

  // Placeholder mientras no se carga
  if (!optimized.shouldLoad) {
    return (
      <div
        ref={optimized.ref}
        className={`bg-gray-200 animate-pulse ${optimized.className}`}
        style={{
          aspectRatio: fill ? undefined : '16/9',
          width: fill ? '100%' : width,
          height: fill ? '100%' : height,
          ...style
        }}
        {...props}
      />
    )
  }

  // Usar Next.js Image con optimizaciones
  return (
    <Image
      src={optimized.src}
      alt={optimized.alt}
      width={width}
      height={height}
      fill={fill}
      priority={optimized.priority}
      quality={optimized.quality}
      sizes={optimized.sizes}
      className={optimized.className}
      loading={optimized.loading}
      onLoad={optimized.onLoad}
      onError={optimized.onError}
      style={style}
      {...props}
    />
  )
}