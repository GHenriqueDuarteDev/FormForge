<script setup lang="ts">
import type { ProgressRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import {
  ProgressIndicator,
  ProgressRoot,
} from 'reka-ui'

const props = withDefaults(
  defineProps<ProgressRootProps & { class?: HTMLAttributes['class'] }>(),
  {
    modelValue: 0,
  },
)

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <ProgressRoot
    data-slot="progress"
    v-bind="delegatedProps"
    :class="
      cn(
        [
          'relative h-2 w-full overflow-hidden rounded-full',
          'border border-white/[0.06] bg-zinc-950/45',
          'shadow-[inset_0_1px_0.5px_rgba(0,0,0,0.45)]',
          'backdrop-blur-md',
        ].join(' '),
        props.class,
      )
    "
  >
    <ProgressIndicator
      data-slot="progress-indicator"
      class="h-full w-full flex-1 rounded-full bg-gradient-to-r from-[#008242] via-[#3A9F48] to-[#95CA57] shadow-[0_0_12px_-2px_rgba(149,202,87,0.45)] transition-all duration-300 ease-out"
      :style="`transform: translateX(-${100 - (props.modelValue ?? 0)}%);`"
    />
  </ProgressRoot>
</template>
