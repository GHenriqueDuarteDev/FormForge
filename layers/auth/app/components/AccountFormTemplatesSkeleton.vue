<template>
  <div
    class="flex flex-col gap-2"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <Skeleton
      v-for="index in 5"
      :key="index"
      class="h-12 w-full"
    />
  </div>
</template>
