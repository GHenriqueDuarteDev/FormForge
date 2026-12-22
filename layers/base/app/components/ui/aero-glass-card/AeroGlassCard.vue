<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { AeroGlassCardVariants } from '.'
import { cn } from 'cn'
import { aeroGlassCardVariants } from '.'

const props = withDefaults(defineProps<{
  variant?: AeroGlassCardVariants['variant']
  class?: HTMLAttributes['class']
}>(), {
  variant: 'black',
})
</script>

<template>
  <div
    data-slot="aero-glass-card"
    :data-variant="variant"
    :class="cn(aeroGlassCardVariants({ variant }), props.class)"
  >
    <slot />
  </div>
</template>
