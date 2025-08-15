import React, { useState, useRef } from 'react';
import { Video, Image, Music2, X, Upload, Loader, Camera, Sparkles, Search, Send, Radio, Settings, Users, MessageSquare, BarChart3, Shield, Clock, Zap, Eye, EyeOff, Volume2, VolumeX, Play, Pause, Square, RotateCcw, AlertTriangle, TrendingUp, Heart, UserPlus, DollarSign, Bell } from 'lucide-react';
import { createPost } from '../lib/api';
import { uploadFile } from '../lib/storage';

interface Template {
  id: string;
  name: string;
  thumbnail: string;
  videoUrl: string;
}

const TRENDING_MUSIC = [
  { id: '1', title: 'Trending Hit 1', artist: 'Artist 1', duration: '0:30' },
  { id: '2', title: 'Popular Song 2', artist: 'Artist 2', duration: '0:30' },
  { id: '3', title: 'Viral Sound 3', artist: 'Artist 3', duration: '0:30' },
];

const TRENDING_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'Trending Dance',
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&h=500&fit=crop',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-dancing-under-blue-light-1437-large.mp4',
  },
  {
    id: '2',
    name: 'Transition Effect',
    thumbnail: 'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=500&h=500&fit=crop',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-woman-transitions-under-colorful-lights-1230-large.mp4',
  }
];

interface CreatePostProps {
  onClose: () => void;
}

export function CreatePost({ onClose }: CreatePostProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState(false);
  const [caption, setCaption] = useState('');
  const [music, setMusic] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showMusicModal, setShowMusicModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [musicSearch, setMusicSearch] = useState('');
  const [templateSearch, setTemplateSearch] = useState('');
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [showLiveOptions, setShowLiveOptions] = useState(false);
  const [liveTitle, setLiveTitle] = useState('');
  const [liveDescription, setLiveDescription] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showStreamManager, setShowStreamManager] = useState(false);
  const [streamStats, setStreamStats] = useState({
    viewers: 0,
    duration: '00:00:00',
    bitrate: '2500 kbps',
    droppedFrames: 0,
    followers: 0,
    donations: 0
  });
  const [streamSettings, setStreamSettings] = useState({
    chatEnabled: true,
    emoteOnly: false,
    slowMode: false,
    slowModeDelay: 30
  });
  const [activeStreamTab, setActiveStreamTab] = useState<'overview' | 'chat' | 'stats' | 'settings'>('overview');
  const [chatMessages, setChatMessages] = useState([
    { id: '1', username: 'viewer123', message: 'Great stream!', timestamp: '2:30 PM' },
    { id: '2', username: 'fan456', message: 'Love your content!', timestamp: '2:31 PM' },
    { id: '3', username: 'user789', message: 'Can you do a tutorial?', timestamp: '2:32 PM' }
  ]);
  const [mutedUsers, setMutedUsers] = useState<Set<string>>(new Set());
  const [bannedUsers, setBannedUsers] = useState<Set<string>>(new Set());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setIsVideo(file.type.startsWith('video/'));
      setPermissionError(null);
    }
  };

  const startCamera = async (video: boolean) => {
    try {
      setPermissionError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: video,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsVideo(video);
    } catch (error) {
      console.error('Error accessing camera:', error);
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          setPermissionError('Camera access was denied. Please allow camera access to record.');
        } else if (error.name === 'NotFoundError') {
          setPermissionError('No camera found. Please connect a camera to your device.');
        } else {
          setPermissionError('An error occurred while accessing the camera. Please try again.');
        }
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    setIsRecording(false);
    setPermissionError(null);
  };

  const toggleVideoRecording = () => {
    if (!stream) return;

    if (!isRecording) {
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setPreviewUrl(URL.createObjectURL(blob));
        setSelectedFile(new File([blob], 'recording.webm', { type: 'video/webm' }));
        stopCamera();
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } else if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          setPreviewUrl(URL.createObjectURL(blob));
          setSelectedFile(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
          stopCamera();
        }
      }, 'image/jpeg');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setPermissionError('Please select a file to upload');
      return;
    }
    
    if (!caption.trim()) {
      setPermissionError('Please add a caption to your post');
      return;
    }
    
    setIsUploading(true);
    setPermissionError(null);
    
    try {
      const url = await uploadFile({
        bucket: 'posts',
        file: selectedFile,
        onProgress: setUploadProgress
      });
      
      await createPost(url, caption, music);
      
      // Show success message
      alert('Post created successfully!');
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      if (error instanceof Error) {
        setPermissionError(error.message);
      } else {
        setPermissionError('An error occurred while creating your post.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleMuteUser = (username: string) => {
    setMutedUsers(prev => new Set([...prev, username]));
    setChatMessages(prev => prev.filter(msg => msg.username !== username));
  };

  const handleBanUser = (username: string) => {
    setBannedUsers(prev => new Set([...prev, username]));
    setChatMessages(prev => prev.filter(msg => msg.username !== username));
  };

  const handleTimeoutUser = (username: string) => {
    // Temporarily remove user's messages for 5 minutes
    setChatMessages(prev => prev.filter(msg => msg.username !== username));
    setTimeout(() => {
      // In a real app, this would restore the user's ability to chat
      console.log(`${username} timeout expired`);
    }, 5 * 60 * 1000);
  };

  const handleEndStream = () => {
    if (window.confirm('Are you sure you want to end the stream?')) {
      stopCamera();
      setIsLive(false);
      setShowStreamManager(false);
      onClose();
    }
  };

  const updateStreamTitle = () => {
    // In a real app, this would update the stream metadata
    console.log('Stream title updated:', liveTitle);
  };

  const updateStreamDescription = () => {
    // In a real app, this would update the stream metadata
    console.log('Stream description updated:', liveDescription);
  };

  return (
    <div className="fixed inset-0 bg-vuie-black/90 z-50 modal-enter">
      <div className="h-full max-h-screen overflow-y-auto scroll-container">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-vuie-purple/10 mobile-header">
            <button 
              onClick={onClose}
              className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
            >
              <X size={24} className="text-vuie-white" />
            </button>
            <h2 className="text-xl font-bold text-vuie-white mobile-text-xl">Create New Post</h2>
            <button
              onClick={handleUpload}
              disabled={!selectedFile || !caption.trim() || isUploading}
              className="text-vuie-orange font-semibold disabled:opacity-50 flex items-center gap-2 p-2 mobile-transition hover:scale-105 vuie-gradient-glow"
            >
              {isUploading ? (
                <>
                  <Loader className="animate-spin" size={18} />
                  <span>{uploadProgress}%</span>
                </>
              ) : (
                'Post'
              )}
            </button>
          </div>

          <div className="p-4 mobile-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mobile-grid">
              {/* Upload Area */}
              <div className="aspect-square vuie-card rounded-xl flex flex-col items-center justify-center p-6 mobile-card mobile-shadow">
                {previewUrl ? (
                  <div className="relative w-full h-full">
                    {isVideo ? (
                      <video
                        src={previewUrl}
                        className="w-full h-full object-cover rounded-xl"
                        controls
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    )}
                    <button
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                        setSelectedTemplate(null);
                      }}
                      className="absolute top-4 right-4 bg-vuie-black/50 p-2 rounded-full hover:bg-vuie-black/75 mobile-transition vuie-gradient-glow"
                    >
                      <X size={20} className="text-vuie-white" />
                    </button>
                  </div>
                ) : stream ? (
                  <div className="relative w-full h-full">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover rounded-xl"
                      autoPlay
                      playsInline
                      muted={!isLive}
                    />
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                      {isLive ? (
                        <button
                          onClick={stopCamera}
                          className="px-6 py-2 bg-vuie-pink hover:bg-vuie-pink/90 rounded-full font-medium flex items-center gap-2 mobile-button mobile-transition"
                        >
                          <Radio size={20} />
                          End Stream
                        </button>
                      ) : isVideo ? (
                        <button
                          onClick={toggleVideoRecording}
                          className={`px-6 py-2 rounded-full font-medium mobile-button mobile-transition ${isRecording ? 'bg-vuie-pink hover:bg-vuie-pink/90' : 'bg-vuie-gradient'}`}
                        >
                          {isRecording ? 'Stop Recording' : 'Start Recording'}
                        </button>
                      ) : (
                        <button
                          onClick={capturePhoto}
                          className="btn-vuie px-6 py-2 rounded-full font-medium mobile-button mobile-transition"
                        >
                          Capture Photo
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="video/*,image/*"
                      className="hidden"
                    />
                    {permissionError ? (
                      <div className="text-vuie-pink mb-4">
                        <X size={48} className="mx-auto mb-2" />
                        <p className="mobile-text-base">{permissionError}</p>
                        <button
                          onClick={() => setPermissionError(null)}
                          className="mt-4 text-vuie-white bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 px-4 py-2 rounded-lg mobile-button mobile-transition"
                        >
                          Try Again
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload size={48} className="text-vuie-gray mx-auto mb-4" />
                        <p className="text-vuie-white font-medium mb-6 text-xl mobile-text-lg">
                          Choose capture method
                        </p>
                        <div className="grid grid-cols-2 gap-3 mobile-grid">
                          <button
                            onClick={() => startCamera(true)}
                            className="flex flex-col items-center gap-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 text-vuie-white p-6 rounded-xl mobile-card mobile-transition vuie-gradient-glow"
                          >
                            <Video size={32} />
                            <span className="text-lg mobile-text-base">Record Video</span>
                          </button>
                          <button
                            onClick={() => startCamera(false)}
                            className="flex flex-col items-center gap-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 text-vuie-white p-6 rounded-xl mobile-card mobile-transition vuie-gradient-glow"
                          >
                            <Camera size={32} />
                            <span className="text-lg mobile-text-base">Take Photo</span>
                          </button>
                          <button
                            onClick={() => setShowLiveOptions(true)}
                            className="flex flex-col items-center gap-3 bg-vuie-pink hover:bg-vuie-pink/90 text-vuie-white p-6 rounded-xl mobile-card mobile-transition"
                          >
                            <Radio size={32} />
                            <span className="text-lg mobile-text-base">Go Live</span>
                          </button>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-col items-center gap-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 text-vuie-white p-6 rounded-xl mobile-card mobile-transition vuie-gradient-glow"
                          >
                            <Upload size={32} />
                            <span className="text-lg mobile-text-base">Upload File</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Stream Manager Button - Only visible when live streaming */}
              {isLive && stream && (
                <button
                  onClick={() => setShowStreamManager(true)}
                  className="fixed bottom-4 left-4 bg-vuie-gradient hover:bg-vuie-gradient-hover text-vuie-white p-3 rounded-full shadow-lg flex items-center gap-2 mobile-transition hover:scale-105 z-10"
                >
                  <Settings size={20} />
                  <span className="hidden sm:inline mobile-text-sm">Stream Manager</span>
                </button>
              )}

              {/* Caption and Music */}
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base text-vuie-white">Caption</label>
                  <textarea
                    placeholder="Write a caption... (required)"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="vuie-input w-full h-40 placeholder-vuie-gray resize-none focus:outline-none focus:ring-2 focus:ring-vuie-orange rounded-xl p-4 text-lg mobile-input mobile-transition mobile-focus"
                    required
                  />
                  <p className="text-vuie-gray text-sm mt-1 mobile-text-sm">
                    {caption.length}/2200 characters
                  </p>
                </div>
                
                {/* Music Selection */}
                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base text-vuie-white">Music</label>
                  <button 
                    onClick={() => setShowMusicModal(true)}
                    className="w-full flex items-center gap-3 p-4 vuie-input rounded-xl hover:bg-vuie-dark-gray/80 mobile-transition"
                  >
                    <Music2 size={24} className="text-vuie-gray flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Add music"
                      value={music}
                      onChange={(e) => setMusic(e.target.value)}
                      className="flex-1 bg-transparent text-vuie-white placeholder-vuie-gray focus:outline-none cursor-pointer mobile-text-base mobile-focus"
                      readOnly
                    />
                    <Sparkles size={20} className="text-vuie-orange flex-shrink-0" />
                  </button>
                </div>

                {/* Template Selection */}
                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base text-vuie-white">Template</label>
                  <button 
                    onClick={() => setShowTemplatesModal(true)}
                    className="w-full flex items-center gap-3 p-4 vuie-input rounded-xl hover:bg-vuie-dark-gray/80 mobile-transition"
                  >
                    <Sparkles size={24} className="text-vuie-gray flex-shrink-0" />
                    <span className="flex-1 text-vuie-gray mobile-text-base">Use template</span>
                    <Sparkles size={20} className="text-vuie-orange flex-shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Music Modal */}
      {showMusicModal && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 modal-enter">
          <div className="h-full max-h-screen overflow-y-auto scroll-container">
            <div className="max-w-2xl mx-auto p-6 mobile-content">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold mobile-text-xl text-vuie-white">Select Music</h3>
                <button 
                  onClick={() => setShowMusicModal(false)}
                  className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
                >
                  <X size={24} className="text-vuie-white" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative mb-6">
                <input
                  type="text"
                  value={musicSearch}
                  onChange={(e) => setMusicSearch(e.target.value)}
                  placeholder="Search music..."
                  className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                />
                <Search className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
              </div>

              <div className="space-y-3">
                {TRENDING_MUSIC
                  .filter(track => 
                    track.title.toLowerCase().includes(musicSearch.toLowerCase()) ||
                    track.artist.toLowerCase().includes(musicSearch.toLowerCase())
                  )
                  .map((track) => (
                    <button
                      key={track.id}
                      className="w-full flex items-center gap-4 p-4 vuie-card rounded-xl hover:bg-vuie-dark-gray/80 mobile-list-item mobile-transition"
                      onClick={() => {
                        setMusic(`${track.title} - ${track.artist}`);
                        setShowMusicModal(false);
                      }}
                    >
                      <Music2 size={24} className="text-vuie-gray flex-shrink-0" />
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-vuie-white font-medium text-lg mobile-text-base truncate">{track.title}</p>
                        <p className="text-vuie-gray mobile-text-sm truncate">{track.artist}</p>
                      </div>
                      <span className="text-vuie-gray mobile-text-sm flex-shrink-0">{track.duration}</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplatesModal && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 modal-enter">
          <div className="h-full max-h-screen overflow-y-auto scroll-container">
            <div className="max-w-2xl mx-auto p-6 mobile-content">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold mobile-text-xl text-vuie-white">Select Template</h3>
                <button 
                  onClick={() => setShowTemplatesModal(false)}
                  className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
                >
                  <X size={24} className="text-vuie-white" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative mb-6">
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="Search templates..."
                  className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                />
                <Search className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
              </div>

              <div className="grid grid-cols-2 gap-3 mobile-grid">
                {TRENDING_TEMPLATES
                  .filter(template =>
                    template.name.toLowerCase().includes(templateSearch.toLowerCase())
                  )
                  .map((template) => (
                    <button
                      key={template.id}
                      className="relative aspect-square rounded-xl overflow-hidden group mobile-card mobile-shadow mobile-transition"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setShowTemplatesModal(false);
                      }}
                    >
                      <img
                        src={template.thumbnail}
                        alt={template.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-vuie-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="text-vuie-white font-medium text-lg text-center mobile-text-base">
                          {template.name}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Options Modal */}
      {showLiveOptions && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 modal-enter">
          <div className="h-full max-h-screen overflow-y-auto scroll-container">
            <div className="max-w-2xl mx-auto p-6 mobile-content">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold mobile-text-xl text-vuie-white">Go Live</h3>
                <button 
                  onClick={() => setShowLiveOptions(false)}
                  className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
                >
                  <X size={24} className="text-vuie-white" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base text-vuie-white">Stream Title</label>
                  <input
                    type="text"
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    placeholder="Give your stream a title..."
                    className="vuie-input w-full px-4 py-3 rounded-xl mobile-input mobile-transition mobile-focus"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base text-vuie-white">Description</label>
                  <textarea
                    value={liveDescription}
                    onChange={(e) => setLiveDescription(e.target.value)}
                    placeholder="Tell viewers about your stream..."
                    className="vuie-input w-full px-4 py-3 rounded-xl h-32 resize-none mobile-input mobile-transition mobile-focus"
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-6">
                  <button
                    onClick={() => setShowLiveOptions(false)}
                    className="px-6 py-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-xl text-lg mobile-button mobile-transition text-vuie-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setShowLiveOptions(false);
                      setIsLive(true);
                      startCamera(true);
                    }}
                    className="px-6 py-3 bg-vuie-pink hover:bg-vuie-pink/90 rounded-xl text-lg flex items-center gap-2 mobile-button mobile-transition text-vuie-white"
                  >
                    <Radio size={20} />
                    <span className="mobile-text-base">Start Stream</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stream Manager Modal */}
      {showStreamManager && isLive && (
        <div className="fixed inset-0 bg-vuie-black/95 z-50 flex items-center justify-center p-4 modal-enter">
          <div className="vuie-modal w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-vuie-purple/20">
              <h2 className="text-2xl font-bold text-vuie-white flex items-center gap-3">
                <Radio size={28} className="text-vuie-pink animate-pulse" />
                Stream Manager
                <span className="text-sm bg-vuie-pink px-2 py-1 rounded-full">LIVE</span>
              </h2>
              <button 
                onClick={() => setShowStreamManager(false)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-vuie-purple/20 bg-vuie-deep-black">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'chat', label: 'Chat Moderation', icon: MessageSquare },
                { id: 'stats', label: 'Performance', icon: TrendingUp },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveStreamTab(id as any)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                    activeStreamTab === id
                      ? 'bg-vuie-gradient text-vuie-white border-b-2 border-vuie-orange'
                      : 'text-vuie-gray hover:text-vuie-white hover:bg-vuie-dark-gray'
                  }`}
                >
                  <Icon size={18} />
                  <span className="mobile-text-sm">{label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 scroll-container">
              {/* Overview Tab */}
              {activeStreamTab === 'overview' && (
                <div className="space-y-6">
                  {/* Stream Info Editor */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="vuie-card rounded-xl p-6">
                      <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                        <Video size={20} className="text-vuie-orange" />
                        Stream Information
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-vuie-gray mb-2">Stream Title</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={liveTitle}
                              onChange={(e) => setLiveTitle(e.target.value)}
                              className="vuie-input flex-1 rounded-lg px-4 py-2"
                              placeholder="Enter stream title"
                            />
                            <button
                              onClick={updateStreamTitle}
                              className="btn-vuie px-4 py-2 rounded-lg"
                            >
                              Update
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-vuie-gray mb-2">Description</label>
                          <div className="flex gap-2">
                            <textarea
                              value={liveDescription}
                              onChange={(e) => setLiveDescription(e.target.value)}
                              className="vuie-input flex-1 rounded-lg px-4 py-2 h-24 resize-none"
                              placeholder="Stream description"
                            />
                            <button
                              onClick={updateStreamDescription}
                              className="btn-vuie px-4 py-2 rounded-lg self-start"
                            >
                              Update
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live Stats */}
                    <div className="vuie-card rounded-xl p-6">
                      <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                        <Users size={20} className="text-vuie-purple" />
                        Live Statistics
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-vuie-dark-gray rounded-lg">
                          <p className="text-2xl font-bold text-vuie-white">{streamStats.viewers}</p>
                          <p className="text-vuie-gray text-sm">Current Viewers</p>
                        </div>
                        <div className="text-center p-3 bg-vuie-dark-gray rounded-lg">
                          <p className="text-xl font-bold text-vuie-white">{streamStats.duration}</p>
                          <p className="text-vuie-gray text-sm">Stream Duration</p>
                        </div>
                        <div className="text-center p-3 bg-vuie-dark-gray rounded-lg">
                          <p className="text-lg font-bold text-green-500">+{streamStats.followers}</p>
                          <p className="text-vuie-gray text-sm">New Followers</p>
                        </div>
                        <div className="text-center p-3 bg-vuie-dark-gray rounded-lg">
                          <p className="text-lg font-bold text-yellow-500">${streamStats.donations}</p>
                          <p className="text-vuie-gray text-sm">Donations</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Alerts Dashboard */}
                  <div className="vuie-card rounded-xl p-6">
                    <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                      <Bell size={20} className="text-vuie-pink" />
                      Recent Alerts
                    </h3>
                    <div className="space-y-3">
                      {[
                        { type: 'follow', user: 'newuser123', time: '2 min ago', icon: UserPlus, color: 'text-green-500' },
                        { type: 'donation', user: 'generous_fan', amount: '$5.00', time: '5 min ago', icon: DollarSign, color: 'text-yellow-500' },
                        { type: 'follow', user: 'creator_fan', time: '8 min ago', icon: UserPlus, color: 'text-green-500' }
                      ].map((alert, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-vuie-dark-gray rounded-lg">
                          <alert.icon size={20} className={alert.color} />
                          <div className="flex-1">
                            <p className="text-vuie-white font-medium">
                              {alert.type === 'follow' ? `${alert.user} followed you!` : 
                               alert.type === 'donation' ? `${alert.user} donated ${alert.amount}!` : alert.user}
                            </p>
                            <p className="text-vuie-gray text-sm">{alert.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Stream Controls */}
                  <div className="vuie-card rounded-xl p-6">
                    <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                      <Zap size={20} className="text-vuie-indigo" />
                      Stream Controls
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      <button className="flex items-center gap-2 px-4 py-2 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-lg text-vuie-white">
                        <Pause size={18} />
                        Pause Stream
                      </button>
                      <button className="flex items-center gap-2 px-4 py-2 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-lg text-vuie-white">
                        <RotateCcw size={18} />
                        Restart Stream
                      </button>
                      <button 
                        onClick={handleEndStream}
                        className="flex items-center gap-2 px-4 py-2 bg-vuie-pink hover:bg-vuie-pink/90 rounded-lg text-vuie-white"
                      >
                        <Square size={18} />
                        End Stream
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Chat Moderation Tab */}
              {activeStreamTab === 'chat' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Live Chat */}
                    <div className="vuie-card rounded-xl p-6">
                      <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                        <MessageSquare size={20} className="text-vuie-orange" />
                        Live Chat
                      </h3>
                      <div className="h-64 overflow-y-auto bg-vuie-deep-black rounded-lg p-4 space-y-2 scroll-container">
                        {chatMessages.map((msg) => (
                          <div key={msg.id} className="flex items-start gap-2 group">
                            <div className="flex-1">
                              <span className="font-medium text-vuie-white">{msg.username}: </span>
                              <span className="text-vuie-gray">{msg.message}</span>
                              <span className="text-xs text-vuie-gray ml-2">{msg.timestamp}</span>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                              <button
                                onClick={() => handleTimeoutUser(msg.username)}
                                className="p-1 bg-yellow-500/20 hover:bg-yellow-500/30 rounded text-yellow-500"
                                title="Timeout (5 min)"
                              >
                                <Clock size={12} />
                              </button>
                              <button
                                onClick={() => handleMuteUser(msg.username)}
                                className="p-1 bg-vuie-orange/20 hover:bg-vuie-orange/30 rounded text-vuie-orange"
                                title="Mute"
                              >
                                <VolumeX size={12} />
                              </button>
                              <button
                                onClick={() => handleBanUser(msg.username)}
                                className="p-1 bg-vuie-pink/20 hover:bg-vuie-pink/30 rounded text-vuie-pink"
                                title="Ban"
                              >
                                <Shield size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Moderation Tools */}
                    <div className="vuie-card rounded-xl p-6">
                      <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                        <Shield size={20} className="text-vuie-pink" />
                        Moderation Tools
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-vuie-white mb-2">Quick Actions</h4>
                          <div className="flex flex-wrap gap-2">
                            <button className="px-3 py-2 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-lg text-vuie-white text-sm">
                              Clear Chat
                            </button>
                            <button className="px-3 py-2 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-lg text-vuie-white text-sm">
                              Followers Only
                            </button>
                            <button className="px-3 py-2 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 rounded-lg text-vuie-white text-sm">
                              Subscribers Only
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-vuie-white mb-2">Muted Users ({mutedUsers.size})</h4>
                          <div className="max-h-24 overflow-y-auto bg-vuie-deep-black rounded-lg p-2">
                            {Array.from(mutedUsers).map(user => (
                              <div key={user} className="flex justify-between items-center py-1">
                                <span className="text-vuie-gray text-sm">{user}</span>
                                <button
                                  onClick={() => setMutedUsers(prev => {
                                    const newSet = new Set(prev);
                                    newSet.delete(user);
                                    return newSet;
                                  })}
                                  className="text-green-500 hover:text-green-400 text-xs"
                                >
                                  Unmute
                                </button>
                              </div>
                            ))}
                            {mutedUsers.size === 0 && (
                              <p className="text-vuie-gray text-sm">No muted users</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-vuie-white mb-2">Banned Users ({bannedUsers.size})</h4>
                          <div className="max-h-24 overflow-y-auto bg-vuie-deep-black rounded-lg p-2">
                            {Array.from(bannedUsers).map(user => (
                              <div key={user} className="flex justify-between items-center py-1">
                                <span className="text-vuie-gray text-sm">{user}</span>
                                <button
                                  onClick={() => setBannedUsers(prev => {
                                    const newSet = new Set(prev);
                                    newSet.delete(user);
                                    return newSet;
                                  })}
                                  className="text-green-500 hover:text-green-400 text-xs"
                                >
                                  Unban
                                </button>
                              </div>
                            ))}
                            {bannedUsers.size === 0 && (
                              <p className="text-vuie-gray text-sm">No banned users</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Performance Stats Tab */}
              {activeStreamTab === 'stats' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="vuie-card rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-vuie-white mb-1">{streamStats.bitrate}</div>
                      <div className="text-vuie-gray text-sm">Bitrate</div>
                      <div className="text-green-500 text-xs mt-1">Stable</div>
                    </div>
                    <div className="vuie-card rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-vuie-white mb-1">{streamStats.droppedFrames}</div>
                      <div className="text-vuie-gray text-sm">Dropped Frames</div>
                      <div className="text-green-500 text-xs mt-1">Good</div>
                    </div>
                    <div className="vuie-card rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-vuie-white mb-1">1080p</div>
                      <div className="text-vuie-gray text-sm">Resolution</div>
                      <div className="text-green-500 text-xs mt-1">HD</div>
                    </div>
                    <div className="vuie-card rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-vuie-white mb-1">30 FPS</div>
                      <div className="text-vuie-gray text-sm">Frame Rate</div>
                      <div className="text-green-500 text-xs mt-1">Smooth</div>
                    </div>
                  </div>

                  <div className="vuie-card rounded-xl p-6">
                    <h3 className="text-xl font-bold text-vuie-white mb-4">Stream Health</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-vuie-gray">Connection Quality</span>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-green-500 font-medium">Excellent</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-vuie-gray">Upload Speed</span>
                        <span className="text-vuie-white font-medium">5.2 Mbps</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-vuie-gray">Server Latency</span>
                        <span className="text-vuie-white font-medium">45ms</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-vuie-gray">CPU Usage</span>
                        <span className="text-vuie-white font-medium">23%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeStreamTab === 'settings' && (
                <div className="space-y-6">
                  <div className="vuie-card rounded-xl p-6">
                    <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                      <MessageSquare size={20} className="text-vuie-orange" />
                      Chat Settings
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-vuie-white font-medium">Enable Chat</span>
                          <p className="text-vuie-gray text-sm">Allow viewers to send messages</p>
                        </div>
                        <button
                          onClick={() => setStreamSettings(prev => ({ ...prev, chatEnabled: !prev.chatEnabled }))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            streamSettings.chatEnabled ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                              streamSettings.chatEnabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-vuie-white font-medium">Emote Only Mode</span>
                          <p className="text-vuie-gray text-sm">Only allow emotes in chat</p>
                        </div>
                        <button
                          onClick={() => setStreamSettings(prev => ({ ...prev, emoteOnly: !prev.emoteOnly }))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            streamSettings.emoteOnly ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                              streamSettings.emoteOnly ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-vuie-white font-medium">Slow Mode</span>
                          <p className="text-vuie-gray text-sm">Limit message frequency</p>
                        </div>
                        <button
                          onClick={() => setStreamSettings(prev => ({ ...prev, slowMode: !prev.slowMode }))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            streamSettings.slowMode ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                              streamSettings.slowMode ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {streamSettings.slowMode && (
                        <div>
                          <label className="block text-sm font-medium text-vuie-gray mb-2">
                            Slow Mode Delay (seconds)
                          </label>
                          <input
                            type="number"
                            value={streamSettings.slowModeDelay}
                            onChange={(e) => setStreamSettings(prev => ({ 
                              ...prev, 
                              slowModeDelay: parseInt(e.target.value) || 30 
                            }))}
                            className="vuie-input w-32 rounded-lg px-4 py-2"
                            min="5"
                            max="300"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="vuie-card rounded-xl p-6">
                    <h3 className="text-xl font-bold text-vuie-white mb-4 flex items-center gap-2">
                      <Video size={20} className="text-vuie-purple" />
                      Stream Quality
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-vuie-gray mb-2">Resolution</label>
                        <select className="vuie-input w-full rounded-lg px-4 py-2">
                          <option value="1080p">1080p (1920x1080)</option>
                          <option value="720p">720p (1280x720)</option>
                          <option value="480p">480p (854x480)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-vuie-gray mb-2">Frame Rate</label>
                        <select className="vuie-input w-full rounded-lg px-4 py-2">
                          <option value="60">60 FPS</option>
                          <option value="30">30 FPS</option>
                          <option value="24">24 FPS</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-vuie-gray mb-2">Bitrate</label>
                        <select className="vuie-input w-full rounded-lg px-4 py-2">
                          <option value="6000">6000 kbps (High)</option>
                          <option value="4500">4500 kbps (Medium)</option>
                          <option value="2500">2500 kbps (Low)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="vuie-card rounded-xl p-6 border border-vuie-pink/30">
                    <h3 className="text-xl font-bold text-vuie-pink mb-4 flex items-center gap-2">
                      <AlertTriangle size={20} />
                      Danger Zone
                    </h3>
                    <div className="space-y-3">
                      <button
                        onClick={handleEndStream}
                        className="w-full bg-vuie-pink hover:bg-vuie-pink/90 text-vuie-white py-3 rounded-lg font-medium flex items-center justify-center gap-2"
                      >
                        <Square size={18} />
                        End Stream
                      </button>
                      <p className="text-vuie-gray text-sm text-center">
                        This will immediately end your live stream and disconnect all viewers.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}