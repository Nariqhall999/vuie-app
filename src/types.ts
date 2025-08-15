import { User } from '@supabase/supabase-js';

export interface Author {
  name: string;
  username: string;
  avatar: string;
  bio: string;
  followers: string;
  following: string;
  likes: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  store?: {
    id: string;
    name: string;
    products: number;
  };
  music?: {
    tracks: number;
    playlists: number;
  };
}

export interface Post {
  id: string;
  author: Author;
  content: {
    text: string;
    videoUrl: string;
  };
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  music: string;
  isFollowed: boolean;
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  owner_id: string;
}

export interface Channel {
  id: string;
  server_id: string;
  name: string;
  type: 'text' | 'voice';
  description?: string;
}

export interface Message {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author: {
    username: string;
    avatar: string;
  };
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  audioUrl: string;
  likes: number;
  isLiked?: boolean;
  user_id: string;
  author: Author;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  cover?: string;
  user_id: string;
  author: Author;
  tracks: Track[];
  created_at: string;
  is_public: boolean;
}

export interface Store {
  id: string;
  name: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  categories: string[];
  is_active: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
  products?: Product[];
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category?: string;
  in_stock: boolean;
  created_at: string;
  updated_at: string;
}