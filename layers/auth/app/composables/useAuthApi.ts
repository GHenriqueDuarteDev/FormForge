import type {
  LoginBody,
  RegisterBody,
} from '#shared/schemas/auth.schema'

export function loginCredentials(body: LoginBody) {
  return $fetch('/api/auth/login', {
    method: 'POST',
    body,
  })
}

export function registerCredentials(body: RegisterBody) {
  return $fetch('/api/auth/register', {
    method: 'POST',
    body,
  })
}

export function logoutCredentials() {
  return $fetch('/api/auth/logout', {
    method: 'POST',
  })
}
