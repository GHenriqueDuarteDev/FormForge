<script setup lang="ts">
import type { AvatarFallbackProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { AvatarFallback } from 'reka-ui'

const props = defineProps<AvatarFallbackProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <AvatarFallback
    data-slot="avatar-fallback"
    v-bind="delegatedProps"
    :class="cn(
      'flex size-full items-center justify-center rounded-full',
      'border-0 bg-zinc-950/55 text-sm font-medium tracking-[-0.01em] text-zinc-200',
      'backdrop-blur-xl backdrop-saturate-110',
      'shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08)]',
      props.class,
    )"
  >
    <slot />
  </AvatarFallback>
</template>
