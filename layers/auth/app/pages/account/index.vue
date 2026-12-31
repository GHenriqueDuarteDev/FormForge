<script setup lang="ts">
import {
  UpdateAccountBodySchema,
  type UpdateAccountBody,
} from '#shared/schemas/auth.schema'
import { RotateCcw, Save } from '@lucide/vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const loadingAccount = ref(true)
const loadError = ref<string | null>(null)
const email = ref('')
const savedName = ref('')
const savedInstitutionName = ref('')
const savedInstitutionUrl = ref<string | null>(null)
const { fetch: refreshSession } = useUserSession()

const name = ref('')
const institutionName = ref('')
const institutionUrl = ref('')
const personalPending = ref(false)
const personalError = ref<string | null>(null)
const personalSuccess = ref<string | null>(null)

const currentPassword = ref('')
const newPassword = ref('')
const passwordPending = ref(false)
const passwordError = ref<string | null>(null)
const passwordSuccess = ref<string | null>(null)

const breadcrumbItems = [
  { label: 'Landing Pages', to: '/' },
  { label: 'Minha conta' },
]

const initials = computed(() => {
  const parts = savedName.value.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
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

async function loadAccount() {
  loadingAccount.value = true
  loadError.value = null

  try {
    const response = await fetchAccount()
    const user = response.data.user
    email.value = user.email
    savedName.value = user.name
    savedInstitutionName.value = user.institutionName ?? ''
    savedInstitutionUrl.value = user.institutionUrl
    name.value = user.name
    institutionName.value = user.institutionName ?? ''
    institutionUrl.value = user.institutionUrl ?? ''
  }
  catch (error) {
    loadError.value = resolveErrorMessage(error)
  }
  finally {
    loadingAccount.value = false
  }
}

onMounted(loadAccount)

async function onSavePersonal() {
  personalPending.value = true
  personalError.value = null
  personalSuccess.value = null

  const parsed = UpdateAccountBodySchema.safeParse({
    name: name.value,
    institutionName: institutionName.value,
    institutionUrl: institutionUrl.value,
  })

  if (!parsed.success) {
    personalError.value = getFirstIssueMessage(parsed.error)
    personalPending.value = false
    return
  }

  const body: UpdateAccountBody = {
    name: parsed.data.name,
    institutionName: parsed.data.institutionName,
    institutionUrl: parsed.data.institutionUrl ?? null,
  }

  try {
    await updateAccount(body)
    await refreshSession()
    savedName.value = body.name
    savedInstitutionName.value = body.institutionName
    savedInstitutionUrl.value = body.institutionUrl ?? null
    personalSuccess.value = 'Dados pessoais atualizados. A instituição aparece nas páginas públicas depois de uma nova publicação.'
  }
  catch (error) {
    personalError.value = resolveErrorMessage(error)
  }
  finally {
    personalPending.value = false
  }
}

async function onSavePassword() {
  passwordPending.value = true
  passwordError.value = null
  passwordSuccess.value = null

  if (!currentPassword.value && !newPassword.value) {
    passwordError.value = 'Informe a senha atual e a nova senha para alterar a senha.'
    passwordPending.value = false
    return
  }

  const body: UpdateAccountBody = {
    name: savedName.value,
    institutionName: savedInstitutionName.value,
    institutionUrl: savedInstitutionUrl.value,
    currentPassword: currentPassword.value || undefined,
    newPassword: newPassword.value || undefined,
  }

  const parsed = UpdateAccountBodySchema.safeParse(body)
  if (!parsed.success) {
    passwordError.value = getFirstIssueMessage(parsed.error)
    passwordPending.value = false
    return
  }

  try {
    await updateAccount(parsed.data)
    currentPassword.value = ''
    newPassword.value = ''
    passwordSuccess.value = 'Senha atualizada.'
  }
  catch (error) {
    passwordError.value = resolveErrorMessage(error)
  }
  finally {
    passwordPending.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <AppBreadcrumb :items="breadcrumbItems" />

    <header class="flex flex-col gap-1 px-4 py-3">
      <h1 class="text-2xl font-semibold tracking-tight">
        Minha conta
      </h1>
      <p class="text-sm text-muted-foreground">
        Atualize seus dados, a senha e os formulários reutilizáveis da conta.
        A instituição aparece nas landing pages públicas depois de uma nova publicação.
      </p>
    </header>

    <p
      v-if="loadingAccount"
      class="text-sm text-muted-foreground"
    >
      Carregando conta...
    </p>

    <div
      v-else-if="loadError"
      class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <p>{{ loadError }}</p>
      <Button
        class="mt-3"
        variant="outline"
        size="sm"
        @click="loadAccount"
      >
        <RotateCcw />
        Tentar novamente
      </Button>
    </div>

    <template v-else>
      <Card class="flex-row items-center gap-4 p-4">
        <Avatar class="size-16">
          <AvatarFallback>
            {{ initials }}
          </AvatarFallback>
        </Avatar>
        <div class="min-w-0">
          <p class="truncate text-lg font-medium">
            {{ savedName }}
          </p>
          <p class="truncate text-sm text-muted-foreground">
            {{ savedInstitutionName || 'Instituição não informada' }}
          </p>
          <p class="truncate text-sm text-muted-foreground">
            {{ email }}
          </p>
        </div>
      </Card>

      <div class="grid items-start gap-4 xl:grid-cols-3">
        <form
          class="contents"
          @submit.prevent="onSavePersonal"
        >
          <Card class="gap-4 p-4">
            <h2 class="text-lg font-medium">
              Dados pessoais
            </h2>

            <div class="flex flex-col gap-2">
              <Label for="account-name">Nome</Label>
              <Input
                id="account-name"
                v-model="name"
                autocomplete="name"
                :disabled="personalPending"
              />
            </div>

            <div class="flex flex-col gap-2">
              <Label for="account-institution-name">Nome da instituição</Label>
              <Input
                id="account-institution-name"
                v-model="institutionName"
                placeholder="Ex.: UniForma"
                autocomplete="organization"
                :disabled="personalPending"
              />
            </div>

            <div class="flex flex-col gap-2">
              <Label for="account-institution-url">Link da instituição (opcional)</Label>
              <Input
                id="account-institution-url"
                v-model="institutionUrl"
                type="url"
                placeholder="https://exemplo.com"
                autocomplete="url"
                :disabled="personalPending"
              />
            </div>

            <p
              v-if="personalError"
              class="text-sm text-destructive"
              role="alert"
            >
              {{ personalError }}
            </p>
            <p
              v-if="personalSuccess"
              class="text-sm text-muted-foreground"
              role="status"
            >
              {{ personalSuccess }}
            </p>

            <Button
              type="submit"
              variant="primary"
              class="self-start"
              :loading="personalPending"
            >
              <Save v-if="!personalPending" />
              {{ personalPending ? 'Salvando...' : 'Salvar' }}
            </Button>
          </Card>
        </form>

        <form
          class="contents"
          @submit.prevent="onSavePassword"
        >
          <Card class="gap-4 p-4">
            <div>
              <h2 class="text-lg font-medium">
                Senha
              </h2>
              <p class="mt-1 text-sm text-muted-foreground">
                A troca exige a senha atual e uma nova senha com no mínimo 8 caracteres.
              </p>
            </div>

            <div class="flex flex-col gap-2">
              <Label for="account-current-password">Senha atual</Label>
              <Input
                id="account-current-password"
                v-model="currentPassword"
                type="password"
                autocomplete="current-password"
                :disabled="passwordPending"
              />
            </div>

            <div class="flex flex-col gap-2">
              <Label for="account-new-password">Nova senha</Label>
              <Input
                id="account-new-password"
                v-model="newPassword"
                type="password"
                autocomplete="new-password"
                :disabled="passwordPending"
              />
            </div>

            <p
              v-if="passwordError"
              class="text-sm text-destructive"
              role="alert"
            >
              {{ passwordError }}
            </p>
            <p
              v-if="passwordSuccess"
              class="text-sm text-muted-foreground"
              role="status"
            >
              {{ passwordSuccess }}
            </p>

            <Button
              type="submit"
              variant="primary"
              class="self-start"
              :loading="passwordPending"
            >
              <Save v-if="!passwordPending" />
              {{ passwordPending ? 'Salvando...' : 'Salvar' }}
            </Button>
          </Card>
        </form>

        <AccountFormTemplates />
      </div>
    </template>
  </div>
</template>
