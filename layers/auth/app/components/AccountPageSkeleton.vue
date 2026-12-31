<template>
  <div
    class="flex flex-col gap-6"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>

    <Card class="flex-row items-center gap-4 p-4">
      <Skeleton class="size-16 rounded-full" />
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton class="h-5 w-40" />
        <Skeleton class="h-4 w-28" />
        <Skeleton class="h-4 w-48" />
      </div>
    </Card>

    <div class="grid items-start gap-4 xl:grid-cols-3">
      <Card class="gap-4 p-4">
        <Skeleton class="h-5 w-32" />
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-16" />
          <Skeleton class="h-11 w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-36" />
          <Skeleton class="h-11 w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-44" />
          <Skeleton class="h-11 w-full" />
        </div>
        <Skeleton class="h-11 w-24" />
      </Card>

      <Card class="gap-4 p-4">
        <Skeleton class="h-5 w-20" />
        <Skeleton class="h-4 w-full" />
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-11 w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-11 w-full" />
        </div>
        <Skeleton class="h-11 w-24" />
      </Card>

      <Card class="gap-4 p-4">
        <div class="flex items-center justify-between gap-2">
          <Skeleton class="h-5 w-44" />
          <Skeleton class="h-11 w-16" />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton
            v-for="index in 5"
            :key="index"
            class="h-12 w-full"
          />
        </div>
      </Card>
    </div>
  </div>
</template>
