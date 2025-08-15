import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Search, Plus, Music2, Loader, Heart, Share2, Clock, X } from 'lucide-react';
import WaveSurfer from 'wavesurfer.js';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  audioUrl: string;
  likes: number;
  isLiked?: boolean;
}

const SAMPLE_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Summer Vibes',
    artist: 'Beach Tunes',
    duration: '3:45',
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    likes: 1245,
    isLiked: false
  },
  {
    id: '2',
    title: 'Chill Beats',
    artist: 'Lofi Artist',
    duration: '2:30',
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    likes: 982,
    isLiked: true
  },
  {
    id: '3',
    title: 'Workout Energy',
    artist: 'Fitness Beats',
    duration: '4:12',
    cover: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    likes: 756,
    isLiked: false
  }
];

const GENRES = [
  'All',
  'Trending',
  'Pop',
  'Hip-Hop',
  'Electronic',
  'Rock',
  'Jazz',
  'Classical',
  'R&B',
  'Country'
];

export function Music() {
  const { user } = useAuth();
  const [tracks, setTracks] = useState<Track[]>(SAMPLE_TRACKS);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (selectedTrack && waveformRef.current) {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      wavesurferRef.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#AAAAAA',
        progressColor: '#FF7E47',
        cursorColor: '#A84CE3',
        barWidth: 2,
        barGap: 3,
        height: 60,
        normalize: true,
        backend: 'WebAudio'
      });

      wavesurferRef.current.load(selectedTrack.audioUrl);

      wavesurferRef.current.on('audioprocess', () => {
        if (wavesurferRef.current) {
          const time = wavesurferRef.current.getCurrentTime();
          setCurrentTime(formatTime(time));
        }
      });

      wavesurferRef.current.on('finish', () => {
        setIsPlaying(false);
      });

      return () => {
        if (wavesurferRef.current) {
          wavesurferRef.current.destroy();
        }
      };
    }
  }, [selectedTrack]);

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    if (wavesurferRef.current) {
      if (isPlaying) {
        wavesurferRef.current.pause();
      } else {
        wavesurferRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTrackSelect = (track: Track) => {
    if (selectedTrack?.id === track.id) {
      togglePlayPause();
    } else {
      setIsPlaying(false);
      setSelectedTrack(track);
      setCurrentTime('0:00');
    }
  };

  const handleLike = async (trackId: string) => {
    if (!user) return;

    setTracks(prev => prev.map(track => {
      if (track.id === trackId) {
        return {
          ...track,
          likes: track.isLiked ? track.likes - 1 : track.likes + 1,
          isLiked: !track.isLiked
        };
      }
      return track;
    }));
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || selectedGenre === 'Trending';
    return matchesSearch && matchesGenre;
  });

  return (
    <div className="min-h-screen bg-vuie-black text-vuie-white pt-12 pb-20">
      {/* Header */}
      <div className="p-4 mobile-header">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold mobile-text-xl text-vuie-white flex items-center gap-2">
            <Music2 size={24} className="text-vuie-orange" />
            Music
          </h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-vuie-gray mobile-text-sm">Discover & Create</span>
          </div>
        </div>
      </div>

      {/* Search and Upload */}
      <div className="px-4 space-y-4 mobile-content">
        <div className="flex items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search music..."
              className="vuie-input w-full rounded-full px-4 py-3 pl-12 mobile-input mobile-transition mobile-focus"
            />
            <Search className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
          </div>

          {/* Upload Button */}
          {user && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-vuie flex items-center gap-2 px-4 py-3 rounded-full font-medium mobile-button mobile-transition flex-shrink-0 hover:scale-105"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Upload Music</span>
            </button>
          )}
        </div>

        {/* Genre Filters */}
        <div className="flex overflow-x-auto hide-scrollbar space-x-3 scroll-container">
          {GENRES.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
                selectedGenre === genre
                  ? 'bg-vuie-gradient text-vuie-white'
                  : 'bg-vuie-dark-gray text-vuie-gray'
              }`}
            >
              <span className="mobile-text-sm">{genre}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Music List */}
      <div className="mt-6">
        {filteredTracks.length === 0 ? (
          <div className="text-center py-8 text-vuie-gray mobile-content">
            <Music2 size={48} className="mx-auto mb-4 opacity-50" />
            <p className="mobile-text-base">No tracks found</p>
            <p className="text-sm mobile-text-sm">Try searching for something else</p>
          </div>
        ) : (
          filteredTracks.map((track) => (
            <div
              key={track.id}
              className={`p-4 flex items-center space-x-4 hover:bg-vuie-dark-gray cursor-pointer mobile-transition mobile-list-item ${
                selectedTrack?.id === track.id ? 'bg-vuie-dark-gray' : ''
              }`}
              onClick={() => handleTrackSelect(track)}
            >
              <div className="relative w-12 h-12 flex-shrink-0">
                <img
                  src={track.cover}
                  alt={track.title}
                  className="w-full h-full object-cover rounded mobile-shadow"
                />
                {selectedTrack?.id === track.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlayPause();
                    }}
                    className="absolute inset-0 flex items-center justify-center bg-vuie-black/50 rounded mobile-transition"
                  >
                    {isPlaying ? (
                      <Pause size={20} className="text-vuie-white" />
                    ) : (
                      <Play size={20} className="text-vuie-white" />
                    )}
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium mobile-text-base truncate text-vuie-white">{track.title}</h3>
                <p className="text-sm text-vuie-gray mobile-text-sm truncate">{track.artist}</p>
              </div>

              <div className="flex items-center space-x-3 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLike(track.id);
                  }}
                  className="flex items-center space-x-1 mobile-transition hover:scale-105 vuie-gradient-glow p-2 rounded-full"
                >
                  <Heart
                    size={18}
                    className={track.isLiked ? 'text-vuie-pink fill-vuie-pink' : 'text-vuie-gray'}
                  />
                  <span className="text-sm text-vuie-gray mobile-text-sm">{track.likes}</span>
                </button>
                <button className="text-vuie-gray mobile-transition hover:scale-105 vuie-gradient-glow p-2 rounded-full">
                  <Share2 size={18} />
                </button>
                <span className="text-sm text-vuie-gray mobile-text-sm">{track.duration}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Music Player */}
      {selectedTrack && (
        <div className="fixed bottom-20 left-0 right-0 vuie-card border-t border-vuie-purple/10 p-4 mobile-shadow">
          <div className="flex items-center space-x-4">
            <img
              src={selectedTrack.cover}
              alt={selectedTrack.title}
              className="w-12 h-12 rounded flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-medium mobile-text-base truncate text-vuie-white">{selectedTrack.title}</h3>
              <p className="text-sm text-vuie-gray mobile-text-sm truncate">{selectedTrack.artist}</p>
            </div>
            <div className="flex items-center space-x-4 flex-shrink-0">
              <button
                onClick={togglePlayPause}
                className="w-10 h-10 flex items-center justify-center bg-vuie-gradient text-vuie-white rounded-full mobile-transition hover:scale-110"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
            </div>
          </div>
          <div ref={waveformRef} className="mt-4" />
          <div className="flex justify-between text-sm text-vuie-gray mt-2">
            <span className="mobile-text-sm">{currentTime}</span>
            <span className="mobile-text-sm">{selectedTrack.duration}</span>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-vuie-black/90 flex items-center justify-center z-50 p-4 modal-enter">
          <div className="vuie-modal w-full max-w-md rounded-2xl p-6 mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl text-vuie-white">Upload Music</h2>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm text-vuie-white">Title</label>
                <input
                  type="text"
                  className="vuie-input w-full rounded-xl px-4 py-3 mobile-input mobile-transition mobile-focus"
                  placeholder="Enter song title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm text-vuie-white">Artist</label>
                <input
                  type="text"
                  className="vuie-input w-full rounded-xl px-4 py-3 mobile-input mobile-transition mobile-focus"
                  placeholder="Enter artist name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm text-vuie-white">Genre</label>
                <select className="vuie-input w-full rounded-xl px-4 py-3 mobile-input mobile-transition mobile-focus">
                  {GENRES.filter(genre => genre !== 'All' && genre !== 'Trending').map(genre => (
                    <option key={genre} value={genre.toLowerCase()}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm text-vuie-white">Audio File</label>
                <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center mobile-card">
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    id="audio-upload"
                  />
                  <label
                    htmlFor="audio-upload"
                    className="cursor-pointer flex flex-col items-center mobile-transition hover:scale-105 vuie-gradient-glow"
                  >
                    <Music2 size={40} className="text-vuie-gray mb-3" />
                    <span className="text-sm text-vuie-gray mobile-text-sm">
                      Click to upload audio file (MP3, WAV)
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm text-vuie-white">Cover Image</label>
                <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center mobile-card">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="cover-upload"
                  />
                  <label
                    htmlFor="cover-upload"
                    className="cursor-pointer flex flex-col items-center mobile-transition hover:scale-105 vuie-gradient-glow"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop"
                      alt="Upload cover"
                      className="w-32 h-32 object-cover rounded-xl mb-3 mobile-shadow"
                    />
                    <span className="text-sm text-vuie-gray mobile-text-sm">
                      Click to upload cover image
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="btn-vuie w-full py-3 rounded-xl disabled:opacity-50 flex items-center justify-center mobile-button mobile-transition mobile-focus"
              >
                {isUploading ? (
                  <>
                    <Loader className="animate-spin mr-2" size={18} />
                    Uploading... {uploadProgress}%
                  </>
                ) : (
                  'Upload Music'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}