import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // amazon-cognito-identity-js espera `global` (Node); no navegador é globalThis.
  define: { global: 'globalThis' },
})
