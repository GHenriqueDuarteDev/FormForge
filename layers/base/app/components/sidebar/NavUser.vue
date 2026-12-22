<script setup lang="ts">
import { Bell, CircleUser, EllipsisVertical, LogOut } from '@lucide/vue'

interface User {
  name: string
  email: string
  avatar?: string
}

const props = defineProps<{
  user: User
}>()

const { clear } = useUserSession()
const pending = ref(false)

const initials = computed(() => {
  const parts = props.user.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
})

async function logout() {
  if (pending.value) {
    return
  }

  pending.value = true

  try {
    await logoutCredentials()
    await clear()
    await navigateTo('/login')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        size="lg"
        variant="outline"
        class="shrink max-w-max p-8"
      >
        <EllipsisVertical class="size-5 hidden sm:block" />
        <div
          class="hidden min-w-0 flex-1 text-right text-sm leading-tight sm:grid"
        >
          <span class="truncate font-medium">{{ user.name }}</span>
          <span class="text-muted-foreground truncate text-xs">
            {{ user.email }}
          </span>
        </div>

        <Avatar class="h-8 w-8 rounded-full">
          <AvatarImage
            v-if="user.avatar"
            :src="user.avatar"
            :alt="user.name"
          />
          <AvatarFallback class="rounded-lg">
            {{ initials }}
          </AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
      side="bottom"
      :side-offset="4"
      align="end"
    >
      <DropdownMenuLabel class="p-0 font-normal">
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <Avatar class="h-8 w-8 rounded-lg">
            <AvatarImage
              v-if="user.avatar"
              :src="user.avatar"
              :alt="user.name"
            />
            <AvatarFallback class="rounded-lg">
              {{ initials }}
            </AvatarFallback>
          </Avatar>
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-medium">{{ user.name }}</span>
            <span class="text-muted-foreground truncate text-xs">
              {{ user.email }}
            </span>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem as-child>
          <NuxtLink to="/account">
            <CircleUser />
            Perfil
          </NuxtLink>
        </DropdownMenuItem>

        <!--  <DropdownMenuItem disabled>
          <Bell />
          Notifications
        </DropdownMenuItem> -->
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        :disabled="pending"
        @select="logout"
      >
        <LogOut />
        {{ pending ? "Saindo..." : "Sair" }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
