import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const loading = ref(true)

  const isAuthenticated = computed(() => user.value !== null)

  async function initialize() {
    const supabase = useSupabaseClient()
    loading.value = true

    const { data: { session } } = await supabase.auth.getSession()
    user.value = session?.user ?? null
    accessToken.value = session?.access_token ?? null

    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
      accessToken.value = session?.access_token ?? null
    })

    loading.value = false
  }

  async function signInWithGoogle() {
    const supabase = useSupabaseClient()
    const config = useRuntimeConfig()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${config.public.appUrl}/auth/callback`,
      },
    })
    if (error) {
      throw error
    }
  }

  async function signInWithApple() {
    const supabase = useSupabaseClient()
    const config = useRuntimeConfig()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: `${config.public.appUrl}/auth/callback`,
      },
    })
    if (error) {
      throw error
    }
  }

  async function signOut() {
    const supabase = useSupabaseClient()
    await supabase.auth.signOut()
    user.value = null
    accessToken.value = null
  }

  return {
    user,
    accessToken,
    loading,
    isAuthenticated,
    initialize,
    signInWithGoogle,
    signInWithApple,
    signOut,
  }
})

export function useAuth() {
  const authStore = useAuthStore()

  async function handleOAuthCallback() {
    const supabase = useSupabaseClient()
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) {
      throw error
    }
    authStore.user = session?.user ?? null
    authStore.accessToken = session?.access_token ?? null
    return session
  }

  return {
    ...storeToRefs(authStore),
    signInWithGoogle: authStore.signInWithGoogle,
    signInWithApple: authStore.signInWithApple,
    signOut: authStore.signOut,
    handleOAuthCallback,
    initialize: authStore.initialize,
  }
}
