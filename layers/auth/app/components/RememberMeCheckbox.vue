<script setup lang="ts">
const props = defineProps<{
  modelValue?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function onModelValueChange(value: boolean | 'indeterminate') {
  emit('update:modelValue', value === true)
}
</script>

<template>
  <div class="flex min-h-11 items-center gap-2">
    <Checkbox
      id="remember-me"
      :model-value="props.modelValue ?? false"
      :disabled="props.disabled"
      @update:model-value="onModelValueChange"
    />
    <Label
      for="remember-me"
      class="cursor-pointer font-normal"
    >
      Lembre-me
    </Label>
  </div>
</template>
