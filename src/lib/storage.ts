import { supabase } from './supabase';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

interface UploadOptions {
  bucket: 'posts' | 'profiles' | 'tracks';
  file: File;
  onProgress?: (progress: number) => void;
}

export async function uploadFile({ bucket, file, onProgress }: UploadOptions): Promise<string> {
  try {
    console.log('Starting file upload:', { bucket, fileName: file.name, fileSize: file.size });
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size exceeds maximum allowed size of 100MB');
    }

    // Validate file type based on bucket
    const allowedTypes = {
      posts: ['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/gif'],
      profiles: ['image/jpeg', 'image/png', 'image/gif'],
      tracks: ['audio/mpeg', 'audio/wav']
    };

    if (!allowedTypes[bucket].includes(file.type)) {
      throw new Error(`Invalid file type. Allowed types for ${bucket}: ${allowedTypes[bucket].join(', ')}`);
    }

    // Get authenticated user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('You must be signed in to upload files');

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const timestamp = Date.now();
    const fileName = `${timestamp}_${Math.random().toString(36).slice(2)}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    console.log('Uploading to path:', filePath);

    // Upload file with progress tracking
    const { error: uploadError, data } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        onUploadProgress: (progress) => {
          if (onProgress) {
            const percentage = (progress.loaded / progress.total) * 100;
            onProgress(Math.round(percentage));
          }
        }
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }
    
    if (!data?.path) {
      console.error('No path returned from upload');
      throw new Error('Upload failed: No path returned');
    }

    console.log('Upload successful, getting public URL for:', data.path);

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    if (!publicUrl) {
      console.error('Failed to get public URL');
      throw new Error('Failed to get public URL');
    }

    console.log('File uploaded successfully:', publicUrl);
    return publicUrl;
  } catch (error) {
    console.error('Upload error:', error);
    throw error instanceof Error ? error : new Error('Upload failed');
  }
}