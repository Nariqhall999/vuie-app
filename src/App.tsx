import React, { useState, useEffect } from 'react';
import { Home, Search, Plus, MessageCircle, User, LogIn, Music } from 'lucide-react';
import { Feed } from './components/Feed';
import { Profile } from './components/Profile';
import { Discover } from './components/Discover';
import { Messages } from './components/Messages';
import { CreatePost } from './components/CreatePost';
import { Shop } from './components/Shop';
import { GroupChat } from './components/GroupChat';
import { Music as MusicComponent } from './components/Music';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import type { Author } from './types';
import { useAuth } from './lib/auth';

type Screen = 'landing' | 'feed' | 'profile' | 'discover' | 'messages' | 'create' | 'shop' | 'groups' | 'music';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  const [viewingProfile, setViewingProfile] = useState<Author | null>(null);
  const [feedTab, setFeedTab] = useState<'fyp' | 'following' | 'shop' | 'groups'>('fyp');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, loading } = useAuth();

  // Show landing page for non-authenticated users
  useEffect(() => {
    if (!loading) {
      if (user && currentScreen === 'landing') {
        setCurrentScreen('feed');
      } else if (!user) {
        console.log('User logged out, redirecting to landing page');
        setCurrentScreen('landing');
        setViewingProfile(null);
        setFeedTab('fyp');
      }
    }
  }, [user, loading, currentScreen]);

  const handleProfileClick = (author: Author) => {
    setViewingProfile(author);
    setCurrentScreen('profile');
  };

  const handleBackToFeed = () => {
    setCurrentScreen('feed');
    setViewingProfile(null);
  };

  const handleSettingsClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setViewingProfile(null);
    setCurrentScreen('profile');
  };

  const handleCreateClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setCurrentScreen('create');
  };

  const handleMessagesClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setCurrentScreen('messages');
  };

  const handleEnterApp = () => {
    if (user) {
      setCurrentScreen('feed');
    } else {
      setShowAuthModal(true);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-vuie-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-purple"></div>
      </div>
    );
  }

  // Show landing page for non-authenticated users
  if (!user) {
    return (
      <>
        <LandingPage onEnterApp={handleEnterApp} />
        {showAuthModal && (
          <div className="modal-container">
            <AuthModal onClose={() => setShowAuthModal(false)} />
          </div>
        )}
      </>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'feed':
        return (
          <Feed onProfileClick={handleProfileClick} feedType={feedTab} />
        );
      case 'groups':
        return user ? (
          <GroupChat onProfileClick={handleProfileClick} />
        ) : (
          <div className="h-screen flex flex-col items-center justify-center text-vuie-white mobile-content pt-12">
            <h2 className="text-xl font-bold mb-2 mobile-text-xl">Sign in to access Groups</h2>
            <p className="text-vuie-gray mb-4 mobile-text-base text-center">Join the conversation in group chats</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mobile-button mobile-transition"
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          </div>
        );
      case 'shop':
        return <Shop onProfileClick={handleProfileClick} />;
      case 'profile':
        return <Profile user={viewingProfile} onBack={handleBackToFeed} onMessagesClick={handleMessagesClick} />;
      case 'discover':
        return <Discover onProfileClick={handleProfileClick} />;
      case 'messages':
        return user ? (
          <Messages onBack={() => setCurrentScreen('profile')} onProfileClick={handleProfileClick} />
        ) : (
          <div className="h-screen flex flex-col items-center justify-center text-vuie-white mobile-content">
            <h2 className="text-xl font-bold mb-2 mobile-text-xl">Sign in to access Messages</h2>
            <p className="text-vuie-gray mb-4 mobile-text-base text-center">Chat with other creators</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mobile-button mobile-transition"
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          </div>
        );
      case 'create':
        return <CreatePost onClose={() => setCurrentScreen('feed')} />;
      case 'music':
        return <MusicComponent onProfileClick={handleProfileClick} />;
      default:
        return null;
    }
  };

  return (
    <div className="mobile-app bg-vuie-black">
      {/* Top Navigation Banner - Always Visible */}
      {currentScreen !== 'landing' && currentScreen !== 'create' && (
        <div className="fixed top-0 left-0 right-0 z-50 mobile-header">
          <div className="flex justify-between items-center h-12 px-4 bg-vuie-black/95 backdrop-blur-md border-b border-vuie-purple/10">
            <div className="flex-1">
              <div className="flex justify-center space-x-6 md:space-x-8">
                <button
                  className={`text-sm font-medium mobile-transition ${currentScreen === 'groups' ? 'text-vuie-white' : 'text-vuie-gray'} px-2 py-1 rounded-lg hover:text-vuie-white`}
                  onClick={() => {
                    if (!user) {
                      setShowAuthModal(true);
                      return;
                    }
                    setFeedTab('groups');
                    setCurrentScreen('groups');
                  }}
                >
                  Groups
                </button>
                <button
                  className={`text-sm font-medium mobile-transition ${currentScreen === 'shop' ? 'text-vuie-white' : 'text-vuie-gray'} px-2 py-1 rounded-lg hover:text-vuie-white`}
                  onClick={() => {
                    setFeedTab('shop');
                    setCurrentScreen('shop');
                  }}
                >
                  Shop
                </button>
                <button
                  className={`text-sm font-medium mobile-transition ${feedTab === 'following' && currentScreen === 'feed' ? 'text-vuie-white' : 'text-vuie-gray'} px-2 py-1 rounded-lg hover:text-vuie-white`}
                  onClick={() => {
                    if (!user) {
                      setShowAuthModal(true);
                      return;
                    }
                    setFeedTab('following');
                    setCurrentScreen('feed');
                  }}
                >
                  Following
                </button>
                <button
                  className={`text-sm font-medium mobile-transition ${feedTab === 'fyp' && currentScreen === 'feed' ? 'text-vuie-white' : 'text-vuie-gray'} px-2 py-1 rounded-lg hover:text-vuie-white`}
                  onClick={() => {
                    setFeedTab('fyp');
                    setCurrentScreen('feed');
                  }}
                >
                  For You
                </button>
              </div>
            </div>
            {/* Sign In Button */}
            {!loading && !user && (
              <button
                onClick={() => setShowAuthModal(true)}
                className="btn-vuie flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium mobile-button mobile-transition"
              >
                <LogIn size={16} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="h-full overflow-hidden">
        {renderScreen()}
      </div>

      {/* Navigation */}
      {currentScreen !== 'shop' && currentScreen !== 'music' && currentScreen !== 'groups' && (
        <nav className="fixed bottom-0 left-0 right-0 tab-bar mobile-nav">
          <div className="flex justify-around py-3 px-2 items-center">
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleBackToFeed}
            >
              <Home size={24} className={`${currentScreen === 'feed' ? "text-vuie-white" : "text-vuie-gray"} mb-1`} />
              <span className={`${currentScreen === 'feed' ? "text-vuie-white" : "text-vuie-gray"} text-xs mobile-text-sm font-medium`}>Home</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={() => setCurrentScreen('discover')}
            >
              <Search size={24} className={`${currentScreen === 'discover' ? "text-vuie-white" : "text-vuie-gray"} mb-1`} />
              <span className={`${currentScreen === 'discover' ? "text-vuie-white" : "text-vuie-gray"} text-xs mobile-text-sm font-medium`}>Discover</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleCreateClick}
            >
              <div className="relative mb-1">
                <Plus size={24} className="text-vuie-white absolute inset-0 m-auto" />
                <div className="w-12 h-7 bg-vuie-gradient rounded-xl mobile-shadow"></div>
              </div>
              <span className="text-vuie-white text-xs mobile-text-sm font-medium">Create</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={() => setCurrentScreen('music')}
            >
              <Music size={24} className={`${currentScreen === 'music' ? "text-vuie-white" : "text-vuie-gray"} mb-1`} />
              <span className={`${currentScreen === 'music' ? "text-vuie-white" : "text-vuie-gray"} text-xs mobile-text-sm font-medium`}>Music</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleSettingsClick}
            >
              <User size={24} className={`${currentScreen === 'profile' && !viewingProfile ? "text-vuie-white" : "text-vuie-gray"} mb-1`} />
              <span className={`${currentScreen === 'profile' && !viewingProfile ? "text-vuie-white" : "text-vuie-gray"} text-xs mobile-text-sm font-medium`}>Profile</span>
            </button>
          </div>
        </nav>
      )}

      {/* Custom Navigation for Shop, Groups, and Music */}
      {(currentScreen === 'shop' || currentScreen === 'music' || currentScreen === 'groups') && (
        <nav className="fixed bottom-0 left-0 right-0 tab-bar mobile-nav">
          <div className="flex justify-around py-3 px-2 items-center">
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleBackToFeed}
            >
              <Home size={24} className="text-vuie-gray mb-1" />
              <span className="text-vuie-gray text-xs mobile-text-sm font-medium">Home</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={() => setCurrentScreen('discover')}
            >
              <Search size={24} className="text-vuie-gray mb-1" />
              <span className="text-vuie-gray text-xs mobile-text-sm font-medium">Discover</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleCreateClick}
            >
              <div className="relative mb-1">
                <Plus size={24} className="text-vuie-white absolute inset-0 m-auto" />
                <div className="w-12 h-7 bg-vuie-gradient rounded-xl mobile-shadow"></div>
              </div>
              <span className="text-vuie-white text-xs mobile-text-sm font-medium">Create</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={() => setCurrentScreen('music')}
            >
              <Music size={24} className={`${currentScreen === 'music' ? "text-vuie-white" : "text-vuie-gray"} mb-1`} />
              <span className={`${currentScreen === 'music' ? "text-vuie-white" : "text-vuie-gray"} text-xs mobile-text-sm font-medium`}>Music</span>
            </button>
            <button 
              className="flex flex-col items-center mobile-transition hover:scale-105"
              onClick={handleSettingsClick}
            >
              <User size={24} className="text-vuie-gray mb-1" />
              <span className="text-vuie-gray text-xs mobile-text-sm font-medium">Profile</span>
            </button>
          </div>
        </nav>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="modal-container">
          <AuthModal onClose={() => setShowAuthModal(false)} />
        </div>
      )}
    </div>
  );
}