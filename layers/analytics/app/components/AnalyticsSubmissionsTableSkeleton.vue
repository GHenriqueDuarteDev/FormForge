<template>
  <div
    class="flex flex-col gap-2"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <div
      v-for="index in 8"
      :key="index"
      class="grid grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] gap-3 py-2"
    >
      <Skeleton class="h-4 w-24" />
      <Skeleton class="h-4 w-3/4" />
      <Skeleton class="h-4 w-2/3" />
    </div>
  </div>
</template>
