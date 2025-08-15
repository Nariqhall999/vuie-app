import React, { useState } from 'react';
import { X, Music2, Plus, Image as ImageIcon, Lock, Globe, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Track } from '../types';

interface CreatePlaylistProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreatePlaylist({ onClose, onSuccess }: CreatePlaylistProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [selectedTracks, setSelectedTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be signed in to create a playlist');

      let coverUrl = null;
      if (coverFile) {
        const fileExt = coverFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('playlists')
          .upload(filePath, coverFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('playlists')
          .getPublicUrl(filePath);

        coverUrl = publicUrl;
      }

      const { data: playlist, error: playlistError } = await supabase
        .from('playlists')
        .insert({
          user_id: user.id,
          name: name.trim(),
          description: description.trim() || null,
          cover_url: coverUrl,
          is_public: isPublic
        })
        .select()
        .single();

      if (playlistError) throw playlistError;

      if (playlist && selectedTracks.length > 0) {
        const playlistTracks = selectedTracks.map((track, index) => ({
          playlist_id: playlist.id,
          track_id: track.id,
          position: index
        }));

        const { error: tracksError } = await supabase
          .from('playlist_tracks')
          .insert(playlistTracks);

        if (tracksError) throw tracksError;
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error creating playlist:', err);
      setError(err instanceof Error ? err.message : 'Failed to create playlist');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
      <div className="bg-gray-900 w-full max-w-md rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Create New Playlist</h2>
          <button onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Playlist Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-800 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-blue"
              placeholder="Enter playlist name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-800 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-blue resize-none h-24"
              placeholder="Describe your playlist"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Cover Image (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-4 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
                id="cover-upload"
              />
              <label
                htmlFor="cover-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                {coverPreview ? (
                  <img
                    src={coverPreview}
                    alt="Playlist cover"
                    className="w-32 h-32 object-cover rounded mb-2"
                  />
                ) : (
                  <>
                    <ImageIcon size={40} className="text-gray-400 mb-2" />
                    <span className="text-sm text-gray-400">
                      Click to upload cover image
                    </span>
                  </>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Privacy
            </label>
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  isPublic
                    ? 'bg-primary-blue text-black'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                <Globe size={18} />
                <span>Public</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  !isPublic
                    ? 'bg-primary-blue text-black'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                <Lock size={18} />
                <span>Private</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="w-full bg-primary-blue text-black font-medium py-2 rounded-lg hover:bg-primary-blue/90 disabled:opacity-50 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader className="animate-spin mr-2" size={18} />
                Creating Playlist...
              </>
            ) : (
              <>
                <Plus size={18} className="mr-2" />
                Create Playlist
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}