/**
 * Server Supabase helper
 * Provides a server-side Supabase client factory that uses Next.js cookies store.
 * Used in server-side contexts (middleware, server components).
 */
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name) {
        try {
          return cookieStore.get(name)?.value
        } catch {
          return undefined
        }
      },
      set(name, value, options) {
        try {
          cookieStore.set({ name, value, ...options })
        } catch {
          // ignore — happens on server render
        }
      },
      remove(name, options) {
        try {
          cookieStore.set({ name, value: '', ...options })
        } catch {
          // ignore
        }
      },
    },
  })
}
