<script setup lang="ts">
import type { SelectTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ChevronDown } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { SelectIcon, SelectTrigger, useForwardProps } from 'reka-ui'

const props = withDefaults(
  defineProps<SelectTriggerProps & { class?: HTMLAttributes['class'], size?: 'sm' | 'default' }>(),
  { size: 'default' },
)

const delegatedProps = reactiveOmit(props, 'class', 'size')
const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <SelectTrigger
    data-slot="select-trigger"
    :data-size="size"
    v-bind="forwardedProps"
    :class="cn(
      [
        'relative isolate inline-flex w-fit items-center justify-between gap-2 overflow-hidden rounded-md font-medium tracking-[-0.01em] whitespace-nowrap select-none',
        'transition-colors duration-300 ease-out',
        'outline-none focus-visible:ring-2 focus-visible:ring-white/25 disabled:cursor-not-allowed disabled:opacity-35',
        'backdrop-blur-xl backdrop-saturate-110',
        'before:pointer-events-none before:absolute before:inset-0 before:rounded-md',
        'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-70 before:transition-opacity before:duration-300',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-md',
        'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
        'border border-white/[0.06] text-zinc-200',
        'bg-zinc-950/45',
        'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45)]',
        'hover:border-white/12 hover:bg-zinc-900/60 hover:text-white',
        'data-[state=open]:border-white/12 data-[state=open]:bg-zinc-900/60 data-[state=open]:text-white',
        'data-[placeholder]:text-zinc-400',
        'data-[size=default]:h-11 data-[size=default]:px-3 data-[size=default]:py-2 data-[size=default]:text-sm',
        'data-[size=sm]:h-9 data-[size=sm]:gap-1.5 data-[size=sm]:rounded data-[size=sm]:px-3 data-[size=sm]:text-xs data-[size=sm]:before:rounded data-[size=sm]:after:rounded',
        '*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:relative *:data-[slot=select-value]:z-[1] *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2',
        '[&_svg]:pointer-events-none [&_svg]:relative [&_svg]:z-[1] [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4 [&_svg:not([class*=\'text-\'])]:text-zinc-400',
      ].join(' '),
      props.class,
    )"
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="size-4 opacity-50" />
    </SelectIcon>
  </SelectTrigger>
</template>
