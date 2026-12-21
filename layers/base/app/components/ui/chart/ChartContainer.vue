<script lang="ts">
import type { HTMLAttributes } from 'vue'
import type { ChartConfig } from '.'
import { cn } from 'cn'
import { useId } from 'reka-ui'
import { computed, toRefs } from 'vue'
import { provideChartContext } from '.'
import ChartStyle from './ChartStyle.vue'
</script>

<script setup lang="ts">
const props = defineProps<{
  id?: HTMLAttributes['id']
  class?: HTMLAttributes['class']
  config: ChartConfig
  cursor?: boolean
}>()

defineSlots<{
  default: {
    id: string
    config: ChartConfig
  }
}>()

const { config } = toRefs(props)
const uniqueId = useId()
const chartId = computed(() => `chart-${props.id || uniqueId.replace(/:/g, '')}`)
const seriesGradients = computed(() => ([
  { id: `${chartId.value}-fill-1`, from: '#38bdf8', mid: '#00BBD7', to: '#0c4a6e' },
  { id: `${chartId.value}-fill-2`, from: '#95CA57', mid: '#3A9F48', to: '#008242' },
  { id: `${chartId.value}-fill-3`, from: '#e8b84a', mid: '#f59e0b', to: '#92400e' },
  { id: `${chartId.value}-fill-4`, from: '#67e8f9', mid: '#06b6d4', to: '#155e75' },
  { id: `${chartId.value}-fill-5`, from: '#86efac', mid: '#22c55e', to: '#14532d' },
]))

provideChartContext({
  id: uniqueId,
  config,
})
</script>

<template>
  <div
    data-slot="chart"
    :data-chart="chartId"
    :class="cn(
      [
        'relative isolate flex h-full w-full flex-col aspect-video justify-center overflow-hidden text-xs',
        '[&_[data-vis-xy-container]]:h-full [&_[data-vis-xy-container]]:w-full',
        '[&_[data-vis-single-container]]:h-full [&_[data-vis-single-container]]:w-full',
        '[&_.tick_text]:!fill-zinc-400',
        '[&_.tick_line]:!stroke-white/10',
        '[&_.grid-line]:!stroke-white/8',
        '[&_path[class*=\'bar\']]:stroke-white/15 [&_path[class*=\'bar\']]:stroke-[1px]',
        '[&_path[class*=\'segment\']]:stroke-[var(--vis-donut-segment-stroke-color)]',
      ].join(' '),
      props.class,
    )"
    :style="{
      '--chart-fill-1': `url(#${seriesGradients[0]?.id})`,
      '--chart-fill-2': `url(#${seriesGradients[1]?.id})`,
      '--chart-fill-3': `url(#${seriesGradients[2]?.id})`,
      '--chart-fill-4': `url(#${seriesGradients[3]?.id})`,
      '--chart-fill-5': `url(#${seriesGradients[4]?.id})`,
      '--vis-tooltip-padding': '0px',
      '--vis-tooltip-background-color': 'transparent',
      '--vis-tooltip-border-color': 'transparent',
      '--vis-tooltip-text-color': 'none',
      '--vis-tooltip-shadow-color': 'none',
      '--vis-tooltip-backdrop-filter': 'none',
      '--vis-crosshair-circle-stroke-color': '#0000',
      '--vis-crosshair-line-stroke-width': cursor ? '1px' : '0px',
      '--vis-crosshair-line-stroke-color': 'rgba(255,255,255,0.18)',
      '--vis-font-family': 'var(--font-sans)',
      '--vis-grouped-bar-stroke-color': 'rgba(255,255,255,0.14)',
      '--vis-grouped-bar-stroke-width': '1px',
      '--vis-grouped-bar-hover-stroke-color': 'rgba(255,255,255,0.28)',
      '--vis-grouped-bar-hover-stroke-width': '1.5px',
      '--vis-donut-central-label-text-color': '#F4F7F5',
      '--vis-donut-central-sub-label-text-color': '#A7B3AC',
      '--vis-donut-background-color': 'rgba(9,9,11,0.45)',
      '--vis-donut-segment-stroke-width': '2px',
      '--vis-donut-segment-stroke-color': 'rgba(255,255,255,0.12)',
      '--vis-axis-tick-color': 'rgba(255,255,255,0.12)',
      '--vis-axis-grid-color': 'rgba(255,255,255,0.08)',
      '--vis-axis-tick-label-color': '#A7B3AC',
      '--vis-axis-label-color': '#A7B3AC',
    }"
  >
    <svg
      aria-hidden="true"
      class="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        <linearGradient
          v-for="gradient in seriesGradients"
          :id="gradient.id"
          :key="gradient.id"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            :stop-color="gradient.from"
            stop-opacity="0.95"
          />
          <stop
            offset="48%"
            :stop-color="gradient.mid"
            stop-opacity="0.88"
          />
          <stop
            offset="100%"
            :stop-color="gradient.to"
            stop-opacity="0.92"
          />
        </linearGradient>
      </defs>
    </svg>

    <slot
      :id="uniqueId"
      :config="config"
    />
    <ChartStyle :id="chartId" />
  </div>
</template>
