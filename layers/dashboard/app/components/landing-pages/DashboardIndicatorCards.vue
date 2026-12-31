<script setup lang="ts">
import type { AccountAnalyticsResponse } from '#shared/types/analytics'

const props = defineProps<{
  analytics: AccountAnalyticsResponse
}>()

const conversionLabel = computed(
  () =>
    `${props.analytics.views.conversionRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
)
</script>

<template>
  <aside
    class="flex flex-col gap-3"
    aria-label="Indicadores gerais"
  >
    <AeroGlassCard
      variant="black"
      class="items-start gap-1 p-4 text-left"
    >
      <p class="text-sm text-muted-foreground">
        Inscrições
      </p>
      <p class="text-2xl font-semibold">
        {{ analytics.submissions.total }}
      </p>
      <p class="text-xs text-muted-foreground">
        {{ analytics.submissions.last7Days }} nos últimos 7 dias
      </p>
    </AeroGlassCard>

    <AeroGlassCard class="items-start gap-1 p-4 text-left">
      <p class="text-sm text-muted-foreground">
        Alcance
      </p>
      <p class="text-2xl font-semibold">
        {{ analytics.views.publishedPages }}
      </p>
      <p class="text-xs text-muted-foreground">
        visualizações · conversão {{ conversionLabel }}
      </p>
    </AeroGlassCard>

    <AeroGlassCard class="items-start gap-1 p-4 text-left">
      <p class="text-sm text-muted-foreground">
        Situação das páginas
      </p>
      <p class="text-2xl font-semibold">
        {{ analytics.landingPages.total }}
      </p>
      <p class="text-xs text-muted-foreground">
        {{ analytics.landingPages.published }} pub. · {{ analytics.landingPages.draft }} rasc. · {{ analytics.landingPages.unpublished }} desp.
      </p>
    </AeroGlassCard>

    <AeroGlassCard class="items-start gap-1 p-4 text-left">
      <p class="text-sm text-muted-foreground">
        Vagas
      </p>
      <p class="text-2xl font-semibold">
        {{ analytics.slots.remaining }}
      </p>
      <p class="text-xs text-muted-foreground">
        de {{ analytics.slots.capacity }} · {{ analytics.slots.fullOffers }} {{ analytics.slots.fullOffers === 1 ? 'esgotada' : 'esgotadas' }}
      </p>
    </AeroGlassCard>

    <NuxtLink
      to="/?attention=true"
      class="rounded-lg focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:outline-none"
    >
      <AeroGlassCard class="items-start gap-1 p-4 text-left transition-opacity hover:opacity-90">
        <p class="text-sm text-muted-foreground">
          Precisam de atenção
        </p>
        <p class="text-2xl font-semibold">
          {{ analytics.landingPages.publishedWithViewsAndNoSubmissions }}
        </p>
        <p class="text-xs text-muted-foreground">
          publicadas com visitas e sem inscrições
        </p>
      </AeroGlassCard>
    </NuxtLink>
  </aside>
</template>
