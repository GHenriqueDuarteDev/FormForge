<script setup lang="ts">
import type { LoginBody } from '#shared/schemas/auth.schema'

definePageMeta({
  layout: 'auth',
})

const REMEMBERED_EMAIL_KEY = 'formforge:remembered-email'

const pending = ref(false)
const { loggedIn, fetch: refreshSession } = useUserSession()

onMounted(async () => {
  await refreshSession()
  if (loggedIn.value) {
    await navigateTo('/')
  }
})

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

  try {
    await loginCredentials(payload.body)
    persistRememberedEmail(payload.body.email, payload.rememberMe)
    await refreshSession()
    showSuccessToast('Bem-vindo de volta.')
    await navigateTo('/')
  }
  catch {
    showErrorToast('Não foi possível entrar.')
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
          <img
            src="/logo-formforge-symbol.svg"
            alt=""
            class="size-9 shrink-0"
          >
          <span class="text-lg font-semibold tracking-tight">
            FormForge
          </span>
        </div>

        <LoginForm
          :pending="pending"
          @submit="onLogin"
        />
      </Card>
    </div>
  </div>
</template>
