import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const baseAppDir = fileURLToPath(new URL('./layers/base/app', import.meta.url))

export default defineNuxtConfig({
  modules: ['shadcn-nuxt', 'nuxt-auth-utils', '@nuxt/eslint', '@pinia/nuxt'],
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
  runtimeConfig: {
    databaseHost: '',
    databasePort: '3306',
    databaseUser: '',
    databasePassword: '',
    databaseName: '',
    ipHashSecret: '',
    public: {
      appUrl: 'http://localhost:3000',
    },
  },
  alias: {
    '@': baseAppDir,
    '~': baseAppDir,
  },
  compatibilityDate: '2025-07-15',
  nitro: {
    experimental: {
      tasks: true,
    },
    scheduledTasks: {
      '* * * * *': ['flush-views'], // a cada minuto
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['@unovis/vue', '@unovis/ts'],
    },
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
  shadcn: {
    prefix: '',
    componentDir: './layers/base/app/components/ui',
  },
})
