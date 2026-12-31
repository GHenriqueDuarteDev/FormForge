<script setup lang="ts">
import type { AnalyticsKpis } from '#shared/types/analytics'
import type { LandingPageStatus } from '#shared/types/landing-page'

const props = defineProps<{
  kpis: AnalyticsKpis
}>()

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

const TRACK_COLOR = 'rgba(255,255,255,0.12)'

const conversionLabel = computed(() =>
  `${props.kpis.conversionRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
)

const conversionShare = computed(() => Math.min(props.kpis.conversionRate, 100))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
    <Card class="justify-center gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Status
      </p>
      <Badge :variant="statusBadgeVariant[kpis.status]">
        {{ statusLabel[kpis.status] }}
      </Badge>
    </Card>

    <Card class="justify-center gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Última atualização
      </p>
      <p class="text-2xl font-semibold tracking-tight whitespace-nowrap">
        {{ formatDate(kpis.updatedAt) }}
      </p>
    </Card>

    <Card class="justify-center gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Visualizações
      </p>
      <p class="text-2xl font-semibold tracking-tight">
        {{ kpis.totalViews }}
      </p>
      <p class="text-xs text-muted-foreground">
        acessos
      </p>
    </Card>

    <Card class="justify-center gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Inscrições
      </p>
      <p class="text-2xl font-semibold tracking-tight">
        {{ kpis.totalSubmissions }}
      </p>
      <p class="text-xs text-muted-foreground">
        inscritos
      </p>
    </Card>

    <Card class="items-center gap-3 p-4">
      <p class="self-start text-sm text-muted-foreground">
        Taxa de conversão
      </p>
      <AnalyticsDonut
        :segments="[
          { key: 'conversion', value: conversionShare, color: 'var(--chart-3)' },
          { key: 'remaining', value: 100 - conversionShare, color: TRACK_COLOR },
        ]"
        :central-label="conversionLabel"
      />
    </Card>
  </div>
</template>
