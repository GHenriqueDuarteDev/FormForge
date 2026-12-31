<template>
  <div
    class="flex min-h-0 flex-1 flex-col gap-6"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>

    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-2">
        <Skeleton class="h-9 w-64" />
        <Skeleton class="h-4 w-full max-w-xl" />
      </div>
      <div class="flex flex-wrap gap-2">
        <Skeleton class="h-11 w-24" />
        <Skeleton class="h-11 w-28" />
        <Skeleton class="h-11 w-36" />
      </div>
    </div>

    <Card class="gap-4 p-5">
      <Skeleton class="h-4 w-48" />
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton
          v-for="index in 4"
          :key="index"
          class="h-16 w-full"
        />
      </div>
    </Card>

    <div class="flex justify-end gap-4">
      <Skeleton
        v-for="index in 4"
        :key="index"
        class="h-8 w-24"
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
          <Skeleton class="h-4 w-24" />
          <Skeleton class="mt-2 h-4 w-32" />
        </Card>
      </div>
    </Card>
  </div>
</template>
