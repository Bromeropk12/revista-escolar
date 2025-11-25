import { motion } from 'framer-motion'
import { FadeIn, ArticleSkeletonGrid } from '@/components/animations'
import { useDeviceType } from '@/hooks/useDeviceType'

interface HomeLoadingStatesProps {
  variant?: 'full' | 'header' | 'hero' | 'search' | 'articles'
}

/**
 * Componente unificado para estados de carga
 * Adaptable a diferentes dispositivos y contextos
 */
export function HomeLoadingStates({ variant = 'full' }: HomeLoadingStatesProps) {
  const { isMobile, prefersReducedMotion } = useDeviceType()

  if (variant === 'full') {
    return (
      <div className="min-h-screen bg-white">
        {/* Header skeleton durante carga */}
        <FadeIn>
          <header className="bg-white border-b-4 border-black shadow-lg">
            <div className={`max-w-7xl mx-auto ${isMobile ? 'px-3' : 'px-4 sm:px-6 lg:px-8'}`}>
              <div className="flex justify-between items-center py-4">
                <div className="flex items-center space-x-8">
                  <div className={`bg-gray-300 rounded-lg animate-pulse ${isMobile ? 'w-20 h-20' : 'w-24 h-24'}`}></div>
                  <div className="border-l-2 border-gray-300 pl-8 space-y-2">
                    <div className="bg-gray-300 h-8 w-64 animate-pulse rounded"></div>
                    <div className="bg-gray-300 h-6 w-48 animate-pulse rounded"></div>
                    <div className="bg-gray-300 h-4 w-32 animate-pulse rounded"></div>
                  </div>
                </div>
                <div className="bg-gray-300 px-6 py-3 rounded w-32 h-12 animate-pulse"></div>
              </div>
            </div>
          </header>
        </FadeIn>

        <main className={`max-w-7xl mx-auto ${isMobile ? 'py-4 px-3' : 'py-8 sm:px-6 lg:px-8'}`}>
          {/* Hero skeleton */}
          <FadeIn delay={prefersReducedMotion || isMobile ? 0 : 0.2}>
            <div className={`bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white mb-16 rounded-2xl overflow-hidden shadow-2xl animate-pulse ${isMobile ? 'min-h-[60vh]' : 'h-[85vh] md:h-[95vh]'}`}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`text-white ${isMobile ? 'text-lg px-4' : 'text-2xl'} text-center`}>Cargando...</div>
              </div>
            </div>
          </FadeIn>

          {/* Search skeleton */}
          <FadeIn delay={prefersReducedMotion || isMobile ? 0 : 0.4}>
            <div className="mb-12 text-center">
              <div className={`max-w-lg mx-auto mb-8`}>
                <div className={`bg-gray-300 rounded-lg animate-pulse ${isMobile ? 'h-12' : 'h-16'}`}></div>
              </div>
              <div className="bg-gray-300 h-8 w-64 mx-auto mb-6 animate-pulse rounded"></div>
              <div className="flex flex-wrap justify-center gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-gray-300 h-12 w-32 animate-pulse rounded"></div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Articles skeleton */}
          <ArticleSkeletonGrid />
        </main>
      </div>
    )
  }

  if (variant === 'articles') {
    return <ArticleSkeletonGrid />
  }

  return null
}

/**
 * Skeleton específico para header
 */
export function HeaderSkeleton() {
  const { isMobile } = useDeviceType()

  return (
    <FadeIn>
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className={`max-w-7xl mx-auto ${isMobile ? 'px-3' : 'px-4 sm:px-6 lg:px-8'}`}>
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <div className={`bg-gray-300 rounded-lg animate-pulse ${isMobile ? 'w-20 h-20' : 'w-24 h-24'}`}></div>
              <div className="border-l-2 border-gray-300 pl-8 space-y-2">
                <div className="bg-gray-300 h-8 w-64 animate-pulse rounded"></div>
                <div className="bg-gray-300 h-6 w-48 animate-pulse rounded"></div>
                <div className="bg-gray-300 h-4 w-32 animate-pulse rounded"></div>
              </div>
            </div>
            <div className="bg-gray-300 px-6 py-3 rounded w-32 h-12 animate-pulse"></div>
          </div>
        </div>
      </header>
    </FadeIn>
  )
}

/**
 * Skeleton específico para hero section
 */
export function HeroSkeleton() {
  const { isMobile, prefersReducedMotion } = useDeviceType()

  return (
    <FadeIn delay={prefersReducedMotion || isMobile ? 0 : 0.2}>
      <div className={`relative mb-8 sm:mb-12 md:mb-16 lg:mb-20 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl md:shadow-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-black animate-pulse ${isMobile ? 'min-h-[60vh]' : 'h-[85vh] md:h-[95vh]'}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`text-white ${isMobile ? 'text-lg px-4' : 'text-2xl'} text-center`}>Cargando...</div>
        </div>
      </div>
    </FadeIn>
  )
}