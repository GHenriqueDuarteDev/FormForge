<script setup lang="ts">
import { DEFAULT_THEME_CONFIG } from '#shared/constants/theme-config'
import type { DynamicFormField, ThemeConfig } from '#shared/types/form-fields'
import type { SnapshotFrozenPayload } from '#shared/types/snapshots'

const props = defineProps<{
  title: string
  description: string | null
  themeConfig: ThemeConfig
  offers: SnapshotFrozenPayload['offers']
  institution?: SnapshotFrozenPayload['institution']
}>()

const institutionName = computed(() => props.institution?.name.trim() ?? '')

const institutionUrl = computed(() => {
  const url = props.institution?.url?.trim() ?? ''
  return /^https?:\/\//i.test(url) ? url : null
})

const theme = computed(() => ({
  ...DEFAULT_THEME_CONFIG,
  ...props.themeConfig,
}))

const sortedOffers = computed(() =>
  [...props.offers].sort((a, b) => a.displayOrder - b.displayOrder),
)

const offerBorderColor = computed(
  () => `color-mix(in srgb, ${theme.value.primaryColor} 35%, transparent)`,
)

function sortFields(fields: DynamicFormField[]) {
  return [...fields].sort((a, b) => a.order - b.order)
}
</script>

<template>
  <div
    class="min-h-full w-full"
    :style="{ backgroundColor: theme.backgroundColor, color: theme.textColor }"
  >
    <div class="mx-auto flex w-full max-w-xl flex-col gap-10 px-6 py-12">
      <header class="flex flex-col gap-4">
        <a
          v-if="institutionName && institutionUrl"
          :href="institutionUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="w-fit text-sm font-semibold underline-offset-4 hover:underline"
          :style="{ color: theme.primaryColor }"
        >
          {{ institutionName }}
        </a>
        <p
          v-else-if="institutionName"
          class="text-sm font-semibold"
          :style="{ color: theme.primaryColor }"
        >
          {{ institutionName }}
        </p>
        <span
          class="h-1.5 w-12 rounded-full"
          :style="{ backgroundColor: theme.primaryColor }"
        />
        <h1 class="text-3xl font-bold tracking-tight wrap-break-word">
          {{ title }}
        </h1>
        <p
          v-if="description"
          class="text-base leading-relaxed whitespace-pre-line opacity-80"
        >
          {{ description }}
        </p>
      </header>

      <section class="flex flex-col gap-4">
        <h2
          class="text-xs font-semibold tracking-[0.14em] uppercase"
          :style="{ color: `color-mix(in srgb, ${theme.secondaryColor} 45%, ${theme.textColor})` }"
        >
          Inscrições
        </h2>

        <p
          v-if="sortedOffers.length === 0"
          class="text-sm opacity-70"
        >
          Nenhuma oferta disponível no momento.
        </p>

        <article
          v-for="offer in sortedOffers"
          :key="offer.id"
          class="flex flex-col gap-3 rounded-2xl border p-5"
          :style="{ borderColor: offerBorderColor }"
        >
          <h3 class="text-lg font-semibold wrap-break-word">
            {{ offer.title }}
          </h3>
          <p
            v-if="offer.summary"
            class="text-sm whitespace-pre-line opacity-80"
          >
            {{ offer.summary }}
          </p>

          <div
            v-if="offer.locationOrFormat || offer.maxSlots"
            class="flex flex-wrap gap-2 text-xs font-medium"
          >
            <span
              v-if="offer.locationOrFormat"
              class="rounded-full px-3 py-1"
              :style="{ backgroundColor: offerBorderColor }"
            >
              {{ offer.locationOrFormat }}
            </span>
            <span
              v-if="offer.maxSlots"
              class="rounded-full px-3 py-1"
              :style="{ backgroundColor: offerBorderColor }"
            >
              {{ offer.maxSlots }} vagas
            </span>
          </div>

          <ul
            v-if="offer.formFieldsSchema.length"
            class="flex flex-col gap-1 text-sm opacity-80"
          >
            <li
              v-for="field in sortFields(offer.formFieldsSchema)"
              :key="field.id"
            >
              {{ field.label }}<span v-if="field.required">*</span>
            </li>
          </ul>
        </article>
      </section>
    </div>
  </div>
</template>
