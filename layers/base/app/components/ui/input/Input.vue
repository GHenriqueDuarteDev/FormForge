<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed, ref, useAttrs } from 'vue'
import { useVModel } from '@vueuse/core'
import { Eye, EyeOff } from '@lucide/vue'
import { cn } from 'cn'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
  type?: string
}>(), {
  type: 'text',
})

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()

const attrs = useAttrs()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})

const showPassword = ref(false)
const isPassword = computed(() => props.type === 'password')
const inputType = computed(() => {
  if (!isPassword.value) {
    return props.type
  }

  return showPassword.value ? 'text' : 'password'
})

const inputClass = computed(() => cn(
  'h-11 w-full min-w-0 rounded-md border border-white/[0.06] bg-zinc-950/45 px-3 py-1 text-base tracking-[-0.01em] text-zinc-200 outline-none',
  'backdrop-blur-xl backdrop-saturate-110',
  'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
  'placeholder:text-zinc-400 transition-colors duration-300 ease-out hover:border-white/12',
  'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-zinc-200',
  'focus-visible:ring-2 focus-visible:ring-white/25',
  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-35',
  'aria-invalid:border-rose-400/35 aria-invalid:ring-rose-400/20',
  'md:text-sm',
  isPassword.value && 'pr-11',
  props.class,
))

function togglePasswordVisibility() {
  showPassword.value = !showPassword.value
}
</script>

<template>
  <div
    v-if="isPassword"
    class="relative w-full"
  >
    <input
      v-model="modelValue"
      v-bind="attrs"
      data-slot="input"
      :type="inputType"
      :class="inputClass"
    >
    <button
      type="button"
      class="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 text-zinc-400 outline-none transition-colors duration-300 ease-out hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-white/25"
      :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
      @click="togglePasswordVisibility"
    >
      <EyeOff
        v-if="showPassword"
        class="size-4"
      />
      <Eye
        v-else
        class="size-4"
      />
    </button>
  </div>
  <input
    v-else
    v-model="modelValue"
    v-bind="attrs"
    data-slot="input"
    :type="inputType"
    :class="inputClass"
  >
</template>
