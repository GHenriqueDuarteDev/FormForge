<script setup lang="ts">
import type { ToasterProps } from 'vue-sonner'
import { reactiveOmit } from '@vueuse/core'
import { Toaster as Sonner } from 'vue-sonner'
import 'vue-sonner/style.css'

const props = withDefaults(defineProps<ToasterProps>(), {
  position: 'top-center',
})

const delegatedProps = reactiveOmit(props, 'toastOptions')
</script>

<template>
  <Sonner
    class="toaster group"
    v-bind="delegatedProps"
    :toast-options="{
      unstyled: true,
      classes: {
        toast: [
          'group toast flex w-[var(--width)] items-center gap-1.5 overflow-hidden rounded-md p-4',
          'text-sm font-medium tracking-[-0.01em]',
          'backdrop-blur-xl backdrop-saturate-110',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
        ].join(' '),
        default: [
          'border border-sky-400/10 text-slate-100',
          'bg-gradient-to-b from-slate-700/75 via-sky-950/80 to-slate-900/90',
        ].join(' '),
        success: [
          'border border-green-400/15 text-green-100',
          'bg-gradient-to-b from-green-900/75 via-green-950/85 to-zinc-950/90',
        ].join(' '),
        error: [
          'border border-rose-400/10 text-rose-100/95',
          'bg-gradient-to-b from-rose-950/75 via-red-950/85 to-zinc-950/90',
        ].join(' '),
        title: 'font-medium leading-normal',
        description: 'font-normal leading-snug text-current/80',
        content: 'flex flex-col gap-0.5',
        icon: 'flex size-4 shrink-0 items-center justify-center [&_svg]:size-4',
        actionButton: [
          'ml-auto inline-flex h-7 shrink-0 items-center rounded border border-green-400/15 px-2',
          'bg-gradient-to-b from-green-900/75 via-green-950/85 to-zinc-950/90 text-xs text-green-100',
        ].join(' '),
        cancelButton: [
          'inline-flex h-7 shrink-0 items-center rounded border border-white/[0.06] bg-zinc-950/45 px-2',
          'text-xs text-zinc-200',
        ].join(' '),
      },
    }"
  />
</template>
