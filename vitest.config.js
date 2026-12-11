import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import academyContent from './build/academy-content.js'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  root,
  plugins: [academyContent({ root: fileURLToPath(new URL('./src/academy/content', import.meta.url)) })],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}', 'build/**/*.test.js'],
    clearMocks: true,
  },
})
