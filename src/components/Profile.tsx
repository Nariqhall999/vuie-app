import React, { useState, useEffect } from 'react';
import { Settings, Grid, Bookmark, Heart, ArrowLeft, Instagram, Twitter, Youtube, X, UserPlus, Check, ShoppingBag, Music, MoreHorizontal, Link, UserX, Edit3, Bell, Lock, HelpCircle, LogOut, MessageCircle, Users } from 'lucide-react';
import type { Author, Post } from '../types';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Settings as SettingsModal } from './Settings';

// Default profile data
const DEFAULT_PROFILE: Author = {
  id: 'default',
  name: 'Default User',
  username: 'default',
  avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=default',
  bio: 'No bio available',
  followers: 0,
  following: 0,
  likes: 0,
  socialLinks: {
    instagram: '',
    twitter: '',
    youtube: ''
  }
};

// Sample data for followers/following lists
const SAMPLE_FOLLOWERS = [
  {
    id: '1',
    name: 'John Doe',
    username: 'johndoe',
    avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=john',
    isFollowing: true
  },
  {
    id: '2',
    name: 'Jane Smith',
    username: 'janesmith',
    avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=jane',
    isFollowing: false
  }
];

const SAMPLE_FOLLOWING = [
  {
    id: '3',
    name: 'Alice Johnson',
    username: 'alicej',
    avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=alice',
    isFollowing: true
  },
  {
    id: '4',
    name: 'Bob Wilson',
    username: 'bobw',
    avatar: 'https://api.dicebear.com/7.x/avatars/svg?seed=bob',
    isFollowing: true
  }
];

// Sample music data
const tracks = [
  {
    id: '1',
    user_id: 'default',
    title: 'Summer Vibes',
    artist: 'Default User',
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
    duration: 180
  },
  {
    id: '2',
    user_id: 'default',
    title: 'Night Drive',
    artist: 'Default User',
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    duration: 210
  }
];

const playlists = [
  {
    id: '1',
    user_id: 'default',
    name: 'Chill Mix',
    cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop',
    tracks: ['1', '2']
  },
  {
    id: '2',
    user_id: 'default',
    name: 'Workout',
    cover: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=300&h=300&fit=crop',
    tracks: ['1']
  }
];

interface EditProfileData {
  backgroundUrl: string;
  avatarUrl: string;
  bio: string;
  socialLinks: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
}

interface Friend {
  id: string;
  username: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastMessageTime?: string;
  recentPost?: any;
}

interface ProfileProps {
  user: Author | null;
  onBack: () => void;
  onMessagesClick: () => void;
}

export function Profile({ user = null, onBack, onMessagesClick }: ProfileProps) {
  const { signOut } = useAuth();
  const profileData = user || DEFAULT_PROFILE;
  const isViewingOtherProfile = user !== null;
  const [activeTab, setActiveTab] = useState<'posts' | 'likes' | 'bookmarks' | 'music'>('posts');
  const [showModal, setShowModal] = useState<'followers' | 'following' | 'friends' | 'unfollow' | 'editProfile' | 'settings' | null>(null);
  const [followStates, setFollowStates] = useState<Record<string, boolean>>(() => {
    const states: Record<string, boolean> = {};
    [...SAMPLE_FOLLOWERS, ...SAMPLE_FOLLOWING].forEach(user => {
      states[user.id] = user.isFollowing;
    });
    return states;
  });
  const [isFollowing, setIsFollowing] = useState(false);
  const [editProfileData, setEditProfileData] = useState<EditProfileData>({
    backgroundUrl: 'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=1200&h=400&fit=crop',
    avatarUrl: profileData.avatar,
    bio: profileData.bio,
    socialLinks: profileData.socialLinks || {}
  });
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    if (!isViewingOtherProfile) {
      loadFriends();
    }
  }, [isViewingOtherProfile]);

  const loadFriends = async () => {
    try {
      setIsLoadingFriends(true);
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;

      // Get users that the current user is following
      const { data: following, error: followingError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', currentUser.id);

      if (followingError) throw followingError;

      // Get users that are following the current user
      const { data: followers, error: followersError } = await supabase
        .from('follows')
        .select('follower_id')
        .eq('following_id', currentUser.id);

      if (followersError) throw followersError;

      if (!following || !followers) return;

      // Find mutual follows (friends) - users who are both following and followed by current user
      const followingIds = following.map(f => f.following_id);
      const followerIds = followers.map(f => f.follower_id);
      const mutualFollowIds = followingIds.filter(id => followerIds.includes(id));

      if (mutualFollowIds.length === 0) {
        setFriends([]);
        return;
      }

      // Get profile information for mutual follows
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', mutualFollowIds);

      if (profilesError) throw profilesError;

      if (!profiles) return;

      // Get recent posts and messages for each friend
      const friendsWithActivity = await Promise.all(
        profiles.map(async (profile) => {
          // Get most recent post
          const { data: recentPosts } = await supabase
            .from('posts')
            .select('*')
            .eq('user_id', profile.id)
            .order('created_at', { ascending: false })
            .limit(1);

          // Get most recent message (assuming there's a messages table with sender_id and recipient_id)
          const { data: recentMessages } = await supabase
            .from('messages')
            .select('*')
            .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
            .order('created_at', { ascending: false })
            .limit(1);

          return {
            id: profile.id,
            username: profile.username,
            name: profile.username,
            avatar: profile.avatar_url || `https://api.dicebear.com/7.x/avatars/svg?seed=${profile.id}`,
            lastMessage: recentMessages?.[0]?.content,
            lastMessageTime: recentMessages?.[0]?.created_at,
            recentPost: recentPosts?.[0]
          };
        })
      );

      setFriends(friendsWithActivity);
    } catch (error) {
      console.error('Error loading friends:', error);
    } finally {
      setIsLoadingFriends(false);
    }
  };

  const toggleFollow = (userId: string) => {
    setFollowStates(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleFollowToggle = () => {
    if (isFollowing) {
      setShowModal('unfollow');
    } else {
      setIsFollowing(true);
    }
  };

  const handleUnfollow = () => {
    setIsFollowing(false);
    setShowModal(null);
  };

  const handleEditProfileSave = () => {
    setShowModal(null);
  };

  const renderUserList = (users: typeof SAMPLE_FOLLOWERS) => (
    <div className="space-y-3">
      {users.map(user => (
        <div key={user.id} className="flex items-center justify-between mobile-list-item bg-vuie-dark-gray rounded-xl p-4">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <p className="font-semibold text-vuie-white mobile-text-base">{user.name}</p>
              <p className="text-vuie-gray text-sm mobile-text-sm">@{user.username}</p>
            </div>
          </div>
          <button
            onClick={() => toggleFollow(user.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium mobile-button mobile-transition ${
              followStates[user.id]
                ? 'bg-vuie-dark-gray text-vuie-white'
                : 'bg-vuie-gradient text-vuie-white'
            }`}
          >
            {followStates[user.id] ? (
              <span className="flex items-center gap-1">
                <Check size={16} />
                Following
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <UserPlus size={16} />
                Follow
              </span>
            )}
          </button>
        </div>
      ))}
    </div>
  );

  const renderFriendsList = () => (
    <div className="space-y-3">
      {isLoadingFriends ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-vuie-gradient mobile-loading"></div>
        </div>
      ) : friends.length === 0 ? (
        <div className="text-center py-8 text-vuie-gray mobile-content">
          <Users size={48} className="mx-auto mb-4 opacity-50" />
          <p className="mobile-text-base">No mutual friends yet</p>
          <p className="text-sm mobile-text-sm">Follow others to make friends!</p>
        </div>
      ) : (
        friends.map(friend => (
          <div key={friend.id} className="vuie-card rounded-xl p-4 mobile-card mobile-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <img
                  src={friend.avatar}
                  alt={friend.name}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h3 className="font-semibold mobile-text-base text-vuie-white">{friend.name}</h3>
                  <p className="text-sm text-vuie-gray mobile-text-sm">@{friend.username}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onMessagesClick()}
                  className="p-2 bg-vuie-dark-gray rounded-full hover:bg-vuie-dark-gray/80 mobile-transition vuie-gradient-glow"
                >
                  <MessageCircle size={18} className="text-vuie-white" />
                </button>
              </div>
            </div>
            {friend.recentPost && (
              <div className="mt-3 p-3 bg-vuie-dark-gray rounded-lg mobile-card">
                <p className="text-sm text-vuie-gray mb-2 mobile-text-sm">Recent Post</p>
                <p className="text-sm mobile-text-sm text-vuie-white">{friend.recentPost.caption || 'Shared a new post'}</p>
                <p className="text-xs text-vuie-gray mt-1 mobile-text-sm">
                  {new Date(friend.recentPost.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
            {friend.lastMessage && (
              <div className="mt-3 text-sm text-vuie-gray">
                <p className="truncate mobile-text-sm">{friend.lastMessage}</p>
                <p className="text-xs mt-1 mobile-text-sm">
                  {new Date(friend.lastMessageTime!).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );

  const renderMusicContent = () => {
    const userTracks = tracks.filter(track => track.user_id === profileData.id);
    const userPlaylists = playlists.filter(playlist => playlist.user_id === profileData.id);

    return (
      <div className="space-y-6 mobile-content">
        {/* User's Tracks */}
        <div>
          <h3 className="text-lg font-semibold mb-3 mobile-text-lg text-vuie-white">Tracks</h3>
          <div className="grid grid-cols-2 gap-3 mobile-grid">
            {userTracks.map(track => (
              <div
                key={track.id}
                className="vuie-card rounded-xl overflow-hidden mobile-card mobile-shadow"
              >
                <img
                  src={track.cover}
                  alt={track.title}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-3">
                  <h4 className="font-medium truncate mobile-text-base text-vuie-white">{track.title}</h4>
                  <p className="text-sm text-vuie-gray truncate mobile-text-sm">{track.artist}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User's Playlists */}
        <div>
          <h3 className="text-lg font-semibold mb-3 mobile-text-lg text-vuie-white">Playlists</h3>
          <div className="grid grid-cols-2 gap-3 mobile-grid">
            {userPlaylists.map(playlist => (
              <div
                key={playlist.id}
                className="vuie-card rounded-xl overflow-hidden mobile-card mobile-shadow"
              >
                <img
                  src={playlist.cover}
                  alt={playlist.name}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-3">
                  <h4 className="font-medium truncate mobile-text-base text-vuie-white">{playlist.name}</h4>
                  <p className="text-sm text-vuie-gray truncate mobile-text-sm">
                    {playlist.tracks.length} tracks
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-vuie-black text-vuie-white overflow-y-auto pb-20 mobile-content">
      {/* Header */}
      <div className="flex justify-between items-center p-4 pt-16 mobile-header">
        {isViewingOtherProfile ? (
          <button 
            onClick={onBack} 
            className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
          >
            <ArrowLeft size={24} className="text-vuie-white" />
          </button>
        ) : null}
        <h1 className="text-xl font-bold flex-1 text-center mobile-text-xl">@{profileData.username}</h1>
        {!isViewingOtherProfile && (
          <button 
            onClick={() => setShowModal('settings')}
            className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
          >
            <Settings size={24} className="text-vuie-white" />
          </button>
        )}
      </div>

      {/* Profile Info */}
      <div className="px-4">
        <div className="flex items-center mb-4">
          <img
            src={profileData.avatar}
            alt={profileData.name}
            className="w-20 h-20 rounded-full mobile-shadow"
          />
          <div className="flex-1 flex justify-around ml-4">
            <button 
              className="text-center mobile-transition hover:scale-105 vuie-gradient-glow"
              onClick={() => setShowModal('followers')}
            >
              <div className="font-bold mobile-text-lg text-vuie-white">{profileData.followers}</div>
              <div className="text-sm text-vuie-gray mobile-text-sm">Followers</div>
            </button>
            <button 
              className="text-center mobile-transition hover:scale-105 vuie-gradient-glow"
              onClick={() => setShowModal('following')}
            >
              <div className="font-bold mobile-text-lg text-vuie-white">{profileData.following}</div>
              <div className="text-sm text-vuie-gray mobile-text-sm">Following</div>
            </button>
            <div className="text-center">
              <div className="font-bold mobile-text-lg text-vuie-white">{profileData.likes}</div>
              <div className="text-sm text-vuie-gray mobile-text-sm">Likes</div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold mobile-text-lg text-vuie-white">{profileData.name}</h2>
            <div className="flex gap-2">
              {isViewingOtherProfile ? (
                <>
                  <button
                    onClick={onMessagesClick}
                    className="px-4 py-2 bg-vuie-dark-gray text-vuie-white rounded-xl text-sm font-medium flex items-center gap-1 mobile-button mobile-transition vuie-gradient-glow"
                  >
                    <MessageCircle size={14} />
                    <span>Message</span>
                  </button>
                  <button
                    onClick={handleFollowToggle}
                    className={`px-4 py-2 rounded-xl text-sm font-medium mobile-button mobile-transition ${
                      isFollowing ? 'bg-vuie-dark-gray text-vuie-white' : 'bg-vuie-gradient text-vuie-white'
                    }`}
                  >
                    {isFollowing ? (
                      <span className="flex items-center gap-1">
                        <Check size={14} />
                        Following
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <UserPlus size={14} />
                        Follow
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={onMessagesClick}
                    className="px-4 py-2 bg-vuie-dark-gray text-vuie-white rounded-xl text-sm font-medium flex items-center gap-1 mobile-button mobile-transition vuie-gradient-glow"
                  >
                    <MessageCircle size={14} />
                    <span>Inbox</span>
                  </button>
                  <button
                    onClick={() => setShowModal('friends')}
                    className="px-4 py-2 bg-vuie-dark-gray text-vuie-white rounded-xl text-sm font-medium flex items-center gap-1 mobile-button mobile-transition vuie-gradient-glow"
                  >
                    <Users size={14} />
                    <span>Friends</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <p className="text-vuie-gray whitespace-pre-line mt-2 mobile-text-base">{profileData.bio}</p>
        </div>

        {/* Social Links and Store */}
        <div className="mb-4 flex flex-wrap gap-2">
          {profileData.socialLinks?.instagram && (
            <a
              href={`https://instagram.com/${profileData.socialLinks.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 bg-vuie-dark-gray rounded-full px-3 py-2 hover:bg-vuie-dark-gray/80 transition-colors mobile-transition mobile-focus vuie-gradient-glow"
            >
              <Instagram size={16} className="text-vuie-pink" />
              <span className="text-sm mobile-text-sm text-vuie-white">@{profileData.socialLinks.instagram}</span>
            </a>
          )}
          {profileData.socialLinks?.twitter && (
            <a
              href={`https://twitter.com/${profileData.socialLinks.twitter}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 bg-vuie-dark-gray rounded-full px-3 py-2 hover:bg-vuie-dark-gray/80 transition-colors mobile-transition mobile-focus vuie-gradient-glow"
            >
              <Twitter size={16} className="text-vuie-indigo" />
              <span className="text-sm mobile-text-sm text-vuie-white">@{profileData.socialLinks.twitter}</span>
            </a>
          )}
          {profileData.socialLinks?.youtube && (
            <a
              href={`https://youtube.com/${profileData.socialLinks.youtube}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 bg-vuie-dark-gray rounded-full px-3 py-2 hover:bg-vuie-dark-gray/80 transition-colors mobile-transition mobile-focus vuie-gradient-glow"
            >
              <Youtube size={16} className="text-vuie-pink" />
              <span className="text-sm mobile-text-sm text-vuie-white">{profileData.socialLinks.youtube}</span>
            </a>
          )}
        </div>

        {/* Content Tabs */}
        <div className="border-b border-vuie-purple/10">
          <div className="flex">
            <button 
              className={`flex-1 py-3 border-b-2 mobile-transition ${activeTab === 'posts' ? 'border-vuie-orange' : 'border-transparent'}`}
              onClick={() => setActiveTab('posts')}
            >
              <Grid size={20} className={`mx-auto ${activeTab === 'posts' ? 'text-vuie-orange' : 'text-vuie-gray'}`} />
            </button>
            <button 
              className={`flex-1 py-3 border-b-2 mobile-transition ${activeTab === 'likes' ? 'border-vuie-orange' : 'border-transparent'}`}
              onClick={() => setActiveTab('likes')}
            >
              <Heart size={20} className={`mx-auto ${activeTab === 'likes' ? 'text-vuie-orange' : 'text-vuie-gray'}`} />
            </button>
            <button 
              className={`flex-1 py-3 border-b-2 mobile-transition ${activeTab === 'bookmarks' ? 'border-vuie-orange' : 'border-transparent'}`}
              onClick={() => setActiveTab('bookmarks')}
            >
              <Bookmark size={20} className={`mx-auto ${activeTab === 'bookmarks' ? 'text-vuie-orange' : 'text-vuie-gray'}`} />
            </button>
            <button 
              className={`flex-1 py-3 border-b-2 mobile-transition ${activeTab === 'music' ? 'border-vuie-orange' : 'border-transparent'}`}
              onClick={() => setActiveTab('music')}
            >
              <Music size={20} className={`mx-auto ${activeTab === 'music' ? 'text-vuie-orange' : 'text-vuie-gray'}`} />
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'music' ? (
          renderMusicContent()
        ) : (
          <div className="grid grid-cols-3 gap-0.5 mt-4">
            {activeTab === 'posts' && (
              <div className="col-span-3 text-center py-8 text-vuie-gray">
                <p className="mobile-text-base">No posts yet</p>
              </div>
            )}
            {activeTab === 'likes' && (
              <div className="col-span-3 text-center py-8 text-vuie-gray">
                <p className="mobile-text-base">No liked posts yet</p>
              </div>
            )}
            {activeTab === 'bookmarks' && (
              <div className="col-span-3 text-center py-8 text-vuie-gray">
                <p className="mobile-text-base">No bookmarks yet</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal === 'friends' && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4 modal-container modal-enter">
          <div className="vuie-modal w-full max-w-md rounded-2xl p-6 max-h-[80vh] overflow-y-auto mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl text-vuie-white">Friends</h2>
              <button 
                onClick={() => setShowModal(null)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>
            {renderFriendsList()}
          </div>
        </div>
      )}

      {showModal === 'followers' && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4 modal-container modal-enter">
          <div className="vuie-modal w-full max-w-md rounded-2xl p-6 mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl text-vuie-white">Followers</h2>
              <button 
                onClick={() => setShowModal(null)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>
            {renderUserList(SAMPLE_FOLLOWERS)}
          </div>
        </div>
      )}

      {showModal === 'following' && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4 modal-container modal-enter">
          <div className="vuie-modal w-full max-w-md rounded-2xl p-6 mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl text-vuie-white">Following</h2>
              <button 
                onClick={() => setShowModal(null)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>
            {renderUserList(SAMPLE_FOLLOWING)}
          </div>
        </div>
      )}

      {showModal === 'unfollow' && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4 modal-container modal-enter">
          <div className="vuie-modal w-full max-w-md rounded-2xl p-6 mobile-card mobile-shadow">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-2 mobile-text-xl text-vuie-white">Unfollow @{profileData.username}?</h2>
              <p className="text-vuie-gray mobile-text-base">Their posts will no longer appear in your feed</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(null)}
                className="flex-1 py-3 bg-vuie-dark-gray text-vuie-white rounded-xl mobile-button mobile-transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUnfollow}
                className="flex-1 py-3 bg-vuie-pink text-vuie-white rounded-xl mobile-button mobile-transition"
              >
                Unfollow
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'settings' && (
        <SettingsModal onClose={() => setShowModal(null)} />
      )}
    </div>
  );
}