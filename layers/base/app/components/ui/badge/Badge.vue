<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import type { BadgeVariants } from '.'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { Primitive } from 'reka-ui'
import { badgeVariants } from '.'

const props = defineProps<PrimitiveProps & {
  variant?: BadgeVariants['variant']
  class?: HTMLAttributes['class']
}>()

const delegatedProps = reactiveOmit(props, 'class')

const hasLed = computed(() =>
  props.variant === 'online' || props.variant === 'offline' || props.variant === 'draft',
)
</script>

<template>
  <Primitive
    data-slot="badge"
    v-bind="delegatedProps"
    as="span"
    :class="cn(badgeVariants({ variant }), props.class)"
  >
    <slot />
    <span
      v-if="hasLed"
      data-slot="badge-led"
      aria-hidden="true"
      class="size-2 shrink-0 animate-pulse rounded-full"
    />
  </Primitive>
</template>
