import { useCallback } from 'react'

interface ErrorHandlerOptions {
  showToast?: boolean
  logError?: boolean
  fallbackMessage?: string
}

export function useErrorHandler() {
  const handleError = useCallback((
    error: unknown,
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      showToast = true,
      logError = true,
      fallbackMessage = 'Ha ocurrido un error inesperado'
    } = options

    // Log del error si está habilitado
    if (logError) {
      console.error('Error handled:', error)
    }

    // Determinar el mensaje de error
    let message = fallbackMessage

    if (error instanceof Error) {
      message = error.message
    } else if (typeof error === 'string') {
      message = error
    } else if (error && typeof error === 'object' && 'message' in error) {
      message = (error as any).message
    }

    // Aquí podrías integrar con un sistema de notificaciones global
    if (showToast) {
      // Por ahora usamos console.warn, pero podrías integrar con un toast system
      console.warn('Error notification:', message)
    }

    return message
  }, [])

  const handleApiError = useCallback((
    error: unknown,
    context: string = 'API Error'
  ) => {
    console.error(`${context}:`, error)

    if (error && typeof error === 'object' && 'status' in error) {
      const apiError = error as any

      switch (apiError.status) {
        case 400:
          return 'Datos inválidos. Verifica la información e intenta de nuevo.'
        case 401:
          return 'No tienes permisos para realizar esta acción.'
        case 403:
          return 'Acceso denegado.'
        case 404:
          return 'Recurso no encontrado.'
        case 429:
          return 'Demasiadas solicitudes. Inténtalo más tarde.'
        case 500:
          return 'Error interno del servidor. Inténtalo de nuevo.'
        default:
          return apiError.message || 'Error desconocido del servidor.'
      }
    }

    return handleError(error, { fallbackMessage: 'Error de conexión' })
  }, [handleError])

  return {
    handleError,
    handleApiError
  }
}