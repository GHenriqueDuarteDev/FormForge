<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const grainFilterId = useId()
</script>

<template>
  <div
    data-slot="card"
    :class="
      cn(
        [
          'relative isolate flex shadow-xl min-h-fit flex-col gap-6 overflow-hidden rounded-2xl py-6 text-zinc-100',
          '[&>*:not([data-slot=card-blur]):not([data-slot=card-grain])]:relative [&>*:not([data-slot=card-blur]):not([data-slot=card-grain])]:z-1',
        ].join(' '),
        props.class,
      )
    "
  >
    <div
      data-slot="card-blur"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] border border-white/[0.08] bg-zinc-950/50 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-3xl"
    />
    <div
      data-slot="card-grain"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
    >
      <svg class="h-full w-full opacity-[0.045] mix-blend-overlay">
        <filter :id="grainFilterId">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect
          width="100%"
          height="100%"
          :filter="`url(#${grainFilterId})`"
        />
      </svg>
    </div>
    <slot />
  </div>
</template>
