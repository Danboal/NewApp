export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL ?? '',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001',
      googleMapsApiKey: process.env.NUXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
      appUrl: process.env.NUXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    },
  },
  app: {
    head: {
      title: '家計簿共有',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, minimum-scale=1' },
        { name: 'description', content: '家計簿共有アプリケーション' },
      ],
    },
  },
  vite: {
    optimizeDeps: {
      include: ['@app/shared'],
    },
  },
  nitro: {
    preset: 'vercel',
  },
})
