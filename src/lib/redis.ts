import { Redis } from '@upstash/redis'

let redisInstance: Redis | null = null

export const getRedis = (): Redis | null => {
  if (!redisInstance) {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      console.warn('Upstash Redis environment variables not found. Rate limiting will be disabled in development.')
      return null
    }

    redisInstance = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  }

  return redisInstance
}

// Para compatibilidad con código existente
export const redis = getRedis()