<script setup lang="ts">
import { Check, Circle } from '@lucide/vue'
import type { PublishChecklistItem } from '../utils/publish-checklist'

defineProps<{
  items: PublishChecklistItem[]
}>()

const emit = defineEmits<{
  select: [item: PublishChecklistItem]
}>()
</script>

<template>
  <Card class="gap-3 p-4">
    <header>
      <h2 class="text-lg font-semibold">
        Para publicar
      </h2>
      <p class="text-xs text-muted-foreground">
        Complete os itens abaixo. O próximo passo pendente pode ser aberto daqui.
      </p>
    </header>

    <ul class="flex flex-col gap-2">
      <li
        v-for="item in items"
        :key="item.id"
      >
        <button
          type="button"
          class="flex min-h-11 w-full items-start gap-2 rounded-md px-1 py-2 text-left text-sm"
          :class="item.done ? 'text-muted-foreground' : 'text-foreground hover:bg-white/5'"
          :disabled="item.done"
          @click="emit('select', item)"
        >
          <Check
            v-if="item.done"
            class="mt-0.5 size-4 shrink-0 text-primary"
          />
          <Circle
            v-else
            class="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <span>{{ item.label }}</span>
        </button>
      </li>
    </ul>
  </Card>
</template>
