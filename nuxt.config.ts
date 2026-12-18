export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  devtools: { enabled: true },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: {
        lang: 'pt-BR',
        class: 'dark',
      },
      title: 'FormForge',
      titleTemplate: '',
      meta: [
        {
          name: 'description',
          content:
            'Plataforma de gestão de fichas de inscrição e landing pages dinâmicas.',
        },
      ],
    },
  },
  compatibilityDate: '2025-07-15',
  eslint: {
    config: {
      stylistic: true,
    },
  },
})
