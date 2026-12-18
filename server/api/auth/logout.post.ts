import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  await clearUserSession(event)
  return apiOk({ ok: true })
})
