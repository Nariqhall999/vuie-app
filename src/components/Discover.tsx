import React, { useState } from 'react';
import { TrendingUp, Video, Users, Radio, ShoppingBag, Music2, MapPin, Search } from 'lucide-react';

type Category = 'top' | 'videos' | 'users' | 'live' | 'shop' | 'music' | 'places';

const TRENDING_HASHTAGS = [
  { tag: 'dance', posts: '2.5B' },
  { tag: 'comedy', posts: '1.8B' },
  { tag: 'food', posts: '892M' },
  { tag: 'travel', posts: '755M' }
];

const TRENDING_VIDEOS = [
  {
    id: 1,
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&h=500&fit=crop',
    views: '1.2M'
  },
  {
    id: 2,
    thumbnail: 'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=500&h=500&fit=crop',
    views: '958K'
  },
  {
    id: 3,
    thumbnail: 'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=500&h=500&fit=crop',
    views: '847K'
  },
  {
    id: 4,
    thumbnail: 'https://images.unsplash.com/photo-1526817575615-3685e135615d?w=500&h=500&fit=crop',
    views: '742K'
  }
];

const SAMPLE_USERS = [
  {
    id: 1,
    name: 'Sarah Johnson',
    username: '@sarahj',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    followers: '1.2M'
  },
  {
    id: 2,
    name: 'Mike Ross',
    username: '@mikeross',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    followers: '958K'
  }
];

const LIVE_STREAMS = [
  {
    id: 1,
    title: 'Morning Workout Session',
    thumbnail: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=500&h=500&fit=crop',
    viewers: '1.2K',
    streamer: 'FitnessGuru'
  },
  {
    id: 2,
    title: 'Live Music Performance',
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&h=500&fit=crop',
    viewers: '3.4K',
    streamer: 'MusicLover'
  }
];

export function Discover() {
  const [activeCategory, setActiveCategory] = useState<Category>('top');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'top', icon: TrendingUp, label: 'Top' },
    { id: 'videos', icon: Video, label: 'Videos' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'live', icon: Radio, label: 'LIVE' },
    { id: 'shop', icon: ShoppingBag, label: 'Shop' },
    { id: 'music', icon: Music2, label: 'Music' },
    { id: 'places', icon: MapPin, label: 'Places' }
  ];

  const renderContent = () => {
    switch (activeCategory) {
      case 'users':
        return (
          <div className="grid grid-cols-1 gap-3 p-4 mobile-content">
            {SAMPLE_USERS.map(user => (
              <div key={user.id} className="flex items-center justify-between vuie-card p-4 rounded-xl mobile-card mobile-shadow">
                <div className="flex items-center space-x-4">
                  <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold mobile-text-base truncate text-vuie-white">{user.name}</h3>
                    <p className="text-vuie-gray text-sm mobile-text-sm truncate">{user.username}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm text-vuie-gray mobile-text-sm">{user.followers} followers</p>
                  <button className="mt-2 px-4 py-2 bg-vuie-gradient text-vuie-white rounded-full text-sm font-medium mobile-button mobile-transition">
                    Follow
                  </button>
                </div>
              </div>
            ))}
          </div>
        );

      case 'live':
        return (
          <div className="grid grid-cols-2 gap-3 p-4 mobile-grid mobile-content">
            {LIVE_STREAMS.map(stream => (
              <div key={stream.id} className="relative mobile-card">
                <img
                  src={stream.thumbnail}
                  alt={stream.title}
                  className="w-full aspect-square object-cover rounded-xl"
                />
                <div className="absolute top-2 left-2 bg-vuie-pink px-2 py-1 rounded-full text-xs font-medium flex items-center mobile-shadow">
                  <Radio size={12} className="mr-1" />
                  LIVE
                </div>
                <div className="absolute top-2 right-2 bg-vuie-black/50 px-2 py-1 rounded-full text-xs mobile-text-sm text-vuie-white">
                  {stream.viewers} watching
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-vuie-black to-transparent rounded-b-xl">
                  <p className="font-medium text-sm mobile-text-sm truncate text-vuie-white">{stream.title}</p>
                  <p className="text-xs text-vuie-gray mobile-text-sm truncate">{stream.streamer}</p>
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="mobile-content">
            {/* Trending Hashtags */}
            <div className="mb-6">
              <div className="px-4 mb-3 flex items-center">
                <TrendingUp size={20} className="mr-2 text-vuie-orange" />
                <h2 className="text-lg font-bold mobile-text-lg text-vuie-white">Trending Hashtags</h2>
              </div>
              <div className="flex overflow-x-auto hide-scrollbar px-4 space-x-3 scroll-container">
                {TRENDING_HASHTAGS.map(({ tag, posts }) => (
                  <div key={tag} className="vuie-card rounded-xl p-4 flex-shrink-0 mobile-card mobile-shadow">
                    <p className="font-medium mobile-text-base text-vuie-white">#{tag}</p>
                    <p className="text-sm text-vuie-gray mobile-text-sm">{posts} posts</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Videos */}
            <div>
              <h2 className="px-4 mb-3 text-lg font-bold mobile-text-lg text-vuie-white">Trending Now</h2>
              <div className="grid grid-cols-2 gap-1 mobile-grid">
                {TRENDING_VIDEOS.map((video) => (
                  <div key={video.id} className="relative aspect-square">
                    <img
                      src={video.thumbnail}
                      alt={`Trending video ${video.id}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-vuie-black/50 px-2 py-1 rounded text-xs mobile-text-sm text-vuie-white mobile-shadow">
                      {video.views} views
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-vuie-black text-vuie-white pb-20">
      {/* Search Bar */}
      <div className="p-4 sticky top-12 bg-vuie-black z-10 mobile-header">
        <div className="vuie-input rounded-full px-4 py-3 flex items-center mobile-shadow">
          <Search size={20} className="text-vuie-gray mr-3 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="bg-transparent w-full focus:outline-none mobile-text-base mobile-focus text-vuie-white"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-4 mb-4">
        <div className="flex overflow-x-auto hide-scrollbar space-x-3 scroll-container">
          {categories.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveCategory(id as Category)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
                activeCategory === id
                  ? 'bg-vuie-gradient text-vuie-white font-medium'
                  : 'bg-vuie-dark-gray text-vuie-gray'
              }`}
            >
              <Icon size={16} />
              <span className="mobile-text-sm">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      {renderContent()}
    </div>
  );
}