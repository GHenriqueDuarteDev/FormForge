<script setup lang="ts">
import type { Component } from 'vue'
import type { ButtonVariants } from '@/components/ui/button'
import { Check, X } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description: string
    icon?: Component
    confirmLabel?: string
    confirmVariant?: ButtonVariants['variant']
    loading?: boolean
  }>(),
  {
    confirmLabel: 'Confirmar',
    confirmVariant: 'primary',
    loading: false,
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': []
  'cancel': []
}>()

function onOpenChange(value: boolean) {
  if (props.loading && !value) {
    return
  }

  emit('update:open', value)

  if (!value) {
    emit('cancel')
  }
}

function onCancel() {
  if (props.loading) {
    return
  }

  emit('update:open', false)
  emit('cancel')
}
</script>

<template>
  <Dialog
    :open="props.open"
    @update:open="onOpenChange"
  >
    <DialogContent>
      <DialogHeader>
        <div class="flex items-start gap-3">
          <div
            v-if="icon"
            class="bg-muted text-foreground flex size-9 shrink-0 items-center justify-center rounded-md"
          >
            <component
              :is="icon"
              class="size-4"
            />
          </div>
          <div class="flex flex-col gap-2">
            <DialogTitle>{{ title }}</DialogTitle>
            <DialogDescription>{{ description }}</DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <DialogFooter>
        <Button
          variant="outline"
          :disabled="loading"
          @click="onCancel"
        >
          <X />
          Cancelar
        </Button>
        <Button
          :variant="confirmVariant"
          :loading="loading"
          @click="emit('confirm')"
        >
          <Check v-if="!loading" />
          {{ confirmLabel }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
