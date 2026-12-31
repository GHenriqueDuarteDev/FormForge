<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from 'cn'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<{
  id?: string
  class?: HTMLAttributes['class']
  defaultValue?: string
  modelValue?: string
  color?: string
  disabled?: boolean
  editable?: boolean
  size?: number | string
  label?: string
}>(), {
  editable: true,
})

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})

const HEX_COLOR_PATTERN = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/

const currentColor = computed(() => modelValue.value ?? props.color ?? props.defaultValue ?? '')

const hexText = ref(currentColor.value)

watch(currentColor, (value) => {
  if (value !== hexText.value) {
    hexText.value = value
  }
})

const pickerColor = computed(() => {
  const value = currentColor.value
  const shortHex = /^#([0-9A-Fa-f])([0-9A-Fa-f])([0-9A-Fa-f])$/.exec(value)

  if (shortHex) {
    return `#${shortHex[1]}${shortHex[1]}${shortHex[2]}${shortHex[2]}${shortHex[3]}${shortHex[3]}`
  }

  return /^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#000000'
})

const sizeStyle = computed(() => {
  if (props.size === undefined) {
    return undefined
  }

  const size = typeof props.size === 'number' ? `${props.size}px` : props.size

  return {
    width: size,
    height: size,
  }
})

const swatchClass = cn(
  'relative isolate inline-block size-6 shrink-0 overflow-hidden rounded-full border border-white/35',
  'shadow-[0_2px_6px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-2px_3px_rgba(255,255,255,0.35)]',
  'before:pointer-events-none before:absolute before:inset-x-[8%] before:top-[6%] before:z-[1] before:h-[42%] before:rounded-[50%]',
  'before:bg-gradient-to-b before:from-white/75 before:to-white/15',
  'after:pointer-events-none after:absolute after:inset-0 after:rounded-full',
  'after:bg-gradient-to-b after:from-white/20 after:via-transparent after:to-black/35',
  'after:shadow-[inset_0_-1px_1px_rgba(255,255,255,0.7)]',
)

function updateColor(value: string) {
  modelValue.value = value
}

function onHexInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  hexText.value = value

  if (HEX_COLOR_PATTERN.test(value)) {
    updateColor(value)
  }
}

function onHexBlur() {
  if (!HEX_COLOR_PATTERN.test(hexText.value)) {
    hexText.value = currentColor.value
  }
}

function onPickerInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  hexText.value = value
  updateColor(value)
}
</script>

<template>
  <span
    v-if="!editable"
    data-slot="color-picker"
    role="img"
    :aria-label="label ?? `Cor ${currentColor}`"
    :title="label ?? currentColor"
    :class="cn(swatchClass, props.class)"
    :style="{ backgroundColor: currentColor, ...sizeStyle }"
  />

  <label
    v-else
    data-slot="color-picker"
    :class="cn(
      'flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-white/[0.06] bg-zinc-950/45 px-2',
      'backdrop-blur-xl backdrop-saturate-110',
      'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
      'transition-colors duration-300 ease-out hover:border-white/12',
      'focus-within:ring-2 focus-within:ring-white/25',
      'has-[:disabled]:pointer-events-none has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-35',
      props.class,
    )"
  >
    <span class="relative inline-flex size-6 shrink-0">
      <span
        aria-hidden="true"
        :class="swatchClass"
        :style="{ backgroundColor: currentColor, ...sizeStyle }"
      />
      <input
        :id="id"
        :value="pickerColor"
        type="color"
        :disabled="disabled"
        :aria-label="label ?? 'Selecionar cor'"
        class="absolute inset-0 size-full cursor-pointer opacity-0"
        v-bind="$attrs"
        @input="onPickerInput"
      >
    </span>
    <input
      :value="hexText"
      type="text"
      :disabled="disabled"
      spellcheck="false"
      autocomplete="off"
      maxlength="7"
      aria-label="Cor hexadecimal"
      class="min-w-0 flex-1 bg-transparent text-sm tracking-[-0.01em] text-zinc-200 uppercase outline-none"
      @input="onHexInput"
      @blur="onHexBlur"
    >
  </label>
</template>
