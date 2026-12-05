import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Porta fixa do cadastro: o frontend-dashboard usa a 5173 e o totem, a 5174.
  server: {
    port: 5175,
    strictPort: true,
  },
})
