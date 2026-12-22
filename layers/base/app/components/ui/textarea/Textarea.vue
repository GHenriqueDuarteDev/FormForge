<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from 'cn'

const props = defineProps<{
  class?: HTMLAttributes['class']
  defaultValue?: string | number
  modelValue?: string | number
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <textarea
    v-model="modelValue"
    data-slot="textarea"
    :class="cn(
      'min-h-24 w-full min-w-0 rounded-md border border-white/[0.06] bg-zinc-950/45 px-3 py-2 text-base tracking-[-0.01em] text-zinc-200 outline-none',
      'backdrop-blur-xl backdrop-saturate-110',
      'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
      'placeholder:text-zinc-400 transition-colors duration-300 ease-out hover:border-white/12',
      'focus-visible:ring-2 focus-visible:ring-white/25',
      'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-35',
      'aria-invalid:border-rose-400/35 aria-invalid:ring-rose-400/20',
      'md:text-sm',
      props.class,
    )"
  />
</template>
