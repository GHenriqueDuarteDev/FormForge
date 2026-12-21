<script setup lang="ts">
import type { TabsTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { TabsTrigger, useForwardProps } from 'reka-ui'

const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')

const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <TabsTrigger
    data-slot="tabs-trigger"
    :class="cn(
      [
        'relative isolate inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 overflow-hidden rounded-md border border-transparent px-2 py-1 text-sm font-medium tracking-[-0.01em] whitespace-nowrap text-zinc-400',
        'transition-colors duration-300 ease-out',
        'outline-none focus-visible:ring-2 focus-visible:ring-white/25',
        'disabled:pointer-events-none disabled:opacity-50',
        'before:pointer-events-none before:absolute before:inset-0 before:rounded-md',
        'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-0 before:transition-opacity before:duration-300',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-md after:opacity-0',
        'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)] after:transition-opacity after:duration-300',
        'data-[state=active]:border-sky-400/10 data-[state=active]:text-slate-100',
        'data-[state=active]:bg-gradient-to-b data-[state=active]:from-slate-700/75 data-[state=active]:via-sky-950/80 data-[state=active]:to-slate-900/90',
        'data-[state=active]:shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
        'data-[state=active]:before:opacity-70 data-[state=active]:after:opacity-100',
        '[&_svg]:pointer-events-none [&_svg]:relative [&_svg]:z-[1] [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
        '*:relative *:z-[1]',
      ].join(' '),
      props.class,
    )"
    v-bind="forwardedProps"
  >
    <slot />
  </TabsTrigger>
</template>
