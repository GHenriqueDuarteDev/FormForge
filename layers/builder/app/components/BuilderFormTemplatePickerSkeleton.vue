<template>
  <div
    class="flex gap-2"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <Skeleton class="h-11 min-w-0 flex-1" />
    <Skeleton class="h-11 w-24" />
  </div>
</template>
