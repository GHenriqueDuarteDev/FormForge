import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const baseAppDir = fileURLToPath(new URL('./layers/base/app', import.meta.url))

const siteTitle = 'FormForge'
const siteDescription = 'Plataforma de gestão de fichas de inscrição e landing pages dinâmicas.'
const appUrl = (process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '')
const ogImageUrl = `${appUrl}/og-formforge.png`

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
      title: siteTitle,
      titleTemplate: '',
      link: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/logo-formforge-symbol.svg',
        },
        {
          rel: 'icon',
          href: '/favicon.ico',
          sizes: 'any',
        },
        {
          rel: 'apple-touch-icon',
          href: '/apple-touch-icon.png',
        },
      ],
      meta: [
        {
          name: 'description',
          content: siteDescription,
        },
        { property: 'og:title', content: siteTitle },
        { property: 'og:description', content: siteDescription },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: siteTitle },
        { property: 'og:locale', content: 'pt_BR' },
        { property: 'og:image', content: ogImageUrl },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: siteTitle },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: siteTitle },
        { name: 'twitter:description', content: siteDescription },
        { name: 'twitter:image', content: ogImageUrl },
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
      '* * * * *': ['flushViews'], // a cada minuto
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
