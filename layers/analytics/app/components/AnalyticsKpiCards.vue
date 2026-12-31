<script setup lang="ts">
import type { AnalyticsKpis } from '#shared/types/analytics'

const props = defineProps<{
  kpis: AnalyticsKpis
}>()

const conversionLabel = computed(() =>
  `${props.kpis.conversionRate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
)
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-3">
    <Card class="items-start gap-2 p-4">
      <p class="text-sm text-muted-foreground">
        Visualizações
      </p>
      <p class="text-xs text-muted-foreground">
        Mostra o alcance da página. Soma cada abertura da versão publicada.
      </p>
      <p class="text-2xl font-semibold tracking-tight">
        {{ kpis.totalViews }}
      </p>
    </Card>

    <Card class="items-start gap-2 p-4">
      <p class="text-sm text-muted-foreground">
        Inscrições
      </p>
      <p class="text-xs text-muted-foreground">
        Mostra o resultado do formulário. Soma os envios de todas as ofertas.
      </p>
      <p class="text-2xl font-semibold tracking-tight">
        {{ kpis.totalSubmissions }}
      </p>
    </Card>

    <Card class="items-start gap-2 p-4">
      <p class="text-sm text-muted-foreground">
        Taxa de conversão
      </p>
      <p class="text-xs text-muted-foreground">
        Mostra quantas visitas geraram inscrição. Divide as inscrições pelas visualizações.
      </p>
      <p class="text-2xl font-semibold tracking-tight">
        {{ conversionLabel }}
      </p>
    </Card>
  </div>
</template>
