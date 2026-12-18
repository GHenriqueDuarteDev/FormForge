<script setup lang="ts">
import AppSidebar from '@/components/sidebar/AppSidebar.vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import NavUser from '@/components/sidebar/NavUser.vue'

const breadcrumbs = useBreadcrumbs()
const { user } = useUserSession()

const navUser = computed(() => ({
  name: user.value?.name ?? 'Usuário',
  email: user.value?.email ?? '',
  avatar: '',
}))
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header
        class="flex h-16 shrink-0 pt-4 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        <Card class="flex w-full flex-row items-center justify-between rounded-xl p-2">
          <div class="flex items-center gap-2 px-4">
            <SidebarTrigger class="-ml-1" />
            <Separator
              orientation="vertical"
              class="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <template
                  v-for="(item, index) in breadcrumbs"
                  :key="item.title"
                >
                  <BreadcrumbItem class="hidden md:block">
                    <BreadcrumbLink
                      v-if="item.to"
                      as-child
                    >
                      <NuxtLink :to="item.to">
                        {{ item.title }}
                      </NuxtLink>
                    </BreadcrumbLink>

                    <BreadcrumbPage v-else>
                      {{ item.title }}
                    </BreadcrumbPage>
                  </BreadcrumbItem>

                  <BreadcrumbSeparator
                    v-if="index < breadcrumbs.length - 1"
                    class="hidden md:block"
                  />
                </template>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <NavUser :user="navUser" />
        </Card>
      </header>
      <Card class="mx-auto flex min-h-fit w-full flex-col gap-4 overflow-hidden p-4">
        <slot />
      </Card>
    </SidebarInset>
  </SidebarProvider>
</template>
