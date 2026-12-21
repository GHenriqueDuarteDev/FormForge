<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'

import {
  UpdateAccountBodySchema,
  type UpdateAccountBody,
} from '#shared/schemas/auth.schema'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const pending = ref(false)
const loadingAccount = ref(true)
const serverError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const email = ref('')
const { fetch: refreshSession } = useUserSession()

const { handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(UpdateAccountBodySchema),
  initialValues: {
    name: '',
    institutionName: '',
    institutionUrl: '',
    currentPassword: '',
    newPassword: '',
  },
})

function resolveErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object') {
    return 'Não foi possível salvar a conta. Tente novamente.'
  }

  const fetchError = error as {
    data?: {
      message?: string
      data?: { issues?: Array<{ message?: string }> }
    }
    statusMessage?: string
    message?: string
  }

  return (
    fetchError.data?.data?.issues?.[0]?.message
    || fetchError.data?.message
    || fetchError.statusMessage
    || fetchError.message
    || 'Não foi possível salvar a conta. Tente novamente.'
  )
}

onMounted(async () => {
  try {
    const response = await fetchAccount()
    const user = response.data.user
    email.value = user.email
    resetForm({
      values: {
        name: user.name,
        institutionName: user.institutionName ?? '',
        institutionUrl: user.institutionUrl ?? '',
        currentPassword: '',
        newPassword: '',
      },
    })
  }
  catch (error) {
    serverError.value = resolveErrorMessage(error)
  }
  finally {
    loadingAccount.value = false
  }
})

const onSubmit = handleSubmit(async (values) => {
  pending.value = true
  serverError.value = null
  successMessage.value = null

  const body: UpdateAccountBody = {
    name: values.name,
    institutionName: values.institutionName,
    institutionUrl: values.institutionUrl || null,
    currentPassword: values.currentPassword || undefined,
    newPassword: values.newPassword || undefined,
  }

  try {
    await updateAccount(body)
    await refreshSession()
    resetForm({
      values: {
        ...values,
        currentPassword: '',
        newPassword: '',
      },
    })
    successMessage.value = 'Conta atualizada. A instituição aparece nas páginas públicas depois de uma nova publicação.'
  }
  catch (error) {
    serverError.value = resolveErrorMessage(error)
  }
  finally {
    pending.value = false
  }
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-lg flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl font-semibold tracking-tight">
        Minha conta
      </h1>
      <p class="text-sm text-muted-foreground">
        Atualize seus dados e a instituição exibida nas landing pages públicas.
      </p>
    </header>

    <p
      v-if="loadingAccount"
      class="text-sm text-muted-foreground"
    >
      Carregando conta...
    </p>

    <form
      v-else
      class="flex flex-col gap-4"
      @submit="onSubmit"
    >
      <FormField
        v-slot="{ componentField }"
        name="name"
      >
        <FormItem>
          <FormLabel>Nome</FormLabel>
          <FormControl>
            <Input
              autocomplete="name"
              :disabled="pending"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <div class="flex flex-col gap-2">
        <Label for="account-email">E-mail</Label>
        <Input
          id="account-email"
          :model-value="email"
          type="email"
          disabled
        />
      </div>

      <FormField
        v-slot="{ componentField }"
        name="institutionName"
      >
        <FormItem>
          <FormLabel>Nome da instituição</FormLabel>
          <FormControl>
            <Input
              placeholder="Ex.: UniForma"
              autocomplete="organization"
              :disabled="pending"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-slot="{ componentField }"
        name="institutionUrl"
      >
        <FormItem>
          <FormLabel>Link da instituição (opcional)</FormLabel>
          <FormControl>
            <Input
              type="url"
              placeholder="https://exemplo.com"
              autocomplete="url"
              :disabled="pending"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <div class="flex flex-col gap-4 border-t pt-4">
        <p class="text-sm font-medium">
          Alterar senha
        </p>
        <p class="text-sm text-muted-foreground">
          Deixe os campos de senha em branco para manter a senha atual.
        </p>

        <FormField
          v-slot="{ componentField }"
          name="currentPassword"
        >
          <FormItem>
            <FormLabel>Senha atual</FormLabel>
            <FormControl>
              <Input
                type="password"
                autocomplete="current-password"
                :disabled="pending"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField
          v-slot="{ componentField }"
          name="newPassword"
        >
          <FormItem>
            <FormLabel>Nova senha</FormLabel>
            <FormControl>
              <Input
                type="password"
                autocomplete="new-password"
                :disabled="pending"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </div>

      <p
        v-if="serverError"
        class="text-sm text-destructive"
        role="alert"
      >
        {{ serverError }}
      </p>

      <p
        v-if="successMessage"
        class="text-sm text-muted-foreground"
        role="status"
      >
        {{ successMessage }}
      </p>

      <Button
        type="submit"
        class="self-start"
        :loading="pending"
      >
        {{ pending ? 'Salvando...' : 'Salvar' }}
      </Button>
    </form>
  </div>
</template>
