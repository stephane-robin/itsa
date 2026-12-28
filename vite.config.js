import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Progressive Web App : manifeste + service worker générés à chaque "npm run build"
    VitePWA({
      registerType: 'autoUpdate', // une nouvelle version s'installe toute seule au prochain lancement
      includeAssets: ['apple-touch-icon.png', 'favicon-64.png'],
      manifest: {
        name: 'Itsa – Deutsch lernen',
        short_name: 'Itsa',
        description: 'Apprendre le vocabulaire allemand : quiz, révisions, genres et plus.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone', // plein écran, sans la barre d'adresse
        background_color: '#f9f9f9', // écran de démarrage (= --bg)
        theme_color: '#20b4b9', // barre du téléphone (= --accent)
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // fichiers mis en cache pour un démarrage instantané (la musique est exclue :
        // elle reste chargée depuis le réseau, seulement si on l'active)
        globPatterns: ['**/*.{js,css,html,png,jpg,jpeg,svg,webp,ico}'],
        globIgnores: ['**/musique.mp3'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024, // images jusqu'à 3 Mo
        navigateFallback: '/index.html', // /quiz, /revision… s'ouvrent aussi depuis le cache
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
