import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  plugins: [
    ...(process.env.LAN_HTTPS ? [basicSsl()] : []), // zelfgetekend https, alleen als LAN_HTTPS=1
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Yuka-clone',
        short_name: 'Scanner',
        description: 'Scan een streepjescode en zie direct hoe gezond een product is.',
        lang: 'nl',
        theme_color: '#0f1110',
        background_color: '#0f1110',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/(world|images)\.openfoodfacts\.org\/.*/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'off', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
})
