import { Ratelimit } from '@upstash/ratelimit'
import { redis } from './redis'

// Rate limiting para login - 5 intentos por minuto
export const loginRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  analytics: true,
  prefix: 'ratelimit:login',
})

// Rate limiting para registro - 3 intentos por minuto
export const registerRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 m'),
  analytics: true,
  prefix: 'ratelimit:register',
})

// Rate limiting para cambio de contraseña - 3 intentos por hora
export const passwordChangeRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'),
  analytics: true,
  prefix: 'ratelimit:password-change',
})

// Rate limiting general para API - 100 peticiones por minuto
export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, '1 m'),
  analytics: true,
  prefix: 'ratelimit:api',
})

// Función helper para obtener IP del cliente
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const clientIP = request.headers.get('x-client-ip')

  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  if (clientIP) {
    return clientIP
  }

  // Fallback para desarrollo local
  return '127.0.0.1'
}

// Función helper para aplicar rate limiting
export async function checkRateLimit(
  rateLimiter: Ratelimit,
  identifier: string,
  request: Request
): Promise<{ success: boolean; remaining: number; reset: Date }> {
  try {
    const result = await rateLimiter.limit(identifier)

    return {
      success: result.success,
      remaining: result.remaining,
      reset: new Date(result.reset),
    }
  } catch (error) {
    console.error('Rate limit error:', error)
    // En caso de error, permitir la petición pero loggear
    return {
      success: true,
      remaining: 999,
      reset: new Date(Date.now() + 60000),
    }
  }
}