import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteMcp } from 'vite-mcp'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteMcp()],
})
