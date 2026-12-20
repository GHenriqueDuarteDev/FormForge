<script setup lang="ts">
import type { OfferListItem } from '#shared/types/offers'
import OfferFormFieldsReorder from './OfferFormFieldsReorder.vue'

defineProps<{
  landingPageId: string
  offer: OfferListItem | null
}>()

const emit = defineEmits<{
  changed: []
}>()
</script>

<template>
  <section class="flex flex-col gap-3 rounded-xl border border-border/80 p-4">
    <header>
      <h2 class="text-sm font-semibold">
        Perguntas
      </h2>
      <p class="truncate text-xs text-muted-foreground">
        {{ offer ? offer.title : 'Nenhuma oferta selecionada' }}
      </p>
    </header>

    <p
      v-if="!offer"
      class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
    >
      Selecione uma oferta na lista à esquerda para ajustar as perguntas.
    </p>

    <Tabs
      v-else
      :key="offer.id"
      default-value="order"
    >
      <TabsList class="w-full">
        <TabsTrigger value="order">
          Ordem
        </TabsTrigger>
        <TabsTrigger value="edit">
          Editar
        </TabsTrigger>
      </TabsList>

      <TabsContent value="order">
        <OfferFormFieldsReorder
          v-if="offer.formFieldsSchema.length"
          :landing-page-id="landingPageId"
          :offer="offer"
          @saved="emit('changed')"
        />
        <p
          v-else
          class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
        >
          Sem perguntas para ordenar. Adicione na aba Editar.
        </p>
      </TabsContent>

      <TabsContent value="edit">
        <BuilderOfferFieldsEditor
          :landing-page-id="landingPageId"
          :offer="offer"
          @changed="emit('changed')"
        />
      </TabsContent>
    </Tabs>
  </section>
</template>
