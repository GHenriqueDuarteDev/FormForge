<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { Plus } from '@lucide/vue'

import {
  RegisterBodySchema,
  type RegisterBody,
} from '#shared/schemas/auth.schema'

const props = defineProps<{
  pending?: boolean
  serverError?: string | null
}>()

const emit = defineEmits<{
  submit: [body: RegisterBody]
}>()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(RegisterBodySchema),
  initialValues: {
    name: '',
    email: '',
    password: '',
    institutionName: '',
    institutionUrl: '',
  },
})

const onSubmit = handleSubmit((values) => {
  emit('submit', values as RegisterBody)
})
</script>

<template>
  <form
    class="flex flex-col gap-6"
    @submit="onSubmit"
  >
    <div class="flex flex-col items-center gap-1 text-center">
      <h1 class="text-2xl font-bold">
        Criar conta
      </h1>
      <p class="text-muted-foreground text-sm">
        Cadastre-se para criar e publicar suas landing pages
      </p>
    </div>

    <FormField
      v-slot="{ componentField }"
      name="name"
    >
      <FormItem>
        <FormLabel>Nome</FormLabel>
        <FormControl>
          <Input
            autocomplete="name"
            :disabled="props.pending"
            v-bind="componentField"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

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
            :disabled="props.pending"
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
            autocomplete="new-password"
            :disabled="props.pending"
            v-bind="componentField"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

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
            :disabled="props.pending"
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
            :disabled="props.pending"
            v-bind="componentField"
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <p
      v-if="props.serverError"
      class="text-destructive text-sm"
      role="alert"
    >
      {{ props.serverError }}
    </p>

    <Button
      type="submit"
      variant="primary"
      class="w-full"
      :loading="props.pending"
    >
      <Plus v-if="!props.pending" />
      {{ props.pending ? 'Cadastrando...' : 'Criar conta' }}
    </Button>

    <p class="text-center text-sm text-muted-foreground">
      Já tem uma conta?
      <NuxtLink
        to="/login"
        class="text-foreground underline underline-offset-4"
      >
        Entrar
      </NuxtLink>
    </p>
  </form>
</template>
