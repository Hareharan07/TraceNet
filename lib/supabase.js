import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://krymwrqvhtchowfykyqe.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtyeW13cnF2aHRjaG93ZnlreXFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3MzY4NDQsImV4cCI6MjA3NTMxMjg0NH0.T27K9UIBbWlQs86X4GjH4DQOCl-ejPcUa08Nj0lmTiU'

export const supabase = createClient(supabaseUrl, supabaseKey)
