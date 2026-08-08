import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let supabaseClient: SupabaseClient | null = null

export function useSupabaseClient(): SupabaseClient {
  if (supabaseClient) {
    return supabaseClient
  }

  const config = useRuntimeConfig()
  supabaseClient = createClient(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey,
  )
  return supabaseClient
}
