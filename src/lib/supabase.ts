import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Create Supabase client with improved configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'veiwey_auth_token',
    storage: window.localStorage,
    detectSessionInUrl: true,
    debug: true // Enable debug mode temporarily to help with troubleshooting
  },
  global: {
    headers: {
      'x-application-name': 'veiwey'
    }
  }
});

// Create channel for real-time updates with improved error handling and retry logic
let retryCount = 0;
const maxRetries = 3;
const retryDelay = 1000; // Start with 1 second delay

// Export helper for debugging
export const debugSupabase = {
  async checkAuth() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return { session, error: null };
    } catch (error) {
      console.error('Auth check failed:', error);
      return { session: null, error };
    }
  },
  
  async checkProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Profile check failed:', error);
      return { data: null, error };
    }
  },
  
  async checkStorage() {
    try {
      const { data, error } = await supabase.storage
        .from('posts')
        .list();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Storage check failed:', error);
      return { data: null, error };
    }
  }
};