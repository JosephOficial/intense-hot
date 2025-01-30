import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const supabaseUrl = "https://zghvcuigadcamheqnaxg.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnaHZjdWlnYWRjYW1oZXFuYXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzIyMTc2OTgsImV4cCI6MjA0Nzc5MzY5OH0.XYIGNBJhsacK9P_mBtG5jyyubTMoYDlFa84qdE6bp-I";

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${supabaseKey}`
    },
  },
});