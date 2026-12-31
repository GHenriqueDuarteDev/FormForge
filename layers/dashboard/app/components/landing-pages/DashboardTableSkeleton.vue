<template>
  <div
    class="flex flex-col gap-3 py-2"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <div class="grid grid-cols-[minmax(0,1.4fr)_7rem_minmax(0,1fr)_8rem_2.75rem] gap-3 px-2">
      <Skeleton class="h-4 w-16" />
      <Skeleton class="h-4 w-14" />
      <Skeleton class="h-4 w-20" />
      <Skeleton class="h-4 w-24" />
      <Skeleton class="h-4 w-6" />
    </div>
    <div
      v-for="index in 8"
      :key="index"
      class="grid grid-cols-[minmax(0,1.4fr)_7rem_minmax(0,1fr)_8rem_2.75rem] items-center gap-3 px-2 py-2"
    >
      <Skeleton class="h-4 w-3/4" />
      <Skeleton class="h-5 w-20 rounded-full" />
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-24" />
      <Skeleton class="size-11" />
    </div>
  </div>
</template>
