<script setup lang="ts">
import type { AnalyticsOfferItem } from '#shared/types/analytics'
import type { DonutSegment } from './AnalyticsDonut.vue'

defineProps<{
  offers: AnalyticsOfferItem[]
  selectedOfferId?: string
}>()

const emit = defineEmits<{
  select: [offerId: string]
}>()

const TRACK_COLOR = 'rgba(255,255,255,0.12)'

function offerSegments(offer: AnalyticsOfferItem): DonutSegment[] {
  if (offer.maxSlots === null) {
    return [{ key: 'occupied', value: offer.occupiedSlots, color: 'var(--chart-2)' }]
  }

  return [
    { key: 'occupied', value: offer.occupiedSlots, color: 'var(--chart-2)' },
    { key: 'remaining', value: offer.remainingSlots ?? 0, color: TRACK_COLOR },
  ]
}
</script>

<template>
  <Card class="gap-4 p-4">
    <h2 class="text-lg font-medium">
      Ofertas com detalhes de desempenho
    </h2>

    <div
      v-if="offers.length"
      class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
    >
      <button
        v-for="offer in offers"
        :key="offer.id"
        type="button"
        class="flex flex-col gap-3 rounded-xl border p-3 text-left transition-colors hover:border-primary/40"
        :class="offer.id === selectedOfferId ? 'border-primary' : 'border-border/80'"
        :aria-pressed="offer.id === selectedOfferId"
        @click="emit('select', offer.id)"
      >
        <p class="font-medium">
          {{ offer.title }}
        </p>

        <AnalyticsDonut
          :segments="offerSegments(offer)"
          :central-label="String(offer.occupiedSlots)"
          :central-sub-label="offer.maxSlots === null ? 'sem limite' : `de ${offer.maxSlots}`"
        />

        <dl class="grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <dt class="text-muted-foreground">
              Capacidade total
            </dt>
            <dd class="font-medium">
              {{ offer.maxSlots ?? 'Sem limite' }}
            </dd>
          </div>
          <div>
            <dt class="text-muted-foreground">
              Vagas ocupadas
            </dt>
            <dd class="font-medium">
              {{ offer.occupiedSlots }}
            </dd>
          </div>
          <div>
            <dt class="text-muted-foreground">
              Vagas restantes
            </dt>
            <dd class="font-medium">
              {{ offer.remainingSlots ?? 'Sem limite' }}
            </dd>
          </div>
        </dl>
      </button>
    </div>

    <p
      v-else
      class="text-sm text-muted-foreground"
    >
      Esta página ainda não tem ofertas.
    </p>
  </Card>
</template>
