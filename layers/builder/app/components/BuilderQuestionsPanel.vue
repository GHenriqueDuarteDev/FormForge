<script setup lang="ts">
import type { OfferListItem } from '#shared/types/offers'
import OfferFormFieldsReorder from './OfferFormFieldsReorder.vue'

const props = defineProps<{
  landingPageId: string
  offer: OfferListItem | null
}>()

const emit = defineEmits<{
  changed: []
}>()

const defaultTab = computed(() =>
  props.offer && props.offer.formFieldsSchema.length === 0 ? 'edit' : 'order',
)
</script>

<template>
  <Card class="gap-3 p-4">
    <header>
      <h2 class="text-lg font-semibold">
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
      :default-value="defaultTab"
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
  </Card>
</template>
