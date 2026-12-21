<script setup lang="ts">
import { VisDonut, VisSingleContainer } from '@unovis/vue'

export type DonutSegment = {
  key: string
  value: number
  color: string
}

const props = defineProps<{
  segments: DonutSegment[]
  centralLabel: string
  centralSubLabel?: string
}>()

const NEUTRAL_COLOR = 'rgba(255,255,255,0.12)'

const chartData = computed<DonutSegment[]>(() => {
  const hasValue = props.segments.some(segment => segment.value > 0)

  if (hasValue) {
    return props.segments
  }

  return [{ key: 'empty', value: 1, color: NEUTRAL_COLOR }]
})

const chartConfig = computed(() =>
  Object.fromEntries(
    chartData.value.map(segment => [segment.key, { color: segment.color }]),
  ),
)
</script>

<template>
  <ChartContainer
    :config="chartConfig"
    class="mx-auto aspect-square h-28 [--vis-donut-central-label-font-size:12px]"
  >
    <VisSingleContainer
      :data="chartData"
      :height="112"
    >
      <VisDonut
        :value="(segment: DonutSegment) => segment.value"
        :color="(segment: DonutSegment) => segment.color"
        :arc-width="14"
        :pad-angle="0.02"
        :central-label="centralLabel"
        :central-sub-label="centralSubLabel"
      />
    </VisSingleContainer>
  </ChartContainer>
</template>
