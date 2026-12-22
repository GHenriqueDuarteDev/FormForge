<script setup lang="ts">
import type { AnalyticsOfferItem, ExportFormat } from '#shared/types/analytics'
import type { DynamicFormField } from '#shared/types/form-fields'
import type { OfferListItem } from '#shared/types/offers'
import type { PaginationMeta } from '#shared/types/pagination'
import type { SubmissionListItem } from '#shared/types/submissions'
import { ChevronLeft, ChevronRight, Download } from '@lucide/vue'

const props = defineProps<{
  landingPageId: string
  slug: string
  offers: AnalyticsOfferItem[]
  offerDetails: OfferListItem[]
  submissions: SubmissionListItem[]
  metaData: PaginationMeta
  pending: boolean
  canPreviousPage: boolean
  canNextPage: boolean
}>()

const emit = defineEmits<{
  previous: []
  next: []
}>()

const offerId = defineModel<string | undefined>('offerId')

const ALL_OFFERS = 'all'

const selectedFilter = computed({
  get: () => offerId.value ?? ALL_OFFERS,
  set: (value: string) => {
    offerId.value = value === ALL_OFFERS ? undefined : value
  },
})

const offerTitleById = computed(() =>
  new Map(props.offers.map(offer => [offer.id, offer.title])),
)

const answerColumns = computed<DynamicFormField[]>(() => {
  if (!offerId.value) {
    return []
  }

  const offer = props.offerDetails.find(item => item.id === offerId.value)
  return [...(offer?.formFieldsSchema ?? [])].sort((a, b) => a.order - b.order)
})

const columnCount = computed(() => 2 + answerColumns.value.length)

const {
  pending: exporting,
  errorMessage: exportError,
  exportSubmissions,
} = useExportSubmissions()

const exportingFormat = ref<ExportFormat | null>(null)

async function onExport(format: ExportFormat) {
  if (!offerId.value) {
    return
  }

  exportingFormat.value = format
  await exportSubmissions({
    landingPageId: props.landingPageId,
    offerId: offerId.value,
    slug: props.slug,
    format,
  })
  exportingFormat.value = null
}
</script>

<template>
  <Card class="gap-4 p-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 class="text-lg font-medium">
        Inscrições
      </h2>

      <div class="flex flex-wrap items-center gap-2">
        <Select v-model="selectedFilter">
          <SelectTrigger
            class="w-56"
            aria-label="Filtrar por oferta"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem :value="ALL_OFFERS">
              Todas as ofertas
            </SelectItem>
            <SelectItem
              v-for="offer in offers"
              :key="offer.id"
              :value="offer.id"
            >
              {{ offer.title }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          :loading="exportingFormat === 'csv'"
          :disabled="!offerId || exporting"
          @click="onExport('csv')"
        >
          <Download v-if="exportingFormat !== 'csv'" />
          {{ exportingFormat === 'csv' ? 'Exportando...' : 'Exportar CSV' }}
        </Button>
        <Button
          variant="outline"
          size="sm"
          :loading="exportingFormat === 'txt'"
          :disabled="!offerId || exporting"
          @click="onExport('txt')"
        >
          <Download v-if="exportingFormat !== 'txt'" />
          {{ exportingFormat === 'txt' ? 'Exportando...' : 'Exportar TXT' }}
        </Button>
      </div>
    </div>

    <p
      v-if="!offerId"
      class="text-xs text-muted-foreground"
    >
      Selecione uma oferta para ver as respostas e exportar as inscrições.
    </p>

    <p
      v-if="exportError"
      class="text-sm text-destructive"
    >
      {{ exportError }}
    </p>

    <div class="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Oferta</TableHead>
            <TableHead
              v-for="field in answerColumns"
              :key="field.id"
            >
              {{ field.label }}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="pending && !submissions.length">
            <TableCell
              :colspan="columnCount"
              class="h-24 text-center text-muted-foreground"
            >
              Carregando...
            </TableCell>
          </TableRow>

          <template v-else-if="submissions.length">
            <TableRow
              v-for="submission in submissions"
              :key="submission.id"
            >
              <TableCell class="whitespace-nowrap">
                {{ formatDate(submission.submittedAt) }}
              </TableCell>
              <TableCell>
                {{ offerTitleById.get(submission.offerId) ?? 'Oferta removida' }}
              </TableCell>
              <TableCell
                v-for="field in answerColumns"
                :key="field.id"
              >
                {{ formatAnswer(submission.answersData[field.id]) }}
              </TableCell>
            </TableRow>
          </template>

          <TableRow v-else>
            <TableCell
              :colspan="columnCount"
              class="h-24 text-center text-muted-foreground"
            >
              Nenhuma inscrição encontrada.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-end space-x-2">
      <div class="flex-1 text-sm text-muted-foreground">
        Página {{ metaData.page }} de {{ metaData.totalPages || 1 }}
        <span v-if="metaData.total">
          ({{ metaData.total }} no total)
        </span>
      </div>
      <div class="space-x-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="pending || !canPreviousPage"
          @click="emit('previous')"
        >
          <ChevronLeft />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="pending || !canNextPage"
          @click="emit('next')"
        >
          Próxima
          <ChevronRight />
        </Button>
      </div>
    </div>
  </Card>
</template>
