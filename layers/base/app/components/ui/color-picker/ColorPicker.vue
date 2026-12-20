<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from 'cn'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<{
  id?: string
  class?: HTMLAttributes['class']
  defaultValue?: string
  modelValue?: string
  disabled?: boolean
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <label
    data-slot="color-picker"
    :class="cn(
      'flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-white/[0.06] bg-zinc-950/45 px-2',
      'backdrop-blur-xl backdrop-saturate-110',
      'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
      'transition-colors duration-300 ease-out hover:border-white/12',
      'focus-within:ring-2 focus-within:ring-white/25',
      'has-[:disabled]:pointer-events-none has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-35',
      props.class,
    )"
  >
    <input
      :id="id"
      v-model="modelValue"
      type="color"
      :disabled="disabled"
      class="size-6 cursor-pointer rounded-sm border-0 bg-transparent p-0"
      v-bind="$attrs"
    >
    <span class="truncate text-sm tracking-[-0.01em] text-zinc-200 uppercase">
      {{ modelValue }}
    </span>
  </label>
</template>
