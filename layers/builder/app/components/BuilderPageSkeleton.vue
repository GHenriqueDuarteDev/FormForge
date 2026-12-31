<template>
  <div
    class="flex flex-col gap-6"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>

    <header class="flex flex-col gap-4 px-4 py-3 md:flex-row md:items-end md:justify-between">
      <div class="flex max-w-2xl flex-col gap-2">
        <Skeleton class="h-8 w-80 max-w-full" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-2/3" />
      </div>
      <div class="flex flex-wrap gap-2">
        <Skeleton class="h-11 w-28" />
        <Skeleton class="h-11 w-28" />
        <Skeleton class="h-11 w-40" />
      </div>
    </header>

    <div class="grid gap-6 xl:grid-cols-[29rem_minmax(0,1fr)_29rem]">
      <aside class="flex flex-col gap-6">
        <Card class="gap-4 p-4">
          <Skeleton class="h-5 w-24" />
          <Skeleton class="h-4 w-40" />
          <div class="flex flex-col gap-2">
            <Skeleton class="h-4 w-16" />
            <Skeleton class="h-11 w-full" />
          </div>
          <div class="flex flex-col gap-2">
            <Skeleton class="h-4 w-32" />
            <Skeleton class="h-11 w-full" />
          </div>
          <div class="flex flex-col gap-2">
            <Skeleton class="h-4 w-24" />
            <Skeleton class="h-32 w-full" />
          </div>
        </Card>

        <Card class="gap-3 p-4">
          <div class="flex items-center justify-between gap-2">
            <div class="flex flex-col gap-2">
              <Skeleton class="h-5 w-20" />
              <Skeleton class="h-4 w-40" />
            </div>
            <Skeleton class="h-11 w-24" />
          </div>
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
        </Card>
      </aside>

      <section class="flex flex-col gap-3">
        <div class="flex flex-col gap-2">
          <Skeleton class="h-5 w-16" />
          <Skeleton class="h-4 w-56" />
        </div>
        <Skeleton class="mx-auto h-176 w-full max-w-sm rounded-[2rem]" />
      </section>

      <aside class="flex flex-col gap-6">
        <Card class="gap-4 p-4">
          <Skeleton class="h-5 w-16" />
          <Skeleton class="h-4 w-48" />
          <div class="grid grid-cols-2 gap-3">
            <Skeleton
              v-for="index in 4"
              :key="index"
              class="h-16 w-full"
            />
          </div>
        </Card>

        <Card class="gap-3 p-4">
          <Skeleton class="h-5 w-24" />
          <Skeleton class="h-4 w-40" />
          <Skeleton class="h-16 w-full" />
          <OfferFormFieldsReorderSkeleton />
        </Card>
      </aside>
    </div>
  </div>
</template>
