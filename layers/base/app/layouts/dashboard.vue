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
    <div class="mx-auto flex min-h-svh max-w-[1980px] flex-col py-5 px-12">
      <Card class="flex w-full flex-1 flex-col p-4">
        <header class="flex min-w-0 shrink-0 items-center justify-between gap-4">
          <NuxtLink
            to="/"
            class="flex px-4 shrink-0 items-center gap-1 text-3xl font-semibold tracking-tight"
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

        <Card class="flex w-full flex-1 flex-col p-4">
          <slot />
        </Card>
      </Card>
    </div>
  </div>
</template>
