import { motion } from 'framer-motion'
import { useDeviceType } from '@/hooks/useDeviceType'

interface ErrorStateProps {
  error: Error
  onRetry?: () => void
  variant?: 'inline' | 'full'
}

/**
 * Componente para mostrar errores de manera consistente
 */
export function HomeErrorStates({ error, onRetry, variant = 'inline' }: ErrorStateProps) {
  const { isMobile } = useDeviceType()

  if (variant === 'full') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <ErrorCard error={error} onRetry={onRetry} />
      </div>
    )
  }

  return (
    <div className={`${isMobile ? 'mx-3' : 'mx-0'} mb-6 sm:mb-8`}>
      <ErrorCard error={error} onRetry={onRetry} />
    </div>
  )
}

/**
 * Tarjeta de error reutilizable
 */
function ErrorCard({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const { isMobile } = useDeviceType()

  return (
    <div className={`bg-red-50 border border-red-200 text-red-800 px-4 sm:px-6 py-4 rounded-xl ${isMobile ? 'mx-0' : 'mx-0'}`}>
      <div className="flex items-start space-x-3">
        <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold ${isMobile ? 'text-sm' : 'text-base'}`}>Error al cargar artículos</p>
          <p className={`text-red-600 mt-1 ${isMobile ? 'text-sm' : 'text-sm'}`}>{error.message || 'Error desconocido'}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className={`mt-3 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors ${isMobile ? 'text-sm min-h-[44px]' : 'text-sm'} touch-manipulation`}
            >
              Intentar nuevamente
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title?: string
  message?: string
  icon?: string
  action?: {
    label: string
    onClick: () => void
  }
}

/**
 * Componente para estados vacíos
 */
export function HomeEmptyStates({
  title = "No hay artículos disponibles en esta sección",
  message = "¡Explora otras secciones para descubrir más contenido!",
  icon,
  action
}: EmptyStateProps) {
  const { isMobile, prefersReducedMotion } = useDeviceType()

  return (
    <motion.div
      className={`text-center ${isMobile ? 'py-12' : 'py-16'}`}
      initial={prefersReducedMotion || isMobile ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion || isMobile ? { duration: 0.1 } : { duration: 0.6 }}
    >
      <div className={`bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 p-8 sm:p-10 md:p-12 max-w-lg mx-auto rounded-2xl sm:rounded-3xl shadow-lg md:shadow-xl`}>
        <motion.div
          animate={prefersReducedMotion || isMobile ? {} : { scale: [1, 1.05, 1] }}
          transition={prefersReducedMotion || isMobile ? {} : { duration: 2, repeat: Infinity }}
        >
          {icon ? (
            <div className={`${isMobile ? 'text-6xl' : 'text-7xl'} mb-4 sm:mb-6`}>{icon}</div>
          ) : (
            <svg className={`text-gray-400 mx-auto mb-4 sm:mb-6 ${isMobile ? 'w-16 h-16' : 'w-20 h-20'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          )}
        </motion.div>
        <p className={`text-gray-700 font-medium ${isMobile ? 'text-lg' : 'text-xl'}`}>
          {title}
        </p>
        <motion.p
          className={`text-gray-500 mt-3 sm:mt-4 ${isMobile ? 'text-sm' : 'text-base'}`}
          animate={prefersReducedMotion || isMobile ? {} : { opacity: [0.5, 1, 0.5] }}
          transition={prefersReducedMotion || isMobile ? {} : { duration: 2, repeat: Infinity }}
        >
          {message}
        </motion.p>
        {action && (
          <button
            onClick={action.onClick}
            className={`mt-6 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors ${isMobile ? 'text-sm min-h-[44px]' : 'text-base'} touch-manipulation`}
          >
            {action.label}
          </button>
        )}
      </div>
    </motion.div>
  )
}