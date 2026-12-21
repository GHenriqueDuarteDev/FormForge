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

const statusColor: Record<LandingPageStatus, string> = {
  DRAFT: 'var(--chart-4)',
  PUBLISHED: 'var(--chart-2)',
  UNPUBLISHED: 'var(--muted-foreground)',
}

const TRACK_COLOR = 'rgba(255,255,255,0.12)'

const conversionLabel = computed(() =>
  `${props.kpis.conversionRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
)

const submissionsShare = computed(() =>
  Math.min(props.kpis.totalSubmissions, props.kpis.totalViews),
)

const conversionShare = computed(() => Math.min(props.kpis.conversionRate, 100))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
    <Card class="gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Status
      </p>
      <AnalyticsDonut
        :segments="[{ key: 'status', value: 1, color: statusColor[kpis.status] }]"
        :central-label="statusLabel[kpis.status]"
      />
    </Card>

    <Card class="gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Última atualização
      </p>
      <AnalyticsDonut
        :segments="[{ key: 'updatedAt', value: 1, color: 'var(--chart-1)' }]"
        :central-label="formatDate(kpis.updatedAt)"
      />
    </Card>

    <Card class="gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Visualizações
      </p>
      <AnalyticsDonut
        :segments="[{ key: 'views', value: kpis.totalViews, color: 'var(--chart-1)' }]"
        :central-label="String(kpis.totalViews)"
        central-sub-label="acessos"
      />
    </Card>

    <Card class="gap-3 p-4">
      <p class="text-sm text-muted-foreground">
        Inscrições
      </p>
      <AnalyticsDonut
        :segments="[
          { key: 'submissions', value: submissionsShare, color: 'var(--chart-2)' },
          { key: 'views', value: Math.max(0, kpis.totalViews - submissionsShare), color: TRACK_COLOR },
        ]"
        :central-label="String(kpis.totalSubmissions)"
        central-sub-label="inscritos"
      />
    </Card>

    <Card class="gap-3 p-4">
      <p class="text-sm text-muted-foreground">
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
