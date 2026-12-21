import type {
  LoginBody,
  RegisterBody,
  UpdateAccountBody,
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

export function fetchAccount() {
  return $fetch<{
    data: {
      user: {
        id: string
        name: string
        email: string
        institutionName: string | null
        institutionUrl: string | null
        createdAt: string
      }
    }
  }>('/api/auth/me')
}

export function updateAccount(body: UpdateAccountBody) {
  return $fetch('/api/auth/me', {
    method: 'PATCH',
    body,
  })
}

export function logoutCredentials() {
  return $fetch('/api/auth/logout', {
    method: 'POST',
  })
}
