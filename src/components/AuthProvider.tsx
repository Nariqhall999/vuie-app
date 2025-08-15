import React, { useEffect, useState } from 'react';
import { AuthContext } from '../lib/auth';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';
import { Onboarding } from './Onboarding';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        console.log('Initializing auth...');
        
        // Set a timeout to prevent infinite loading
        const timeoutId = setTimeout(() => {
          if (mounted) {
            console.log('Auth initialization timeout, proceeding without user');
            setLoading(false);
          }
        }, 10000); // 10 second timeout

        // Check active sessions
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        // Clear timeout if we get a response
        clearTimeout(timeoutId);
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          // Don't throw error, just proceed without user
          if (mounted) {
            setUser(null);
            setLoading(false);
          }
          return;
        }
        
        if (!mounted) return;
        
        console.log('Session check complete:', session?.user?.id || 'No session');
        
        if (session?.user) {
          setUser(session.user);
          
          // Check if profile exists and onboarding is completed
          try {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('onboarding_completed')
              .eq('id', session.user.id)
              .single();

            if (profileError) {
              console.log('Profile not found, will be created by trigger');
              // Profile will be created by database trigger
              setShowOnboarding(true);
            } else if (profile && !profile.onboarding_completed) {
              console.log('Profile exists but onboarding not completed');
              setShowOnboarding(true);
            } else {
              console.log('Profile exists and onboarding completed');
              setShowOnboarding(false);
            }
          } catch (profileErr) {
            console.error('Profile check error:', profileErr);
            // Don't block the user, just skip onboarding
            setShowOnboarding(false);
          }
        } else {
          setUser(null);
          setShowOnboarding(false);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to initialize auth'));
          // Don't stay in loading state forever
          setUser(null);
        }
      } finally {
        if (mounted) {
          console.log('Setting loading to false');
          setLoading(false);
        }
      }
    }

    // Initialize auth
    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.id || 'No session');
      
      if (!mounted) return;
      
      if (session?.user) {
        setUser(session.user);
        
        // For new signups, show onboarding
        if (event === 'SIGNED_UP') {
          setShowOnboarding(true);
        } else {
          // Check onboarding status for existing users
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('onboarding_completed')
              .eq('id', session.user.id)
              .single();

            if (!profile || !profile.onboarding_completed) {
              setShowOnboarding(true);
            }
          } catch (err) {
            console.error('Profile check error on auth change:', err);
            // Don't block the user
            setShowOnboarding(false);
          }
        }
      } else {
        setUser(null);
        setShowOnboarding(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, username: string) => {
    try {
      setError(null);
      console.log('Starting signup process...');
      
      // Check if username is already taken
      const { data: existingUsers, error: checkError } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .limit(1);

      if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "not found" which is fine
        console.error('Username check error:', checkError);
        throw checkError;
      }

      if (existingUsers && existingUsers.length > 0) {
        throw new Error('Username is already taken');
      }

      // Sign up the user
      const { error: signUpError, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          }
        }
      });
      
      if (signUpError) throw signUpError;
      console.log('Signup successful:', data.user?.id);

      // Show onboarding for new users
      if (data.user) {
        setShowOnboarding(true);
      }
    } catch (err) {
      console.error('Signup error:', err);
      throw err;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      console.log('Starting signin process...');
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      console.log('Signin successful');
    } catch (err) {
      console.error('Signin error:', err);
      throw err;
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      console.log('Starting signout process...');
      
      // Clear local state immediately
      setUser(null);
      setShowOnboarding(false);
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Supabase signout error:', error);
        throw error;
      }

      // Clear local storage
      try {
        localStorage.removeItem('veiwey_auth_token');
        localStorage.removeItem('supabase.auth.token');
        
        // Clear all Supabase auth related items
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('sb-') || key.includes('supabase')) {
            localStorage.removeItem(key);
          }
        });
      } catch (storageError) {
        console.warn('Error clearing localStorage:', storageError);
      }
      
      console.log('Signout successful');
      
      // No need to reload - state is already cleared
      
    } catch (err) {
      console.error('Signout error:', err);
      // Even if Supabase signout fails, clear local state
      setUser(null);
      setShowOnboarding(false);
      throw err;
    }
  };

  // Show error state if there's an error
  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-vuie-black text-vuie-white p-6">
        <h2 className="text-xl font-bold mb-4">Something went wrong</h2>
        <p className="text-vuie-gray mb-6 text-center">{error.message}</p>
        <button
          onClick={() => {
            setError(null);
            setLoading(false); // Force exit loading state
            window.location.reload();
          }}
          className="btn-vuie px-6 py-3 rounded-lg font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Show loading state with timeout
  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-vuie-black text-vuie-white">
        <img
          src="/image0.png"
          alt="Vuie Logo"
          className="w-16 h-16 mb-6 rounded-2xl animate-pulse"
        />
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-gradient mb-4"></div>
        <p className="text-vuie-gray">Loading Vuie...</p>
        <button
          onClick={() => {
            console.log('Force exit loading state');
            setLoading(false);
          }}
          className="mt-4 px-4 py-2 bg-vuie-dark-gray text-vuie-white rounded-lg text-sm hover:bg-vuie-dark-gray/80"
        >
          Skip Loading
        </button>
      </div>
    );
  }

  if (showOnboarding) {
    return (
      <Onboarding
        onComplete={() => setShowOnboarding(false)}
        onSkip={() => setShowOnboarding(false)}
      />
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}