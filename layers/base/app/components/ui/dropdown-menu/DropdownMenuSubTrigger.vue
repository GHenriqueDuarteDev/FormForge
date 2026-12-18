<script setup lang="ts">
import type { DropdownMenuSubTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ChevronRight } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import {
  DropdownMenuSubTrigger,
  useForwardProps,
} from 'reka-ui'

const props = defineProps<DropdownMenuSubTriggerProps & { class?: HTMLAttributes['class'], inset?: boolean }>()

const delegatedProps = reactiveOmit(props, 'class', 'inset')
const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <DropdownMenuSubTrigger
    data-slot="dropdown-menu-sub-trigger"
    v-bind="forwardedProps"
    :data-inset="inset ? '' : undefined"
    :class="cn(
      'relative flex cursor-default items-center gap-2 overflow-hidden rounded-md px-2 py-1.5 text-sm font-medium tracking-[-0.01em] text-zinc-300 outline-none select-none',
      'transition-all duration-300 ease-out',
      'border border-transparent focus:border-white/[0.06] focus:bg-white/[0.06] focus:text-zinc-100',
      'data-[state=open]:border-white/[0.06] data-[state=open]:bg-white/[0.06] data-[state=open]:text-zinc-100',
      'data-[highlighted]:border-white/[0.06] data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-zinc-100',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-35 data-[inset]:pl-8',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4 [&_svg:not([class*=\'text-\'])]:text-zinc-400',
      props.class,
    )"
  >
    <slot />
    <ChevronRight class="ml-auto size-4" />
  </DropdownMenuSubTrigger>
</template>
