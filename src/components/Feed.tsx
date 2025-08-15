import React, { useEffect, useState } from 'react';
import { Post } from './Post';
import { AuthModal } from './AuthModal';
import { getFeedPosts } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Post as PostType, Author } from '../types';

interface FeedProps {
  onProfileClick: (author: Author) => void;
  feedType: 'fyp' | 'following';
}

export function Feed({ onProfileClick, feedType }: FeedProps) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true);
      if (feedType === 'following' && !user) {
        setShowAuthModal(true);
        setLoading(false);
        return;
      }
      const feedPosts = await getFeedPosts(feedType);
      setPosts(feedPosts);
      setLoading(false);
    };

    loadPosts();
  }, [feedType, user]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center mobile-content bg-vuie-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-purple mobile-loading"></div>
      </div>
    );
  }

  if (feedType === 'following' && !user) {
    return (
      <>
        <div className="h-screen flex flex-col items-center justify-center text-vuie-white mobile-content bg-vuie-black">
          <h2 className="text-xl font-bold mb-2 mobile-text-xl">Sign in to see posts</h2>
          <p className="text-vuie-gray mobile-text-base text-center px-4">
            Follow creators to see their posts here
          </p>
        </div>
        {showAuthModal && (
          <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
      </>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center text-vuie-white mobile-content bg-vuie-black">
        <h2 className="text-xl font-bold mb-2 mobile-text-xl">No posts yet</h2>
        <p className="text-vuie-gray mobile-text-base text-center px-4">
          {feedType === 'following' 
            ? 'Follow some creators to see their posts here!'
            : 'Be the first to create a post!'}
        </p>
      </div>
    );
  }

  return (
    <main className="h-screen overflow-y-scroll snap-y snap-mandatory pt-12 scroll-container bg-vuie-black">
      {posts.map((post) => (
        <Post key={post.id} post={post} onProfileClick={onProfileClick} />
      ))}
    </main>
  );
}