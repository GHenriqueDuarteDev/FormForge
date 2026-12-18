import { assertEnrollRateLimit, hashClientIp } from '../services/rate-limit/rate-limit'

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  if (event.method !== 'POST' || path !== '/api/public/enroll') {
    return
  }

  await assertEnrollRateLimit(hashClientIp(event))
})
