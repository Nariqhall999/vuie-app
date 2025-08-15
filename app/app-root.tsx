import React from 'react';
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react';
import { Page, ActionBar, TabView, TabViewItem, GridLayout, Label } from '@nativescript/core';
import { Post } from './components/Post';
import type { Post as PostType } from './types';

const SAMPLE_POSTS: PostType[] = [
  {
    id: '1',
    author: {
      name: 'Sarah Johnson',
      username: 'sarahj',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    },
    content: {
      text: 'Morning workout routine 💪 #fitness #motivation',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-doing-arm-exercises-at-the-gym-1437-large.mp4'
    },
    timestamp: '2m ago',
    likes: 1234,
    comments: 56,
    shares: 12,
    isLiked: true,
    music: '🎵 Workout Mix - Fitness Beats'
  },
  {
    id: '2',
    author: {
      name: 'Mike Ross',
      username: 'mikeross',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    },
    content: {
      text: 'Perfect sunset at the beach 🌅 #travel #sunset',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4'
    },
    timestamp: '15m ago',
    likes: 892,
    comments: 45,
    shares: 23,
    isLiked: false,
    music: '🎵 Summer Vibes - Chill Mix'
  }
];

export function AppRoot() {
  return (
    <Page>
      <ActionBar title="" flat={true} backgroundColor="black" />
      
      <GridLayout rows="*, auto">
        {/* Main Feed */}
        <TabView row={0} selectedIndex={0}>
          <TabViewItem>
            {SAMPLE_POSTS.map((post) => (
              <Post key={post.id} post={post} />
            ))}
          </TabViewItem>
        </TabView>

        {/* Navigation */}
        <GridLayout row={1} columns="*, *, *, *, *" backgroundColor="black" padding={16}>
          <GridLayout col={0}>
            <Home size={24} color="#ffffff" />
            <Label text="Home" className="nav-item" />
          </GridLayout>
          
          <GridLayout col={1}>
            <Search size={24} color="#9ca3af" />
            <Label text="Discover" className="nav-item nav-item-inactive" />
          </GridLayout>
          
          <GridLayout col={2}>
            <Plus size={24} color="#000000" />
            <Label text="Create" className="nav-item nav-item-inactive" />
          </GridLayout>
          
          <GridLayout col={3}>
            <MessageCircle size={24} color="#9ca3af" />
            <Label text="Inbox" className="nav-item nav-item-inactive" />
          </GridLayout>
          
          <GridLayout col={4}>
            <User size={24} color="#9ca3af" />
            <Label text="Profile" className="nav-item nav-item-inactive" />
          </GridLayout>
        </GridLayout>
      </GridLayout>
    </Page>
  );
}