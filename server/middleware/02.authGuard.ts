import { apiFail } from '../utils/api-response'

/**
 * Protege rotas autenticadas da API (ex.: /api/landing-pages/**).
 * Rotas públicas e de auth ficam de fora.
 */
export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  const isProtected = path.startsWith('/api/landing-pages')

  if (!isProtected) {
    return
  }

  try {
    await requireUserSession(event)
  }
  catch {
    apiFail(401, 'Não autenticado.')
  }
})
