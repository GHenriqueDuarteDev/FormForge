<script setup lang="ts">
import OfferFormFieldsReorder from '../../components/OfferFormFieldsReorder.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
  breadcrumb: {
    title: 'Edição',
  },
})

const route = useRoute()
const { landingPage, pending, error, refresh } = await useLandingPage(() => route.params.id as string)

const offerWithFields = computed(() => {
  const offers = landingPage.value?.offers ?? []
  return offers.find(offer => offer.formFieldsSchema.length > 0) ?? null
})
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
      <OfferFormFieldsReorder
        v-if="offerWithFields"
        :landing-page-id="landingPage.id"
        :offer="offerWithFields"
        @saved="refresh()"
      />
      <section
        v-else
        class="rounded-xl border border-dashed p-4 text-sm text-muted-foreground"
      >
        Nenhuma oferta com perguntas para reordenar. Use a LP
        <code class="rounded bg-muted px-1 py-0.5 text-xs">dnd-form-fields-demo</code>
        do seed para testar o drag and drop.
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
