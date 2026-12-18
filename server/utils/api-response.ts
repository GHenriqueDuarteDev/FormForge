import type { ApiSuccess } from '../../shared/types/api'

export function apiOk<T>(data: T): ApiSuccess<T> {
  return { data }
}

export function apiFail(status: number, message: string): never {
  throw createError({ status, message })
}
