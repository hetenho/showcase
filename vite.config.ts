import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'optional-deps',
      resolveId(id) {
        // Allow vue and solid-js imports even if packages aren't installed
        if (id === 'vue' || id === 'solid-js' || id === 'solid-js/web') {
          // Return null to let Vite handle it, but it won't fail if missing due to @vite-ignore
          return null;
        }
      },
    },
  ],
  optimizeDeps: {
    exclude: ['vue', 'solid-js', 'solid-js/web'],
  },
})
