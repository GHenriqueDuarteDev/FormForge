<template>
  <aside
    class="flex flex-col gap-3"
    aria-busy="true"
    aria-live="polite"
    aria-label="Carregando indicadores"
  >
    <span class="sr-only">Carregando...</span>
    <AeroGlassCard
      v-for="index in 5"
      :key="index"
      class="items-start gap-2 p-4 text-left"
    >
      <Skeleton class="h-4 w-24" />
      <Skeleton class="h-8 w-16" />
      <Skeleton class="h-3 w-full" />
    </AeroGlassCard>
  </aside>
</template>
