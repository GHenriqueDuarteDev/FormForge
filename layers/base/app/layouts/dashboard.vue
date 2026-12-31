<script setup lang="ts">
import NavUser from '@/components/sidebar/NavUser.vue'

const { user } = useUserSession()

const navUser = computed(() => ({
  name: user.value?.name ?? 'Usuário',
  email: user.value?.email ?? '',
  avatar: '',
}))
</script>

<template>
  <div class="app-shell-bg min-h-svh">
    <div class="mx-auto flex min-h-svh w-full max-w-[1980px] flex-col gap-6 px-6 py-5 md:px-12">
      <header class="flex min-w-0 shrink-0 items-center justify-between gap-4">
        <NuxtLink
          to="/"
          class="flex shrink-0 items-center gap-2.5 text-2xl font-semibold tracking-tight"
        >
          <img
            src="/logo-formforge-symbol.svg"
            alt=""
            class="size-9 shrink-0"
          >
          <span class="font-brand">FormForge</span>
        </NuxtLink>

        <NavUser :user="navUser" />
      </header>

      <Card class="flex w-full flex-1 flex-col p-4 md:p-6">
        <slot />
      </Card>
    </div>
  </div>
</template>
