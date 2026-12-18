import { fileURLToPath } from 'node:url'

const tailwindCss = fileURLToPath(
  new URL('./app/assets/css/tailwind.css', import.meta.url),
)

export default defineNuxtConfig({
  css: [tailwindCss],
})
