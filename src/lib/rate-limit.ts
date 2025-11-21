import { Ratelimit } from '@upstash/ratelimit'
import { getRedis } from './redis'

// Rate limiters con inicialización lazy
let loginRateLimitInstance: Ratelimit | null = null
let registerRateLimitInstance: Ratelimit | null = null
let passwordChangeRateLimitInstance: Ratelimit | null = null
let apiRateLimitInstance: Ratelimit | null = null

// Rate limiting para login - 5 intentos por minuto
export const getLoginRateLimit = (): Ratelimit | null => {
  if (!loginRateLimitInstance) {
    const redis = getRedis()
    if (!redis) return null
    loginRateLimitInstance = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, '1 m'),
      analytics: true,
      prefix: 'ratelimit:login',
    })
  }
  return loginRateLimitInstance
}

// Rate limiting para registro - 3 intentos por minuto
export const getRegisterRateLimit = (): Ratelimit | null => {
  if (!registerRateLimitInstance) {
    const redis = getRedis()
    if (!redis) return null
    registerRateLimitInstance = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(3, '1 m'),
      analytics: true,
      prefix: 'ratelimit:register',
    })
  }
  return registerRateLimitInstance
}

// Rate limiting para cambio de contraseña - 3 intentos por hora
export const getPasswordChangeRateLimit = (): Ratelimit | null => {
  if (!passwordChangeRateLimitInstance) {
    const redis = getRedis()
    if (!redis) return null
    passwordChangeRateLimitInstance = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(3, '1 h'),
      analytics: true,
      prefix: 'ratelimit:password-change',
    })
  }
  return passwordChangeRateLimitInstance
}

// Rate limiting general para API - 100 peticiones por minuto
export const getApiRateLimit = (): Ratelimit | null => {
  if (!apiRateLimitInstance) {
    const redis = getRedis()
    if (!redis) return null
    apiRateLimitInstance = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(100, '1 m'),
      analytics: true,
      prefix: 'ratelimit:api',
    })
  }
  return apiRateLimitInstance
}

// Para compatibilidad con código existente
export const loginRateLimit = getLoginRateLimit()
export const registerRateLimit = getRegisterRateLimit()
export const passwordChangeRateLimit = getPasswordChangeRateLimit()
export const apiRateLimit = getApiRateLimit()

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
  rateLimiter: Ratelimit | null,
  identifier: string,
  request: Request
): Promise<{ success: boolean; remaining: number; reset: Date }> {
  if (!rateLimiter) {
    // Si no hay rate limiter (Redis no disponible), permitir todas las peticiones
    return {
      success: true,
      remaining: 999,
      reset: new Date(Date.now() + 60000),
    }
  }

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