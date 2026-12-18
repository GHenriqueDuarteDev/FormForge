<script setup lang="ts">
import type { DropdownMenuItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { DropdownMenuItem, useForwardProps } from 'reka-ui'

const props = withDefaults(defineProps<DropdownMenuItemProps & {
  class?: HTMLAttributes['class']
  inset?: boolean
  variant?: 'default' | 'destructive'
}>(), {
  variant: 'default',
})

const delegatedProps = reactiveOmit(props, 'inset', 'variant', 'class')

const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <DropdownMenuItem
    data-slot="dropdown-menu-item"
    :data-inset="inset ? '' : undefined"
    :data-variant="variant"
    v-bind="forwardedProps"
    :class="cn(
      'relative flex cursor-default items-center gap-2 overflow-hidden rounded-md px-2 py-1.5 text-sm font-medium tracking-[-0.01em] outline-none select-none',
      'transition-all duration-300 ease-out',
      'border border-transparent text-zinc-300',
      'focus:border-white/[0.06] focus:bg-white/[0.06] focus:text-zinc-100',
      'data-[highlighted]:border-white/[0.06] data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-zinc-100',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-35 data-[inset]:pl-8',
      'data-[variant=destructive]:text-rose-100/95 data-[variant=destructive]:focus:border-rose-400/10 data-[variant=destructive]:focus:bg-rose-950/50 data-[variant=destructive]:focus:text-rose-100',
      'data-[variant=destructive]:data-[highlighted]:border-rose-400/10 data-[variant=destructive]:data-[highlighted]:bg-rose-950/50 data-[variant=destructive]:data-[highlighted]:text-rose-100',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4 [&_svg:not([class*=\'text-\'])]:text-zinc-400 data-[variant=destructive]:*:[svg]:text-rose-200/90!',
      props.class,
    )"
  >
    <slot />
  </DropdownMenuItem>
</template>
