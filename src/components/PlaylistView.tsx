import React, { useState } from 'react';
import { Play, Pause, Heart, MoreHorizontal, Clock, Music2, Share2 } from 'lucide-react';
import type { Playlist, Track } from '../types';
import { useAuth } from '../lib/auth';

interface PlaylistViewProps {
  playlist: Playlist;
  onPlay: (track: Track) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
}

export function PlaylistView({ playlist, onPlay, currentTrack, isPlaying }: PlaylistViewProps) {
  const { user } = useAuth();
  const [showOptions, setShowOptions] = useState(false);

  const formatDuration = (duration: string) => {
    const [minutes, seconds] = duration.split(':');
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  const getTotalDuration = () => {
    let total = 0;
    playlist.tracks.forEach(track => {
      const [minutes, seconds] = track.duration.split(':').map(Number);
      total += minutes * 60 + seconds;
    });
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes} min ${seconds} sec`;
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Playlist Header */}
      <div className="relative">
        <img
          src={playlist.cover || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop'}
          alt={playlist.name}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black flex items-end p-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{playlist.name}</h1>
            <div className="flex items-center space-x-4 text-sm">
              <img
                src={playlist.author.avatar}
                alt={playlist.author.name}
                className="w-6 h-6 rounded-full"
              />
              <span>{playlist.author.name}</span>
              <span>•</span>
              <span>{playlist.tracks.length} tracks</span>
              <span>•</span>
              <span>{getTotalDuration()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 flex items-center space-x-4">
        <button
          onClick={() => onPlay(playlist.tracks[0])}
          className="w-12 h-12 flex items-center justify-center bg-primary-blue text-black rounded-full"
        >
          {currentTrack && isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>
        {user && user.id !== playlist.user_id && (
          <button className="p-2 hover:bg-gray-800 rounded-full">
            <Heart size={24} />
          </button>
        )}
        <button className="p-2 hover:bg-gray-800 rounded-full">
          <Share2 size={24} />
        </button>
        <button
          onClick={() => setShowOptions(!showOptions)}
          className="p-2 hover:bg-gray-800 rounded-full"
        >
          <MoreHorizontal size={24} />
        </button>
      </div>

      {/* Track List */}
      <div className="px-4">
        <table className="w-full">
          <thead>
            <tr className="text-gray-400 border-b border-gray-800">
              <th className="text-left py-2 w-8">#</th>
              <th className="text-left py-2">Title</th>
              <th className="text-right py-2 w-20">
                <Clock size={16} className="ml-auto" />
              </th>
            </tr>
          </thead>
          <tbody>
            {playlist.tracks.map((track, index) => (
              <tr
                key={track.id}
                className={`group hover:bg-gray-900 ${
                  currentTrack?.id === track.id ? 'bg-gray-900' : ''
                }`}
              >
                <td className="py-2">
                  <button
                    onClick={() => onPlay(track)}
                    className="w-8 h-8 flex items-center justify-center group-hover:bg-primary-blue group-hover:text-black rounded-full"
                  >
                    {currentTrack?.id === track.id && isPlaying ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} />
                    )}
                  </button>
                </td>
                <td className="py-2">
                  <div className="flex items-center space-x-3">
                    <img
                      src={track.cover}
                      alt={track.title}
                      className="w-10 h-10 rounded"
                    />
                    <div>
                      <div className="font-medium">{track.title}</div>
                      <div className="text-sm text-gray-400">{track.artist}</div>
                    </div>
                  </div>
                </td>
                <td className="text-right py-2 text-gray-400">
                  {formatDuration(track.duration)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Description */}
      {playlist.description && (
        <div className="px-4 mt-6">
          <h3 className="text-lg font-semibold mb-2">About this playlist</h3>
          <p className="text-gray-400">{playlist.description}</p>
        </div>
      )}
    </div>
  );
}