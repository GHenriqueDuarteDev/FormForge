<script setup lang="ts">
import type { RegisterBody } from '#shared/schemas/auth.schema'

definePageMeta({
  layout: 'auth',
})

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
    return 'Não foi possível criar a conta. Tente novamente.'
  }

  const fetchError = error as {
    data?: {
      message?: string
      data?: { issues?: Array<{ message?: string }> }
    }
    statusMessage?: string
    message?: string
  }

  const issueMessage = fetchError.data?.data?.issues?.[0]?.message

  return (
    issueMessage
    || fetchError.data?.message
    || fetchError.statusMessage
    || fetchError.message
    || 'Não foi possível criar a conta. Tente novamente.'
  )
}

async function onRegister(body: RegisterBody) {
  pending.value = true
  serverError.value = null

  try {
    await registerCredentials(body)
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

        <RegisterForm
          :pending="pending"
          :server-error="serverError"
          @submit="onRegister"
        />
      </Card>
    </div>
  </div>
</template>
