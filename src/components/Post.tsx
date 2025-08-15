import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, Music2, Bookmark, UserPlus, X, Send } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { AuthModal } from './AuthModal';
import { likePost, unlikePost, addComment, followUser, unfollowUser, bookmarkPost, unbookmarkPost } from '../lib/api';
import type { Post as PostType, Author } from '../types';

interface PostProps {
  post: PostType;
  onProfileClick: (author: Author) => void;
}

interface Comment {
  id: string;
  author: {
    name: string;
    username: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
}

export function Post({ post, onProfileClick }: PostProps) {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authAction, setAuthAction] = useState<'like' | 'comment' | 'follow' | 'bookmark' | null>(null);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likes, setLikes] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLikeAnimating, setIsLikeAnimating] = useState(false);
  const [isFollowing, setIsFollowing] = useState(post.isFollowed);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleLike = async () => {
    if (!user) {
      setAuthAction('like');
      setShowAuthModal(true);
      return;
    }

    const success = isLiked 
      ? await unlikePost(post.id)
      : await likePost(post.id);

    if (success) {
      setIsLiked(!isLiked);
      setLikes(prev => isLiked ? prev - 1 : prev + 1);
      if (!isLiked) {
        setIsLikeAnimating(true);
        setTimeout(() => setIsLikeAnimating(false), 300);
      }
    }
  };

  const handleFollow = async () => {
    if (!user) {
      setAuthAction('follow');
      setShowAuthModal(true);
      return;
    }

    const success = await followUser(post.author.username);
    if (success) {
      setIsFollowing(true);
    }
  };

  const handleUnfollow = async () => {
    if (!user) return;

    const success = await unfollowUser(post.author.username);
    if (success) {
      setIsFollowing(false);
    }
  };

  const handleCommentClick = () => {
    if (!user) {
      setAuthAction('comment');
      setShowAuthModal(true);
      return;
    }
    setShowComments(true);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthAction('comment');
      setShowAuthModal(true);
      return;
    }

    if (!newComment.trim()) return;

    const success = await addComment(post.id, newComment);
    if (success) {
      const newCommentObj: Comment = {
        id: Date.now().toString(),
        author: {
          name: user.email?.split('@')[0] || 'User',
          username: user.email?.split('@')[0] || 'user',
          avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=${user.id}'
        },
        content: newComment,
        timestamp: 'Just now'
      };

      setComments(prev => [newCommentObj, ...prev]);
      setNewComment('');
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      setAuthAction('bookmark');
      setShowAuthModal(true);
      return;
    }

    const success = isBookmarked
      ? await unbookmarkPost(post.id)
      : await bookmarkPost(post.id);

    if (success) {
      setIsBookmarked(!isBookmarked);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="relative h-screen snap-start bg-vuie-black">
      <video
        src={post.content.videoUrl}
        className="h-full w-full object-cover"
        loop
        autoPlay
        muted
        playsInline
      />

      {/* Overlay Content */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-vuie-black/60">
        {/* Right Action Bar */}
        <div className="absolute right-3 bottom-24 flex flex-col items-center space-y-4">
          <button 
            className="w-12 h-12 flex flex-col items-center justify-center mobile-transition hover:scale-110 vuie-pink-glow"
            onClick={handleCommentClick}
          >
            <MessageCircle size={28} className="text-vuie-white mb-1" />
            <span className="text-vuie-white text-xs mobile-text-sm font-medium">{formatNumber(post.comments)}</span>
          </button>

          <button 
            className="w-12 h-12 flex flex-col items-center justify-center mobile-transition hover:scale-110 vuie-pink-glow"
            onClick={handleBookmark}
          >
            <Bookmark 
              size={28} 
              className={`${isBookmarked ? 'fill-vuie-purple text-vuie-purple' : 'text-vuie-white'} mb-1`}
            />
          </button>

          <button 
            className="w-12 h-12 flex flex-col items-center justify-center mobile-transition hover:scale-110 vuie-pink-glow"
          >
            <Share2 size={28} className="text-vuie-white mb-1" />
            <span className="text-vuie-white text-xs mobile-text-sm font-medium">{formatNumber(post.shares)}</span>
          </button>

          <div className="relative w-12 h-12 flex items-center justify-center">
            <div 
              className="cursor-pointer mobile-transition hover:scale-110 vuie-glow"
              onClick={() => onProfileClick(post.author)}
            >
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-12 h-12 rounded-full border-2 border-vuie-white mobile-shadow"
              />
            </div>
            {!isFollowing && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleFollow();
                }}
                className="absolute -bottom-1 -left-1 bg-vuie-gradient text-vuie-white rounded-full w-6 h-6 flex items-center justify-center mobile-transition hover:scale-110"
              >
                <UserPlus size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-24 left-4 right-20">
          <h3 className="text-vuie-white font-semibold mb-2 mobile-text-lg">@{post.author.username}</h3>
          <p className="text-vuie-white mb-4 mobile-text-base leading-relaxed">{post.content.text}</p>
          <div className="flex items-center gap-2">
            <Music2 size={16} className="text-vuie-white flex-shrink-0" />
            <span className="text-vuie-white mobile-text-sm truncate">{post.music}</span>
          </div>
        </div>

        {/* Like Button */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <button 
            className="w-14 h-14 flex flex-col items-center justify-center mobile-transition hover:scale-110 vuie-pink-glow"
            onClick={handleLike}
          >
            <Heart
              size={32}
              className={`${isLiked ? 'fill-vuie-pink text-vuie-pink' : 'text-vuie-white'} ${
                isLikeAnimating ? 'animate-ping' : ''
              } mb-1`}
            />
            <span className="text-vuie-white text-xs mobile-text-sm font-medium">{formatNumber(likes)}</span>
          </button>
        </div>
      </div>

      {/* Comments Sheet */}
      {showComments && (
        <div className="fixed inset-x-0 bottom-0 z-50 vuie-modal rounded-t-2xl h-1/2 modal-enter">
          <div className="flex items-center justify-between p-4 border-b border-vuie-purple/20">
            <h3 className="text-vuie-white font-semibold mobile-text-lg">Comments ({comments.length})</h3>
            <button 
              onClick={() => setShowComments(false)}
              className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-pink-glow"
            >
              <X size={24} className="text-vuie-white" />
            </button>
          </div>

          <div className="h-[calc(100%-8rem)] overflow-y-auto p-4 space-y-4 scroll-container">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-3">
                <img
                  src={comment.author.avatar}
                  alt={comment.author.name}
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-vuie-white font-semibold mobile-text-base truncate">
                      {comment.author.name}
                    </span>
                    <span className="text-vuie-gray text-sm mobile-text-sm flex-shrink-0">
                      {comment.timestamp}
                    </span>
                  </div>
                  <p className="text-vuie-white mobile-text-base break-words">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddComment} className="absolute bottom-0 left-0 right-0 p-4 bg-vuie-dark-gray border-t border-vuie-purple/20">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="vuie-input flex-1 rounded-full px-4 py-3 mobile-input mobile-transition mobile-focus"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="btn-vuie p-3 rounded-full disabled:opacity-50 mobile-transition hover:scale-105 mobile-focus"
              >
                <Send size={20} />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => {
            setShowAuthModal(false);
            setAuthAction(null);
          }}
          action={authAction}
        />
      )}
    </div>
  );
}