<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { cn } from 'cn'
import { LogIn } from '@lucide/vue'

import {
  LoginBodySchema,
  type LoginBody,
} from '#shared/schemas/auth.schema'

const REMEMBERED_EMAIL_KEY = 'formforge:remembered-email'

const props = defineProps<{
  class?: HTMLAttributes['class']
  pending?: boolean
  serverError?: string | null
}>()

const emit = defineEmits<{
  submit: [payload: { body: LoginBody, rememberMe: boolean }]
}>()

const rememberMe = ref(false)

const formSchema = toTypedSchema(LoginBodySchema)

const { handleSubmit, setFieldValue } = useForm({
  validationSchema: formSchema,
  initialValues: {
    email: 'admin@formforge.demo',
    password: 'senha123',
  },
})

onMounted(() => {
  const rememberedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY)
  if (!rememberedEmail) {
    return
  }

  setFieldValue('email', rememberedEmail)
  rememberMe.value = true
})

const onSubmit = handleSubmit((values) => {
  emit('submit', {
    body: values as LoginBody,
    rememberMe: rememberMe.value,
  })
})
</script>

<template>
  <form
    :class="cn('flex flex-col gap-6', props.class)"
    @submit="onSubmit"
  >
    <div class="flex flex-col items-center gap-1 text-center">
      <h1 class="text-2xl font-bold">
        Entrar
      </h1>
      <p class="text-muted-foreground text-sm">
        Acesse o painel com seu e-mail e senha
      </p>
    </div>

    <FormField
      v-slot="{ componentField }"
      name="email"
    >
      <FormItem>
        <FormLabel>E-mail</FormLabel>
        <FormControl>
          <Input
            type="email"
            placeholder="m@example.com"
            autocomplete="email"
            :disabled="pending"
            v-bind="componentField"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField
      v-slot="{ componentField }"
      name="password"
    >
      <FormItem>
        <FormLabel>Senha</FormLabel>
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

    <RememberMeCheckbox
      v-model="rememberMe"
      :disabled="pending"
    />

    <p
      v-if="serverError"
      class="text-destructive text-sm"
      role="alert"
    >
      {{ serverError }}
    </p>

    <Button
      type="submit"
      variant="primary"
      class="w-full"
      :loading="pending"
    >
      <LogIn v-if="!pending" />
      {{ pending ? 'Entrando...' : 'Entrar' }}
    </Button>

    <p class="text-center text-sm text-muted-foreground">
      Ainda não tem uma conta?
      <NuxtLink
        to="/register"
        class="text-foreground underline underline-offset-4"
      >
        Cadastre-se
      </NuxtLink>
    </p>
  </form>
</template>
