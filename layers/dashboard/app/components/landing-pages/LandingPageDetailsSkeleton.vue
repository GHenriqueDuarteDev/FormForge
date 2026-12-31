<template>
  <div
    class="flex min-h-0 flex-1 flex-col gap-3"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>

    <div class="flex flex-col gap-4 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-2">
        <Skeleton class="h-8 w-64" />
        <Skeleton class="h-4 w-full max-w-xl" />
        <Skeleton class="h-4 w-2/3 max-w-lg" />
      </div>
      <Skeleton class="h-11 w-32" />
    </div>

    <Card class="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)] lg:items-stretch">
      <div class="flex flex-col justify-center gap-3">
        <Skeleton class="h-8 w-56" />
        <Skeleton class="h-4 w-48" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-3/4" />
      </div>
      <div class="flex items-center justify-center gap-2 lg:grid lg:h-full lg:grid-rows-2">
        <Skeleton class="size-12" />
        <Skeleton class="size-12" />
      </div>
      <Card class="min-h-full p-3">
        <div class="grid h-full grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <Skeleton
            v-for="index in 4"
            :key="index"
            class="h-16 w-full"
          />
        </div>
      </Card>
    </Card>

    <div class="flex justify-end gap-3">
      <Skeleton
        v-for="index in 4"
        :key="index"
        class="size-8 rounded-full"
      />
    </div>

    <Card class="flex flex-1 flex-col gap-3 p-4">
      <div class="flex items-center justify-between gap-2">
        <Skeleton class="h-6 w-28" />
        <Skeleton class="h-11 w-36" />
      </div>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card
          v-for="index in 3"
          :key="index"
          class="gap-2 p-4"
        >
          <Skeleton class="h-5 w-3/4" />
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-2/3" />
          <Skeleton class="h-4 w-1/2" />
          <Skeleton class="mt-2 h-4 w-32" />
        </Card>
      </div>
    </Card>
  </div>
</template>
