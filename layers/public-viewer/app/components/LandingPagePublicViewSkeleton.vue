<template>
  <div
    class="min-h-screen w-full bg-background"
    aria-busy="true"
    aria-live="polite"
  >
    <span class="sr-only">Carregando...</span>
    <div class="mx-auto flex w-full max-w-xl flex-col gap-10 px-6 py-12">
      <header class="flex flex-col gap-4">
        <Skeleton class="h-4 w-36" />
        <Skeleton class="h-1.5 w-12 rounded-full" />
        <Skeleton class="h-9 w-4/5" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-2/3" />
      </header>

      <section class="flex flex-col gap-4">
        <Skeleton class="h-4 w-24" />
        <article
          v-for="index in 3"
          :key="index"
          class="flex flex-col gap-3 rounded-2xl border p-5"
        >
          <Skeleton class="h-6 w-3/4" />
          <Skeleton class="h-4 w-full" />
          <div class="flex gap-2">
            <Skeleton class="h-6 w-24 rounded-full" />
            <Skeleton class="h-6 w-20 rounded-full" />
          </div>
          <Skeleton class="h-4 w-1/2" />
          <Skeleton class="h-4 w-2/3" />
        </article>
      </section>
    </div>
  </div>
</template>
