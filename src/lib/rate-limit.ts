export type RateLimitOptions = {
  limit: number
  windowMs: number
}

export type RateLimitResult = {
  allowed: boolean
  remaining: number
  resetAt: number
  retryAfterSeconds: number
}

type MemoryBucket = {
  count: number
  resetAt: number
}

const MAX_MEMORY_ENTRIES = 5_000
const memoryStore = new Map<string, MemoryBucket>()

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim()
    if (first) return first.slice(0, 64)
  }

  const realIp =
    headers.get('x-real-ip') ??
    headers.get('cf-connecting-ip') ??
    headers.get('x-vercel-forwarded-for')

  if (realIp) {
    const trimmed = realIp.trim()
    if (trimmed) return trimmed.slice(0, 64)
  }

  return 'unknown'
}

function pruneMemoryStore(now: number): void {
  for (const [key, bucket] of memoryStore) {
    if (bucket.resetAt <= now) {
      memoryStore.delete(key)
    }
  }

  if (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    const overflow = memoryStore.size - MAX_MEMORY_ENTRIES + 1
    let removed = 0
    for (const key of memoryStore.keys()) {
      memoryStore.delete(key)
      removed += 1
      if (removed >= overflow) break
    }
  }
}

function checkMemoryRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now()
  const existing = memoryStore.get(key)

  if (!existing || existing.resetAt <= now) {
    if (memoryStore.size >= MAX_MEMORY_ENTRIES) {
      pruneMemoryStore(now)
    }
    const resetAt = now + options.windowMs
    memoryStore.set(key, { count: 1, resetAt })
    const allowed = 1 <= options.limit
    return {
      allowed,
      remaining: Math.max(0, options.limit - 1),
      resetAt,
      retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil(options.windowMs / 1000)),
    }
  }

  existing.count += 1
  const allowed = existing.count <= options.limit
  const remaining = Math.max(0, options.limit - existing.count)
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((existing.resetAt - now) / 1000))

  return {
    allowed,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSeconds,
  }
}

async function checkUpstashRateLimit(
  key: string,
  options: RateLimitOptions,
  url: string,
  token: string,
): Promise<RateLimitResult | null> {
  const now = Date.now()
  const windowStart = Math.floor(now / options.windowMs) * options.windowMs
  const resetAt = windowStart + options.windowMs
  const ttlMs = Math.max(1_000, resetAt - now + 1_000)
  const redisKey = `rl:${key}:${windowStart}`

  try {
    const response = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      signal: AbortSignal.timeout(3_000),
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', redisKey],
        ['PEXPIRE', redisKey, ttlMs],
      ]),
    })

    if (!response.ok) return null

    const data = (await response.json()) as Array<{ result?: unknown; error?: string }>
    const count = Number(data?.[0]?.result)
    if (!Number.isFinite(count) || count < 1) return null

    const allowed = count <= options.limit
    const remaining = Math.max(0, options.limit - count)
    const retryAfterSeconds = allowed ? 0 : Math.max(1, Math.ceil((resetAt - now) / 1000))

    return {
      allowed,
      remaining,
      resetAt,
      retryAfterSeconds,
    }
  } catch {
    return null
  }
}

export async function checkRateLimit(
  key: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (url && token) {
    const result = await checkUpstashRateLimit(key, options, url, token)
    if (result) return result
  }

  return checkMemoryRateLimit(key, options)
}
