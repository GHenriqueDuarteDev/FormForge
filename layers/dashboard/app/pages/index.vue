<script setup lang="ts">
import type {
  LandingPageListItem,
  LandingPageStatus,
} from '#shared/types/landing-page'
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, RotateCcw } from '@lucide/vue'
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  FlexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/vue-table'
import { createReusableTemplate } from '@vueuse/core'
import { h } from 'vue'
import Badge from '~/components/ui/badge/Badge.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const {
  landingPages,
  metaData,
  pending,
  error,
  refresh,
  canPreviousPage,
  canNextPage,
  previousPage,
  nextPage,
} = await useLandingPages({ page: 1, pageSize: 10 })

const {
  analytics: accountAnalytics,
  pending: accountAnalyticsPending,
  error: accountAnalyticsError,
  refresh: refreshAccountAnalytics,
} = await useAccountAnalytics()

const createDialogOpen = ref(false)
const appUrl = useRuntimeConfig().public.appUrl
const { deleteLandingPage } = useDeleteLandingPage()

async function onLandingPageCreated(landingPageId: string) {
  await refresh()
  await navigateTo(`/landing-pages/${landingPageId}`)
}

async function _onDelete(landingPageId: string) {
  const deleted = await deleteLandingPage(landingPageId)

  if (!deleted) {
    return
  }

  await refresh()
}

const [DefineTemplate, ReuseTemplate] = createReusableTemplate<{
  landingPage: LandingPageListItem
}>()

const features = tableFeatures({
  columnFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})

const statusLabel: Record<LandingPageStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicada',
  UNPUBLISHED: 'Despublicada',
}

const statusBadgeVariant: Record<LandingPageStatus, 'online' | 'offline' | 'draft'> = {
  DRAFT: 'draft',
  PUBLISHED: 'online',
  UNPUBLISHED: 'offline',
}

const columnHelper = createColumnHelper<typeof features, LandingPageListItem>()

const columns = columnHelper.columns([
  columnHelper.accessor('title', {
    header: 'Título',
    cell: ({ row }) =>
      h('div', { class: 'font-medium break-words whitespace-normal' }, row.getValue('title')),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as LandingPageStatus
      return h(
        Badge,
        { variant: statusBadgeVariant[status] },
        () => statusLabel[status] ?? status,
      )
    },
  }),
  columnHelper.accessor('slug', {
    header: 'Subdomínio',
    cell: ({ row }) => {
      const domain = formatLandingPageDomain(row.original.slug, appUrl)

      return h(
        'div',
        {
          class: 'truncate text-muted-foreground',
          title: domain,
        },
        domain,
      )
    },
  }),
  columnHelper.accessor('updatedAt', {
    header: 'Atualizado em',
    cell: ({ row }) => {
      const value = row.getValue('updatedAt') as string
      return h('div', formatDate(value))
    },
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) =>
      h(ReuseTemplate, {
        landingPage: row.original,
      }),
  }),
])

const table = useTable({
  features,
  data: landingPages,
  columns,
})

const titleFilter = computed({
  get: () =>
    (table.getColumn('title')?.getFilterValue() as string | undefined) ?? '',
  set: (value: string) => {
    table.getColumn('title')?.setFilterValue(value || undefined)
  },
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-between gap-3">
      <div class="flex flex-col gap-1 py-3 px-4">
        <h1 class="text-2xl font-semibold tracking-tight">
          Landing Pages
        </h1>
        <p class="text-sm text-muted-foreground">
          Acompanhe suas landing pages, o status de publicação e os indicadores
          gerais da conta.
        </p>
      </div>
      <Button
        variant="primary"
        @click="createDialogOpen = true"
      >
        <Plus />
        Nova página
      </Button>
    </div>

    <LandingPagesCreateLandingPageDialog
      v-model:open="createDialogOpen"
      @created="onLandingPageCreated"
    />

    <DefineTemplate v-slot="{ landingPage }">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            variant="ghost"
            size="icon"
            @click.stop
          >
            <span class="sr-only">Abrir menu</span>
            <MoreHorizontal class="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem as-child>
            <NuxtLink :to="`/landing-pages/${landingPage.id}`">
              Abrir detalhes
            </NuxtLink>
          </DropdownMenuItem>
          <DropdownMenuItem as-child>
            <NuxtLink :to="`/builder/${landingPage.id}`"> Editar </NuxtLink>
          </DropdownMenuItem>
          <DropdownMenuItem as-child>
            <NuxtLink :to="`/analytics/${landingPage.id}`"> Análises </NuxtLink>
          </DropdownMenuItem>
          <!--
          Lembrar de remover o comentário quando a funcionalidade de exclusão estiver pronta !!!
          <DropdownMenuItem @click="_onDelete(landingPage.id)">
            Excluir
          </DropdownMenuItem>
          -->
        </DropdownMenuContent>
      </DropdownMenu>
    </DefineTemplate>

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <Card class="px-4 py-6!">
        <div class="flex flex-col gap-2 items-start">
          <Label for="titleFilter">Filtrar por título</Label>
          <Input
            id="titleFilter"
            v-model="titleFilter"
            class="max-w-sm"
            placeholder="Filtrar por título..."
          />
        </div>

        <div
          v-if="error"
          class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <p>Não foi possível carregar as landing pages.</p>
          <Button
            class="mt-3"
            variant="outline"
            @click="refresh()"
          >
            <RotateCcw />
            Tentar novamente
          </Button>
        </div>

        <div
          v-else
          class="rounded-md"
        >
            <LandingPagesDashboardTableSkeleton v-if="pending && !landingPages.length" />

          <Table
            v-else
            class="table-fixed"
          >
            <TableHeader>
              <TableRow
                v-for="headerGroup in table.getHeaderGroups()"
                :key="headerGroup.id"
              >
                <TableHead
                  v-for="header in headerGroup.headers"
                  :key="header.id"
                  :class="{
                    'w-36': header.column.id === 'status',
                    'w-44': header.column.id === 'updatedAt',
                    'w-14': header.column.id === 'actions',
                  }"
                >
                  <FlexRender
                    v-if="!header.isPlaceholder"
                    :header="header"
                  />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="pending">
                <TableCell
                  :colspan="columns.length"
                  class="h-24 text-center text-muted-foreground"
                >
                  Carregando...
                </TableCell>
              </TableRow>

              <template v-else-if="table.getRowModel().rows.length">
                <TableRow
                  v-for="row in table.getRowModel().rows"
                  :key="row.id"
                  class="cursor-pointer"
                  @click="navigateTo(`/landing-pages/${row.original.id}`)"
                >
                  <TableCell
                    v-for="cell in row.getAllCells()"
                    :key="cell.id"
                    class="last:text-end"
                  >
                    <FlexRender :cell="cell" />
                  </TableCell>
                </TableRow>
              </template>

              <TableRow v-else>
                <TableCell
                  :colspan="columns.length"
                  class="h-24 text-center text-muted-foreground"
                >
                  Nenhuma landing page encontrada.
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-end space-x-2">
          <div class="flex-1 text-sm text-muted-foreground">
            Página {{ metaData.page }} de {{ metaData.totalPages || 1 }}
            <span v-if="metaData.total"> ({{ metaData.total }} no total) </span>
          </div>
          <div class="space-x-2">
            <Button
              variant="outline"
              :disabled="pending || !canPreviousPage"
              @click="previousPage"
            >
              <ChevronLeft />
              Anterior
            </Button>
            <Button
              variant="outline"
              :disabled="pending || !canNextPage"
              @click="nextPage"
            >
              Próxima
              <ChevronRight />
            </Button>
          </div>
        </div>
      </Card>

      <div>
        <div
          v-if="accountAnalyticsError"
          class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <p>Não foi possível carregar os indicadores.</p>
          <Button
            class="mt-3"
            variant="outline"
            @click="refreshAccountAnalytics()"
          >
            <RotateCcw />
            Tentar novamente
          </Button>
        </div>
        <p
          v-else-if="accountAnalyticsPending && !accountAnalytics"
          class="text-sm text-muted-foreground"
        >
          Carregando indicadores...
        </p>
        <LandingPagesDashboardIndicatorCards
          v-else-if="accountAnalytics"
          :analytics="accountAnalytics"
        />
      </div>
    </div>
  </div>
</template>
