import React from 'react';
import { Heart, MessageCircle, Share2, Music2 } from 'lucide-react';
import { View, Image, Label, Video } from '@nativescript/core';
import type { Post } from '../types';

interface PostProps {
  post: Post;
}

export function Post({ post }: PostProps) {
  return (
    <View className="post-container">
      <Video
        src={{ uri: post.content.videoUrl }}
        loop={true}
        autoplay={true}
        controls={false}
      />
      
      <View className="post-overlay">
        {/* Right Actions */}
        <View className="post-actions">
          <View className="post-action-button">
            <Heart 
              size={30} 
              color={post.isLiked ? '#ef4444' : '#ffffff'} 
              fill={post.isLiked ? '#ef4444' : 'none'}
            />
            <Label text={post.likes.toString()} className="nav-item" />
          </View>

          <View className="post-action-button">
            <MessageCircle size={30} color="#ffffff" />
            <Label text={post.comments.toString()} className="nav-item" />
          </View>

          <View className="post-action-button">
            <Share2 size={30} color="#ffffff" />
            <Label text={post.shares.toString()} className="nav-item" />
          </View>

          <Image
            src={post.author.avatar}
            className="rounded-full"
            width={48}
            height={48}
          />
        </View>

        {/* Bottom Info */}
        <View className="post-info">
          <Label text={`@${post.author.username}`} className="nav-item" fontWeight="600" />
          <Label text={post.content.text} className="nav-item" textWrap={true} />
          <View orientation="horizontal">
            <Music2 size={16} color="#ffffff" />
            <Label text={post.music} className="nav-item" marginLeft={8} />
          </View>
        </View>
      </View>
    </View>
  );
}