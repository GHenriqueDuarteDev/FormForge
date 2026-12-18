<script setup lang="ts">
import type { DynamicFormField } from '#shared/types/form-fields'
import type { LandingPageStatus } from '#shared/types/landing-page'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
  breadcrumb: {
    title: 'Detalhes da landing page',
  },
})

const route = useRoute()
const { landingPage, pending, error, refresh } = await useLandingPage(() => route.params.id as string)

const statusLabel: Record<LandingPageStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicada',
  UNPUBLISHED: 'Despublicada',
}

const latestVersion = computed(() => {
  const snapshots = landingPage.value?.snapshots ?? []
  if (snapshots.length === 0) {
    return null
  }

  return Math.max(...snapshots.map(snapshot => snapshot.versionNumber))
})

const isPublished = computed(() => landingPage.value?.status === 'PUBLISHED')

function fieldsInOrder(fields: DynamicFormField[]) {
  return [...fields].sort((a, b) => a.order - b.order)
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div
      v-if="error"
      class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <p>Não foi possível carregar os detalhes da landing page.</p>
      <Button
        class="mt-3"
        variant="outline"
        size="sm"
        @click="refresh()"
      >
        Tentar novamente
      </Button>
    </div>

    <div
      v-else-if="pending"
      class="text-sm text-muted-foreground"
    >
      Carregando detalhes...
    </div>

    <template v-else-if="landingPage">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight">
            {{ landingPage.title }}
          </h1>
          <p class="text-sm text-muted-foreground">
            /{{ landingPage.slug }} · {{ statusLabel[landingPage.status] }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Button
            as-child
            size="sm"
          >
            <NuxtLink :to="`/builder/${landingPage.id}`">
              Editar
            </NuxtLink>
          </Button>
          <Button
            as-child
            size="sm"
            variant="outline"
          >
            <NuxtLink :to="`/analytics/${landingPage.id}`">
              Análises
            </NuxtLink>
          </Button>
          <Button
            as-child
            size="sm"
            variant="outline"
          >
            <NuxtLink :to="`/p/${landingPage.slug}`">
              Página pública
            </NuxtLink>
          </Button>
        </div>
      </div>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-medium">
          Descrição
        </h2>
        <p
          v-if="landingPage.description"
          class="whitespace-pre-line text-sm text-muted-foreground"
        >
          {{ landingPage.description }}
        </p>
        <p
          v-else
          class="text-sm text-muted-foreground"
        >
          Sem descrição.
        </p>
      </section>

      <div class="grid gap-3 text-sm md:grid-cols-3">
        <div class="rounded-md border p-3">
          <p class="text-muted-foreground">
            Versão
          </p>
          <p class="text-lg font-medium">
            {{ latestVersion ?? 'Nenhuma' }}
          </p>
        </div>
        <div class="rounded-md border p-3">
          <p class="text-muted-foreground">
            Publicada
          </p>
          <p class="text-lg font-medium">
            {{ isPublished ? 'Sim' : 'Não' }}
          </p>
        </div>
        <div class="rounded-md border p-3">
          <p class="text-muted-foreground">
            Visualizações
          </p>
          <p class="text-lg font-medium">
            {{ landingPage.totalViews }}
          </p>
        </div>
        <div class="rounded-md border p-3">
          <p class="text-muted-foreground">
            Snapshot ativo
          </p>
          <p class="text-lg font-medium">
            {{ landingPage.activeSnapshotId ?? 'Nenhum' }}
          </p>
        </div>
        <div class="rounded-md border p-3">
          <p class="text-muted-foreground">
            Atualizado em
          </p>
          <p class="text-lg font-medium">
            {{ formatDate(landingPage.updatedAt) }}
          </p>
        </div>
      </div>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-medium">
          Ofertas ({{ landingPage.offers.length }})
        </h2>
        <ul
          v-if="landingPage.offers.length"
          class="space-y-2"
        >
          <li
            v-for="offer in landingPage.offers"
            :key="offer.id"
            class="rounded-md border p-3"
          >
            <p class="font-medium">
              {{ offer.title }}
            </p>
            <p
              v-if="offer.summary"
              class="text-sm text-muted-foreground"
            >
              {{ offer.summary }}
            </p>
            <ul
              v-if="offer.formFieldsSchema.length"
              class="mt-3 space-y-2"
            >
              <li
                v-for="(field, index) in fieldsInOrder(offer.formFieldsSchema)"
                :key="field.id"
                class="text-sm"
              >
                <span class="font-medium">{{ index + 1 }}. {{ field.label }}</span>
                <span class="text-muted-foreground">
                  · {{ field.type }}
                  <span v-if="field.required">· obrigatório</span>
                </span>
              </li>
            </ul>
            <p
              v-else
              class="mt-2 text-xs text-muted-foreground"
            >
              Nenhuma pergunta.
            </p>
          </li>
        </ul>
        <p
          v-else
          class="text-sm text-muted-foreground"
        >
          Nenhuma oferta cadastrada.
        </p>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-lg font-medium">
          Snapshots ({{ landingPage.snapshots.length }})
        </h2>
        <ul
          v-if="landingPage.snapshots.length"
          class="space-y-2"
        >
          <li
            v-for="snapshot in landingPage.snapshots"
            :key="snapshot.id"
            class="rounded-md border p-3 text-sm"
          >
            Versão {{ snapshot.versionNumber }} ·
            {{ new Date(snapshot.publishedAt).toLocaleString('pt-BR') }}
          </li>
        </ul>
        <p
          v-else
          class="text-sm text-muted-foreground"
        >
          Nenhuma versão publicada.
        </p>
      </section>
    </template>

    <p
      v-else
      class="text-sm text-muted-foreground"
    >
      Landing page não encontrada.
    </p>
  </div>
</template>
