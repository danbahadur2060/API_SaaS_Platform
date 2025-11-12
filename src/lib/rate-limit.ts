import { redis } from './redis'
import { NextRequest, NextResponse } from 'next/server'

interface RateLimitConfig {
  interval: number // Time window in seconds
  maxRequests: number // Max requests per interval
}

const RATE_LIMIT_CONFIGS: Record<string, RateLimitConfig> = {
  FREE: { interval: 3600, maxRequests: 100 }, // 100 per hour
  STARTER: { interval: 3600, maxRequests: 1000 }, // 1000 per hour
  PRO: { interval: 3600, maxRequests: 10000 }, // 10k per hour
  ENTERPRISE: { interval: 3600, maxRequests: 100000 }, // 100k per hour
}

export class RateLimiter {
  private config: RateLimitConfig

  constructor(config: RateLimitConfig) {
    this.config = config
  }

  async checkLimit(identifier: string): Promise<{
    allowed: boolean
    remaining: number
    resetAt: Date
  }> {
    const key = `ratelimit:${identifier}`
    const now = Date.now()
    const windowStart = now - this.config.interval * 1000

    try {
      // Use Redis sorted set for sliding window rate limiting
      const pipeline = redis.pipeline()
      
      // Remove old entries
      pipeline.zremrangebyscore(key, 0, windowStart)
      
      // Count current requests
      pipeline.zcard(key)
      
      // Add current request
      pipeline.zadd(key, now, `${now}`)
      
      // Set expiry
      pipeline.expire(key, this.config.interval)

      const results = await pipeline.exec()
      
      if (!results) {
        throw new Error('Redis pipeline failed')
      }

      const count = results[1][1] as number
      const allowed = count < this.config.maxRequests
      const remaining = Math.max(0, this.config.maxRequests - count - 1)
      const resetAt = new Date(now + this.config.interval * 1000)

      return {
        allowed,
        remaining,
        resetAt,
      }
    } catch (error) {
      console.error('Rate limit error:', error)
      // Fail open in case of Redis errors
      return {
        allowed: true,
        remaining: this.config.maxRequests,
        resetAt: new Date(now + this.config.interval * 1000),
      }
    }
  }
}

export function getRateLimiter(plan: string): RateLimiter {
  const config = RATE_LIMIT_CONFIGS[plan] || RATE_LIMIT_CONFIGS.FREE
  return new RateLimiter(config)
}

export async function withRateLimit(
  req: NextRequest,
  userId: string,
  plan: string
): Promise<NextResponse | null> {
  const limiter = getRateLimiter(plan)
  const result = await limiter.checkLimit(userId)

  if (!result.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        resetAt: result.resetAt.toISOString(),
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMIT_CONFIGS[plan].maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': result.resetAt.getTime().toString(),
        },
      }
    )
  }

  return null
}
