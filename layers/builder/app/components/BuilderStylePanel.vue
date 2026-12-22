<script setup lang="ts">
import type { THEME_COLOR_KEYS } from '#shared/constants/theme-config'

const colorFields: Array<{ key: (typeof THEME_COLOR_KEYS)[number], label: string }> = [
  { key: 'primaryColor', label: 'Cor primária' },
  { key: 'secondaryColor', label: 'Cor secundária' },
  { key: 'textColor', label: 'Cor do texto' },
  { key: 'backgroundColor', label: 'Background' },
]

const { draft } = storeToRefs(useBuilderDraftStore())
</script>

<template>
  <Card class="gap-4 p-4">
    <header>
      <h2 class="text-sm font-semibold">
        Estilo
      </h2>
      <p class="text-xs text-muted-foreground">
        A prévia muda na hora; salve para gravar.
      </p>
    </header>

    <div class="grid grid-cols-2 gap-3">
      <div
        v-for="field in colorFields"
        :key="field.key"
        class="flex flex-col gap-2"
      >
        <Label :for="`builder-${field.key}`">{{ field.label }}</Label>
        <ColorPicker
          :id="`builder-${field.key}`"
          v-model="draft.themeConfig[field.key]"
        />
      </div>
    </div>
  </Card>
</template>
