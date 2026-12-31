import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    // Os testes de ponta a ponta sao do Playwright e nao rodam aqui. Os de
    // banco precisam do projeto Supabase de teste no ar e tem config
    // propria — ver vitest.banco.config.mts. Ficam de fora pelo TIPO, em qualquer
    // pasta: uma copia deles em `out/` ja rodou aqui, contra o projeto de teste
    // hospedado (change painel-de-eventos, Q11).
    exclude: [
      'node_modules/**',
      '**/tests/e2e/**',
      '**/tests/politicas/**',
      '**/tests/banco/**',
      'out/**',
      '.next/**',
    ],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
