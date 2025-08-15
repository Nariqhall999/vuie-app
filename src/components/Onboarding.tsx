import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, Music, Users, Heart, ChevronRight, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface OnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

const INTERESTS = [
  { id: 'dance', label: 'Dance', icon: Video },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'comedy', label: 'Comedy', icon: Video },
  { id: 'lifestyle', label: 'Lifestyle', icon: Heart },
  { id: 'gaming', label: 'Gaming', icon: Video },
  { id: 'sports', label: 'Sports', icon: Video },
  { id: 'education', label: 'Education', icon: Users },
  { id: 'food', label: 'Food', icon: Heart }
];

const TUTORIAL_STEPS = [
  {
    title: 'Welcome to Veiwey!',
    description: 'Your new home for short-form videos and creative content.',
    image: 'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=800&h=600&fit=crop'
  },
  {
    title: 'Discover Content',
    description: 'Swipe up to browse videos, double tap to like, and follow creators you love.',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=600&fit=crop'
  },
  {
    title: 'Create & Share',
    description: 'Record videos, add music, and share your creativity with the world.',
    image: 'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=800&h=600&fit=crop'
  }
];

export function Onboarding({ onComplete, onSkip }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [contentType, setContentType] = useState<'videos' | 'music' | 'both'>('videos');
  const [postFrequency, setPostFrequency] = useState<'viewer' | 'creator' | 'both'>('viewer');

  const handleComplete = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('No user found');
      }

      // Save onboarding preferences
      const { error } = await supabase
        .from('profiles')
        .update({
          onboarding_completed: true,
          interests: selectedInterests,
          content_preferences: {
            type: contentType,
            frequency: postFrequency
          }
        })
        .eq('id', user.id);

      if (error) throw error;

      onComplete();
    } catch (error) {
      console.error('Error saving onboarding preferences:', error);
      // Complete anyway to not block the user
      onComplete();
    }
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  if (step < TUTORIAL_STEPS.length) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="h-full flex flex-col"
          >
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={onSkip}
                className="text-white/50 hover:text-white"
              >
                Skip
              </button>
            </div>

            <div className="relative flex-1">
              <img
                src={TUTORIAL_STEPS[step].image}
                alt={TUTORIAL_STEPS[step].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <h2 className="text-3xl font-bold mb-4">
                  {TUTORIAL_STEPS[step].title}
                </h2>
                <p className="text-lg mb-8">
                  {TUTORIAL_STEPS[step].description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {TUTORIAL_STEPS.map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i === step ? 'bg-primary-blue' : 'bg-white/30'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setStep(step + 1)}
                    className="bg-primary-blue text-black px-6 py-2 rounded-full font-medium flex items-center gap-2"
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-y-auto">
      <div className="min-h-screen p-6">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Personalize Your Feed</h2>
            <button onClick={onSkip}>
              <X size={24} className="text-gray-400 hover:text-white" />
            </button>
          </div>

          {/* Interests */}
          <div className="mb-12">
            <h3 className="text-lg font-medium mb-4">What interests you? (Select 3+)</h3>
            <div className="grid grid-cols-2 gap-3">
              {INTERESTS.map(interest => {
                const Icon = interest.icon;
                const isSelected = selectedInterests.includes(interest.id);
                
                return (
                  <button
                    key={interest.id}
                    onClick={() => toggleInterest(interest.id)}
                    className={`p-4 rounded-lg border-2 flex items-center gap-3 transition-colors ${
                      isSelected
                        ? 'border-primary-blue bg-primary-blue/10'
                        : 'border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <Icon size={24} className={isSelected ? 'text-primary-blue' : 'text-gray-400'} />
                    <span className={isSelected ? 'text-white' : 'text-gray-400'}>
                      {interest.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content Type Preference */}
          <div className="mb-12">
            <h3 className="text-lg font-medium mb-4">What type of content do you prefer?</h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setContentType('videos')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  contentType === 'videos'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Video size={24} className={contentType === 'videos' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={contentType === 'videos' ? 'text-white' : 'text-gray-400'}>
                  Videos
                </span>
              </button>
              
              <button
                onClick={() => setContentType('music')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  contentType === 'music'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Music size={24} className={contentType === 'music' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={contentType === 'music' ? 'text-white' : 'text-gray-400'}>
                  Music
                </span>
              </button>
              
              <button
                onClick={() => setContentType('both')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  contentType === 'both'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Heart size={24} className={contentType === 'both' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={contentType === 'both' ? 'text-white' : 'text-gray-400'}>
                  Both
                </span>
              </button>
            </div>
          </div>

          {/* Usage Type */}
          <div className="mb-12">
            <h3 className="text-lg font-medium mb-4">How do you plan to use Veiwey?</h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setPostFrequency('viewer')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  postFrequency === 'viewer'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Heart size={24} className={postFrequency === 'viewer' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={postFrequency === 'viewer' ? 'text-white' : 'text-gray-400'}>
                  Just Watching
                </span>
              </button>
              
              <button
                onClick={() => setPostFrequency('creator')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  postFrequency === 'creator'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Video size={24} className={postFrequency === 'creator' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={postFrequency === 'creator' ? 'text-white' : 'text-gray-400'}>
                  Creating
                </span>
              </button>
              
              <button
                onClick={() => setPostFrequency('both')}
                className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 ${
                  postFrequency === 'both'
                    ? 'border-primary-blue bg-primary-blue/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <Users size={24} className={postFrequency === 'both' ? 'text-primary-blue' : 'text-gray-400'} />
                <span className={postFrequency === 'both' ? 'text-white' : 'text-gray-400'}>
                  Both
                </span>
              </button>
            </div>
          </div>

          {/* Complete Button */}
          <button
            onClick={handleComplete}
            disabled={selectedInterests.length < 3}
            className="w-full bg-primary-blue text-black font-medium py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Complete Setup
          </button>
          
          <p className="text-center text-gray-400 mt-4 text-sm">
            You can always change these preferences later
          </p>
        </div>
      </div>
    </div>
  );
}