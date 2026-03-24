/**
 * Browser Supabase helper
 * Exposes a client factory for browser/client-side components using Supabase.
 * Usage: import { createClient } from '@/utils/supabase/client'
 */
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const createClient = () => {
  return createBrowserClient(supabaseUrl, supabaseKey)
}
