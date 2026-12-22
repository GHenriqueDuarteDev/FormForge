<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    data-slot="table-container"
    :class="
      cn(
        'relative w-full overflow-auto rounded-xl border border-white/[0.08] bg-zinc-950/55 p-1',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_-12px_rgba(0,0,0,0.55)]',
        '[&_thead_tr]:border-white/[0.08] [&_tbody_tr]:border-white/[0.06]',
      )
    "
  >
    <table
      data-slot="table"
      :class="cn('w-full caption-bottom text-sm', props.class)"
    >
      <slot />
    </table>
  </div>
</template>
