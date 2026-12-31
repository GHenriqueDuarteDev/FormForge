<script setup lang="ts">
import type { TabsListProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { TabsList } from 'reka-ui'

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <TabsList
    data-slot="tabs-list"
    v-bind="delegatedProps"
    :class="cn(
      [
        'relative isolate inline-flex h-11 w-fit items-center justify-center gap-0.5 overflow-hidden rounded-lg border border-white/[0.06] p-0.75 text-zinc-400',
        'bg-zinc-950/45 shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45)]',
        'backdrop-blur-xl backdrop-saturate-110',
        'before:pointer-events-none before:absolute before:inset-0 before:rounded-lg',
        'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-70',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-lg',
        'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
        '[&>*]:relative [&>*]:z-[1]',
      ].join(' '),
      props.class,
    )"
  >
    <slot />
  </TabsList>
</template>
