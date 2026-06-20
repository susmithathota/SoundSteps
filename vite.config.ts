import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const enablePwa = process.env.VITE_ENABLE_PWA === 'true'

export default defineConfig({
  plugins: [
    react(),
    enablePwa &&
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'app-icon.svg'],
        manifest: {
          name: 'SoundSteps Phonics Practice',
          short_name: 'SoundSteps',
          description: 'Private, low-cost listen-and-spell practice that runs on your device.',
          theme_color: '#0b6b61',
          background_color: '#f7f5ef',
          display: 'standalone',
          start_url: '/',
          icons: [
            {
              src: '/app-icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        },
      }),
  ],
})
