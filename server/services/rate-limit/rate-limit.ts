import { createHmac } from 'node:crypto'
import type { H3Event } from 'h3'
import { apiFail } from '~~/server/utils/api-response'

const RATE_LIMIT_PREFIX = 'rate-limit:enroll'
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_SECONDS = 60

export function hashClientIp(event: H3Event): string {
  const secret = useRuntimeConfig().ipHashSecret

  if (!secret) {
    apiFail(500, 'Configuração de identificação da origem ausente')
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'

  return createHmac('sha256', secret).update(ip).digest('hex')
}

export async function assertEnrollRateLimit(ipHash: string): Promise<void> {
  const storage = useStorage('cache')
  const windowId = Math.floor(Date.now() / (RATE_LIMIT_WINDOW_SECONDS * 1000))
  const key = `${RATE_LIMIT_PREFIX}:${ipHash}:${windowId}`
  const current = (await storage.getItem<number>(key)) ?? 0

  if (current >= RATE_LIMIT_MAX) {
    apiFail(429, 'Muitas tentativas. Tente novamente em instantes.')
  }

  await storage.setItem(key, current + 1, {
    ttl: RATE_LIMIT_WINDOW_SECONDS,
  })
}
