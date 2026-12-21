<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'
import { AvatarRoot } from 'reka-ui'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <AvatarRoot
    data-slot="avatar"
    :class="cn(
      'relative flex size-8 shrink-0 overflow-hidden rounded-full',
      'border border-white/[0.08]',
      'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.12),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
      'ring-1 ring-white/10',
      'transition-all duration-300 ease-out',
      props.class,
    )"
  >
    <slot />
  </AvatarRoot>
</template>
