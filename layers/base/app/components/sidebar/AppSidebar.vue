<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'
import type { NavMainItem } from '@/components/sidebar/NavMain.vue'

import { LayoutDashboard } from '@lucide/vue'
import NavMain from '@/components/sidebar/NavMain.vue'

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'

const props = withDefaults(defineProps<SidebarProps>(), {
  collapsible: 'icon',
})

const route = useRoute()

const navMain = computed<NavMainItem[]>(() => [
  {
    title: 'Início',
    url: '/',
    icon: LayoutDashboard,
    isActive: route.path === '/',
  },
])
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader class="px-3 pt-3 pb-2">
      <div
        class="flex items-center gap-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
      >
        <div
          class="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-bold"
        >
          F
        </div>
        <span
          class="truncate font-semibold tracking-tight text-zinc-100 group-data-[collapsible=icon]:hidden"
        >
          FormForge
        </span>
      </div>
    </SidebarHeader>

    <SidebarContent class="px-2">
      <NavMain :items="navMain" />
    </SidebarContent>

    <SidebarRail />
  </Sidebar>
</template>
