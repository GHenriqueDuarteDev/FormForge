<template>
  <div
    class="flex flex-col gap-2"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <div
      v-for="index in 4"
      :key="index"
      class="flex items-center gap-3 rounded-lg border bg-background/90 px-3 py-3"
    >
      <Skeleton class="size-11" />
      <Skeleton class="size-7 rounded-full" />
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton class="h-4 w-2/3" />
        <Skeleton class="h-3 w-24" />
      </div>
    </div>
  </div>
</template>
