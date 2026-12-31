<script setup lang="ts">
import type { AnalyticsOfferItem } from '#shared/types/analytics'
import { Plus } from '@lucide/vue'

const props = defineProps<{
  offers: AnalyticsOfferItem[]
  landingPageId: string
  selectedOfferId?: string
}>()

const emit = defineEmits<{
  select: [offerId: string]
}>()

function occupancyPercent(offer: AnalyticsOfferItem) {
  if (offer.maxSlots === null || offer.maxSlots === 0) {
    return null
  }

  return Math.min(100, Math.round((offer.occupiedSlots / offer.maxSlots) * 100))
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

        <div class="flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2 text-sm">
            <span class="text-muted-foreground">Ocupação</span>
            <span class="font-medium">
              {{ offer.occupiedSlots }}{{ offer.maxSlots === null ? '' : ` / ${offer.maxSlots}` }}
            </span>
          </div>
          <div
            v-if="occupancyPercent(offer) !== null"
            class="h-2 overflow-hidden rounded-full bg-white/10"
            aria-hidden="true"
          >
            <div
              class="h-full rounded-full bg-primary"
              :style="{ width: `${occupancyPercent(offer)}%` }"
            />
          </div>
        </div>

        <dl class="grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <dt class="text-muted-foreground">
              Capacidade
            </dt>
            <dd class="font-medium">
              {{ offer.maxSlots ?? 'Sem limite' }}
            </dd>
          </div>
          <div>
            <dt class="text-muted-foreground">
              Ocupadas
            </dt>
            <dd class="font-medium">
              {{ offer.occupiedSlots }}
            </dd>
          </div>
          <div>
            <dt class="text-muted-foreground">
              Restantes
            </dt>
            <dd class="font-medium">
              {{ offer.remainingSlots ?? 'Sem limite' }}
            </dd>
          </div>
        </dl>
      </button>
    </div>

    <div
      v-else
      class="flex flex-col items-start gap-3"
    >
      <p class="text-sm text-muted-foreground">
        Esta página ainda não tem ofertas.
      </p>
      <Button
        as-child
        variant="outline"
      >
        <NuxtLink :to="`/builder/${props.landingPageId}`">
          <Plus />
          Adicionar oferta
        </NuxtLink>
      </Button>
    </div>
  </Card>
</template>
