import { supabase } from './supabase';
import type { Post, Author } from '../types';

// Helper function to handle errors with retry logic
const handleError = async (error: any, context: string, retryFn?: () => Promise<any>) => {
  console.error(`Error in ${context}:`, error);

  if (error instanceof TypeError && error.message === 'Failed to fetch' && retryFn) {
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second

    for (let i = 0; i < maxRetries; i++) {
      const delay = baseDelay * Math.pow(2, i); // Exponential backoff
      console.log(`Retrying ${context} in ${delay}ms (attempt ${i + 1}/${maxRetries})`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      
      try {
        return await retryFn();
      } catch (retryError) {
        console.error(`Retry ${i + 1} failed:`, retryError);
        if (i === maxRetries - 1) throw retryError;
      }
    }
  }

  if (error instanceof Error) {
    throw error;
  }
  throw new Error(`${context} failed: ${error.message || 'Unknown error'}`);
};

export async function createPost(
  videoUrl: string,
  caption: string,
  music?: string
): Promise<boolean> {
  try {
    if (!caption.trim()) {
      throw new Error('Caption is required');
    }
    
    if (caption.length > 2200) {
      throw new Error('Caption is too long (maximum 2200 characters)');
    }
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to create a post');

    console.log('Creating post with data:', { videoUrl, caption, music });

    const { error: dbError } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        caption: caption || '',
        video_url: videoUrl,
        music: music || 'Original Sound'
      });

    if (dbError) {
      console.error('Database error creating post:', dbError);
      throw dbError;
    }
    
    console.log('Post created successfully');
    return true;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
}

// Profile Operations
export async function updateProfile(
  userId: string,
  updates: {
    username?: string;
    avatar_url?: string;
    banner_url?: string;
    bio?: string;
  }
): Promise<boolean> {
  const updateFn = async () => {
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;
    return true;
  };

  try {
    return await updateFn();
  } catch (error) {
    return await handleError(error, 'updating profile', updateFn);
  }
}

export async function uploadProfileImage(
  userId: string,
  file: File,
  type: 'avatar' | 'banner'
): Promise<string> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${type}_${Math.random().toString(36).slice(2)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('profiles')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('profiles')
      .getPublicUrl(filePath);

    if (!publicUrl) throw new Error('Failed to get public URL');

    // Update profile with new image URL
    const updates = type === 'avatar' 
      ? { avatar_url: publicUrl }
      : { banner_url: publicUrl };
    
    await updateProfile(userId, updates);

    return publicUrl;
  } catch (error) {
    console.error('Error uploading profile image:', error);
    throw error;
  }
}

// Post Operations
export async function getFeedPosts(type: 'fyp' | 'following'): Promise<Post[]> {
  try {
    console.log('Fetching feed posts:', type);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (type === 'following' && !user) {
      console.log('No user found for following feed');
      return [];
    }

    // Get posts query
    let query = supabase
      .from('posts')
      .select(`
        id,
        caption,
        video_url,
        music,
        likes_count,
        comments_count,
        shares_count,
        created_at,
        profiles!posts_user_id_fkey (
          id,
          username,
          avatar_url,
          bio,
          followers_count,
          following_count,
          likes_count
        )
      `)
      .order('created_at', { ascending: false });

    if (type === 'following' && user) {
      // Get following IDs
      const { data: followingData, error: followingError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id);

      if (followingError) {
        throw handleError(followingError, 'Fetching following list');
      }

      const followingIds = followingData?.map(f => f.following_id) || [];
      console.log('Following IDs:', followingIds);

      if (followingIds.length === 0) {
        console.log('User is not following anyone');
        return [];
      }

      // Filter posts by following
      query = query.in('user_id', followingIds);
    }

    const { data: posts, error: postsError } = await query.limit(20);

    if (postsError) {
      throw handleError(postsError, 'Fetching posts');
    }

    if (!posts) {
      return [];
    }

    // Get liked status if user is logged in
    let likedPostIds = new Set<string>();
    let followingIds = new Set<string>();

    if (user) {
      const [{ data: likedPosts }, { data: following }] = await Promise.all([
        supabase
          .from('likes')
          .select('post_id')
          .eq('user_id', user.id),
        supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id)
      ]);

      likedPostIds = new Set(likedPosts?.map(like => like.post_id) || []);
      followingIds = new Set(following?.map(f => f.following_id) || []);
    }

    return posts.map(post => ({
      id: post.id,
      author: {
        name: post.profiles.username,
        username: post.profiles.username,
        avatar: post.profiles.avatar_url || `https://api.dicebear.com/7.x/avatars/svg?seed=${post.profiles.id}`,
        bio: post.profiles.bio || '',
        followers: post.profiles.followers_count?.toString() || '0',
        following: post.profiles.following_count?.toString() || '0',
        likes: post.profiles.likes_count?.toString() || '0'
      },
      content: {
        text: post.caption || '',
        videoUrl: post.video_url
      },
      timestamp: new Date(post.created_at).toLocaleDateString(),
      likes: post.likes_count || 0,
      comments: post.comments_count || 0,
      shares: post.shares_count || 0,
      isLiked: user ? likedPostIds.has(post.id) : false,
      music: post.music || 'Original Sound',
      isFollowed: user ? followingIds.has(post.profiles.id) : false
    }));
  } catch (error) {
    console.error('Error in getFeedPosts:', error);
    return [];
  }
}

// Like Operations
export async function likePost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to like posts');

    const { error } = await supabase
      .from('likes')
      .insert({ user_id: user.id, post_id: postId });

    if (error) {
      if (error.code === '23505') { // Unique violation
        return true; // Post is already liked
      }
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error liking post:', error);
    throw error;
  }
}

export async function unlikePost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to unlike posts');

    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', user.id)
      .eq('post_id', postId);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error unliking post:', error);
    throw error;
  }
}

// Comment Operations
export async function addComment(postId: string, content: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to comment');

    if (!content.trim()) {
      throw new Error('Comment cannot be empty');
    }

    const { error } = await supabase
      .from('comments')
      .insert({
        user_id: user.id,
        post_id: postId,
        content: content.trim()
      });

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
}

// Follow Operations
export async function followUser(username: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to follow users');

    // Get the user's ID from their username
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    if (userError || !userData) {
      throw new Error('User not found');
    }

    // Prevent self-following
    if (userData.id === user.id) {
      throw new Error('You cannot follow yourself');
    }

    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: user.id,
        following_id: userData.id
      });

    if (error) {
      if (error.code === '23505') { // Unique violation
        return true; // Already following
      }
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error following user:', error);
    throw error;
  }
}

export async function unfollowUser(username: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to unfollow users');

    // Get the user's ID from their username
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    if (userError || !userData) {
      throw new Error('User not found');
    }

    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', user.id)
      .eq('following_id', userData.id);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error unfollowing user:', error);
    throw error;
  }
}

// Bookmark Operations
export async function bookmarkPost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to bookmark posts');

    const { error } = await supabase
      .from('bookmarks')
      .insert({ user_id: user.id, post_id: postId });

    if (error) {
      if (error.code === '23505') { // Unique violation
        return true; // Already bookmarked
      }
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error bookmarking post:', error);
    throw error;
  }
}

export async function unbookmarkPost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to remove bookmarks');

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', user.id)
      .eq('post_id', postId);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error removing bookmark:', error);
    throw error;
  }
}

// Message Operations
export async function sendMessage(recipientId: string, content: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to send messages');

    const { error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id,
        recipient_id: recipientId,
        content: content.trim()
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

export async function markMessageAsRead(messageId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to update messages');

    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('id', messageId)
      .eq('recipient_id', user.id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error marking message as read:', error);
    throw error;
  }
}

// Store Operations
export async function createStore(storeData: {
  name: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  categories?: string[];
  is_active?: boolean;
}): Promise<{ id: string } | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to create a store');

    const { data, error } = await supabase
      .from('stores')
      .insert({
        user_id: user.id,
        name: storeData.name,
        description: storeData.description || null,
        logo_url: storeData.logo_url || null,
        banner_url: storeData.banner_url || null,
        categories: storeData.categories || [],
        is_active: storeData.is_active || false
      })
      .select('id')
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating store:', error);
    throw error;
  }
}

export async function updateStore(
  storeId: string,
  updates: {
    name?: string;
    description?: string;
    logo_url?: string;
    banner_url?: string;
    categories?: string[];
    is_active?: boolean;
  }
): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to update a store');

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('user_id')
      .eq('id', storeId)
      .single();

    if (storeError) throw storeError;
    if (!store) throw new Error('Store not found');
    if (store.user_id !== user.id) throw new Error('You do not own this store');

    const { error } = await supabase
      .from('stores')
      .update(updates)
      .eq('id', storeId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating store:', error);
    throw error;
  }
}

export async function deleteStore(storeId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to delete a store');

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('user_id')
      .eq('id', storeId)
      .single();

    if (storeError) throw storeError;
    if (!store) throw new Error('Store not found');
    if (store.user_id !== user.id) throw new Error('You do not own this store');

    const { error } = await supabase
      .from('stores')
      .delete()
      .eq('id', storeId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting store:', error);
    throw error;
  }
}

export async function createProduct(
  storeId: string,
  productData: {
    name: string;
    description?: string;
    price: number;
    image_url?: string;
    category?: string;
    in_stock?: boolean;
  }
): Promise<{ id: string } | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to create a product');

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('user_id')
      .eq('id', storeId)
      .single();

    if (storeError) throw storeError;
    if (!store) throw new Error('Store not found');
    if (store.user_id !== user.id) throw new Error('You do not own this store');

    const { data, error } = await supabase
      .from('products')
      .insert({
        store_id: storeId,
        name: productData.name,
        description: productData.description || null,
        price: productData.price,
        image_url: productData.image_url || null,
        category: productData.category || null,
        in_stock: productData.in_stock !== undefined ? productData.in_stock : true
      })
      .select('id')
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
}

export async function updateProduct(
  productId: string,
  updates: {
    name?: string;
    description?: string;
    price?: number;
    image_url?: string;
    category?: string;
    in_stock?: boolean;
  }
): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to update a product');

    // Verify product ownership
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('store_id')
      .eq('id', productId)
      .single();

    if (productError) throw productError;
    if (!product) throw new Error('Product not found');

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('user_id')
      .eq('id', product.store_id)
      .single();

    if (storeError) throw storeError;
    if (!store) throw new Error('Store not found');
    if (store.user_id !== user.id) throw new Error('You do not own this store');

    const { error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

export async function deleteProduct(productId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to delete a product');

    // Verify product ownership
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('store_id')
      .eq('id', productId)
      .single();

    if (productError) throw productError;
    if (!product) throw new Error('Product not found');

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('user_id')
      .eq('id', product.store_id)
      .single();

    if (storeError) throw storeError;
    if (!store) throw new Error('Store not found');
    if (store.user_id !== user.id) throw new Error('You do not own this store');

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

export async function getUserStore(): Promise<any | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('stores')
      .select(`
        *,
        products (
          id,
          name,
          price,
          image_url,
          category,
          in_stock
        )
      `)
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Error fetching user store:', error);
    return null;
  }
}