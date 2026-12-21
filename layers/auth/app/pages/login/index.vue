<script setup lang="ts">
import type { LoginBody } from '#shared/schemas/auth.schema'

definePageMeta({
  layout: 'auth',
})

const REMEMBERED_EMAIL_KEY = 'formforge:remembered-email'

const pending = ref(false)
const serverError = ref<string | null>(null)
const { loggedIn, fetch: refreshSession } = useUserSession()

onMounted(async () => {
  await refreshSession()
  if (loggedIn.value) {
    await navigateTo('/')
  }
})

function resolveErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object') {
    return 'Não foi possível entrar. Tente novamente.'
  }

  const fetchError = error as {
    data?: { message?: string }
    statusMessage?: string
    message?: string
  }

  return (
    fetchError.data?.message
    || fetchError.statusMessage
    || fetchError.message
    || 'Não foi possível entrar. Tente novamente.'
  )
}

function persistRememberedEmail(email: string, rememberMe: boolean) {
  if (!import.meta.client) {
    return
  }

  if (rememberMe) {
    localStorage.setItem(REMEMBERED_EMAIL_KEY, email)
    return
  }

  localStorage.removeItem(REMEMBERED_EMAIL_KEY)
}

async function onLogin(payload: { body: LoginBody, rememberMe: boolean }) {
  pending.value = true
  serverError.value = null

  try {
    await loginCredentials(payload.body)
    persistRememberedEmail(payload.body.email, payload.rememberMe)
    await refreshSession()
    await navigateTo('/')
  }
  catch (error) {
    serverError.value = resolveErrorMessage(error)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="relative min-h-svh">
    <div class="z-10 grid min-h-svh place-items-center p-6">
      <Card class="w-full max-w-sm border-none p-6 md:p-8">
        <div class="mb-6 flex items-center gap-2">
          <div
            class="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-md text-sm font-bold"
          >
            F
          </div>
          <span class="text-lg font-semibold tracking-tight">
            FormForge
          </span>
        </div>

        <LoginForm
          :pending="pending"
          :server-error="serverError"
          @submit="onLogin"
        />
      </Card>
    </div>
  </div>
</template>
