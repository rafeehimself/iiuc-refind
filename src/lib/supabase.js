import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Used by App.jsx to show a setup screen when .env is missing
export const isConfigured = Boolean(url && key)

// Only the publishable key goes in the frontend. Never use the secret / service_role key here.
export const supabase = createClient(url || 'http://localhost:54321', key || 'missing-key')
