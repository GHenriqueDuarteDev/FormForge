<template>
  <div
    class="flex flex-col gap-6"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>

    <div class="flex flex-col gap-4 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-2">
        <Skeleton class="h-8 w-72" />
        <Skeleton class="h-4 w-48" />
        <Skeleton class="h-4 w-80 max-w-full" />
      </div>
      <Skeleton class="h-11 w-32" />
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card
        v-for="index in 4"
        :key="index"
        class="justify-center gap-3 p-4"
      >
        <Skeleton class="h-4 w-24" />
        <Skeleton class="h-8 w-20" />
      </Card>
      <Card class="items-center gap-3 p-4">
        <Skeleton class="h-4 w-24 self-start" />
        <Skeleton class="size-28 rounded-full" />
      </Card>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card class="gap-4 p-4">
        <Skeleton class="h-6 w-64" />
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="index in 3"
            :key="index"
            class="flex flex-col items-center gap-3 rounded-xl border p-3"
          >
            <Skeleton class="h-5 w-3/4 self-start" />
            <Skeleton class="size-28 rounded-full" />
            <div class="grid w-full grid-cols-3 gap-2">
              <Skeleton class="h-8 w-full" />
              <Skeleton class="h-8 w-full" />
              <Skeleton class="h-8 w-full" />
            </div>
          </div>
        </div>
      </Card>

      <Card class="gap-4 p-4">
        <Skeleton class="h-6 w-40" />
        <div class="flex flex-col gap-2">
          <Skeleton
            v-for="index in 3"
            :key="index"
            class="h-14 w-full"
          />
        </div>
      </Card>
    </div>

    <Card class="gap-4 p-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton class="h-6 w-28" />
        <div class="flex gap-2">
          <Skeleton class="h-11 w-56" />
          <Skeleton class="h-11 w-28" />
          <Skeleton class="h-11 w-28" />
        </div>
      </div>
      <AnalyticsSubmissionsTableSkeleton />
    </Card>
  </div>
</template>
