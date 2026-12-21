<script setup lang="ts">
const { draft } = storeToRefs(useBuilderDraftStore())
</script>

<template>
  <section class="flex flex-col gap-4 rounded-xl border border-border/80 p-4">
    <header>
      <h2 class="text-sm font-semibold">
        Conteúdo
      </h2>
      <p class="text-xs text-muted-foreground">
        Fica em rascunho até você salvar.
      </p>
    </header>

    <div class="flex flex-col gap-2">
      <Label for="builder-title">Título</Label>
      <Input
        id="builder-title"
        v-model="draft.title"
        placeholder="Ex.: Semana da Tecnologia"
      />
    </div>

    <div class="flex flex-col gap-2">
      <Label for="builder-slug">Endereço (slug)</Label>
      <Input
        id="builder-slug"
        v-model="draft.slug"
        placeholder="semana-da-tecnologia"
      />
      <p class="text-xs text-muted-foreground">
        /p/{{ draft.slug || "..." }}
      </p>
    </div>

    <div class="flex flex-col gap-2">
      <Label for="builder-description">Descrição</Label>
      <Textarea
        id="builder-description"
        v-model="draft.description"
        class="min-h-32"
        placeholder="Explique do que se trata esta página."
      />
    </div>
  </section>
</template>
