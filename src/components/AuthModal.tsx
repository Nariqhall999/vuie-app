import React, { useState } from 'react';
import { X, Mail, Lock, User, Loader } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { AuthError } from '@supabase/supabase-js';
import { getAuthErrorMessage } from '../lib/auth';

interface AuthModalProps {
  onClose: () => void;
  action?: 'like' | 'comment' | 'post';
}

export function AuthModal({ onClose, action }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResetPassword, setShowResetPassword] = useState(false);
  
  const { signIn, signUp } = useAuth();

  const validateForm = () => {
    if (!email || !password) {
      setError('Please fill in all required fields');
      return false;
    }

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return false;
      }

      if (username.length < 3) {
        setError('Username must be at least 3 characters long');
        return false;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters long');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password, username);
        alert('Account created successfully! You can now sign in.');
        setIsSignUp(false);
      } else {
        await signIn(email, password);
        onClose();
      }
    } catch (err) {
      console.error('Authentication error:', err);
      
      if (err instanceof AuthError) {
        setError(getAuthErrorMessage(err));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setError(null);
    setShowResetPassword(false);
  };

  return (
    <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4 modal-enter">
      <div className="vuie-modal w-full max-w-md rounded-2xl p-6 mobile-shadow mobile-card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-vuie-white mobile-text-xl">
            {isSignUp ? 'Create Account' : 'Sign In'} - Veiewy
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-pink-glow"
          >
            <X size={24} className="text-vuie-white" />
          </button>
        </div>

        {action && (
          <p className="text-vuie-gray mb-4 mobile-text-base">
            Please {isSignUp ? 'sign up' : 'sign in'} to {action} on Veiewy
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-vuie-gray mb-2 mobile-text-sm">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                  placeholder="Choose a username"
                  required
                  minLength={3}
                />
                <User className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-vuie-gray mb-2 mobile-text-sm">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                placeholder="Enter your email"
                required
              />
              <Mail className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-vuie-gray mb-2 mobile-text-sm">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                placeholder="Enter your password"
                required
                minLength={6}
              />
              <Lock className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
            </div>
          </div>

          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-vuie-gray mb-2 mobile-text-sm">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                  placeholder="Confirm your password"
                  required
                />
                <Lock className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-vuie-pink/10 border border-vuie-pink/50 rounded-xl p-4 mobile-card">
              <p className="text-vuie-pink text-sm mobile-text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-vuie w-full py-3 rounded-xl disabled:opacity-50 flex items-center justify-center mobile-button mobile-transition mobile-focus"
          >
            {loading ? (
              <>
                <Loader className="animate-spin mr-2" size={18} />
                {isSignUp ? 'Creating Account...' : 'Signing In...'}
              </>
            ) : (
              <>{isSignUp ? 'Sign Up' : 'Sign In'}</>
            )}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-vuie-gray mobile-text-base">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                resetForm();
              }}
              className="text-vuie-purple hover:text-vuie-indigo hover:underline mobile-transition mobile-focus"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
          
          {!isSignUp && (
            <p className="text-vuie-gray text-sm mobile-text-sm">
              <button
                onClick={() => setShowResetPassword(true)}
                className="text-vuie-purple hover:text-vuie-indigo hover:underline mobile-transition mobile-focus"
              >
                Forgot your password?
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}