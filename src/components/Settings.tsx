import React, { useState } from 'react';
import { X, Bell, Lock, HelpCircle, LogOut, UserX, Settings as SettingsIcon, User, Shield, Smartphone, Globe, Palette, Accessibility, AlertTriangle, ChevronDown, ChevronRight, Eye, EyeOff, Download, Trash2, Camera, Edit3, Save, Check, TrendingUp, DollarSign, Users, BarChart3, Target, Handshake, Settings2, History, Search, Calendar, Store, ShoppingBag } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { StoreManagement } from './StoreManagement';

interface SettingsModalProps {
  onClose: () => void;
}

export function Settings({ onClose }: SettingsModalProps) {
  const { signOut, user } = useAuth();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['account']));
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showStoreManagement, setShowStoreManagement] = useState(false);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // Form states
  const [profileData, setProfileData] = useState({
    username: 'johndoe',
    email: 'john@example.com',
    phone: '+1 (555) 123-4567',
    displayName: 'John Doe',
    bio: 'Content creator and fitness enthusiast',
    location: 'Los Angeles, CA',
    website: 'https://johndoe.com',
    birthday: '1995-06-15',
    pronouns: 'he/him'
  });

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'public',
    postsVisibility: 'public',
    allowMessages: 'everyone',
    allowTags: 'following',
    showActivityStatus: true,
    showOnlineStatus: true
  });

  const [notificationSettings, setNotificationSettings] = useState({
    push: true,
    email: true,
    sms: false,
    likes: true,
    comments: true,
    followers: true,
    mentions: true,
    directMessages: true
  });

  const [appSettings, setAppSettings] = useState({
    language: 'en',
    theme: 'dark',
    fontSize: 'medium',
    highContrast: false,
    region: 'US',
    timezone: 'America/Los_Angeles'
  });

  const [businessSettings, setBusinessSettings] = useState({
    isCreatorAccount: false,
    businessName: '',
    businessCategory: 'entertainment',
    monetizationEnabled: false,
    creatorFundEnabled: false,
    liveGiftsEnabled: false,
    brandPartnershipsEnabled: false,
    personalizedAds: true,
    saveSearchHistory: true
  });

  const [searchHistory] = useState([
    { query: 'fitness workout', timestamp: '2024-01-15 14:30' },
    { query: 'healthy recipes', timestamp: '2024-01-15 12:15' },
    { query: 'travel vlog', timestamp: '2024-01-14 18:45' },
    { query: 'dance tutorial', timestamp: '2024-01-14 16:20' },
    { query: 'makeup tips', timestamp: '2024-01-13 20:10' }
  ]);

  const handleLogout = async () => {
    if (!user) {
      console.log('No user to logout');
      return;
    }
    
    try {
      setIsLoggingOut(true);
      console.log('Logging out user:', user.email);
      
      // Sign out from Supabase
      await signOut();
      
      // Close the settings modal
      onClose();
      
      console.log('User logged out successfully');
      
      // The AuthProvider will handle redirecting to landing page
      // by setting currentScreen to 'landing' when user becomes null
      
    } catch (error) {
      console.error('Error logging out:', error);
      
      // Show user-friendly error message
      const errorMessage = error instanceof Error ? error.message : 'Failed to log out';
      alert(`Logout failed: ${errorMessage}. Please try again.`);
      
      // Close modal even if logout failed
      onClose();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const handleSave = (section: string) => {
    // In a real app, this would save to the backend
    alert(`${section} settings saved!`);
  };

  const clearSearchHistory = () => {
    if (window.confirm('Are you sure you want to clear your search history? This action cannot be undone.')) {
      // In a real app, this would clear the search history
      alert('Search history cleared!');
      setShowSearchHistory(false);
    }
  };

  // Don't render settings if user is not logged in
  if (!user) {
    return null;
  }

  if (showAnalytics) {
    return <AnalyticsDashboard onClose={() => setShowAnalytics(false)} />;
  }

  if (showStoreManagement) {
    return <StoreManagement onClose={() => setShowStoreManagement(false)} />;
  }

  return (
    <div className="fixed inset-0 bg-vuie-black z-50 overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-vuie-white">Settings</h1>
          <div className="flex items-center gap-3">
            {/* Logout Button - Prominently placed in header */}
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center gap-2 px-4 py-2 bg-vuie-pink hover:bg-vuie-pink/90 disabled:opacity-50 disabled:cursor-not-allowed text-vuie-white rounded-lg transition-colors"
            >
              <LogOut size={18} />
              <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-vuie-dark-gray rounded-full vuie-gradient-glow"
            >
              <X size={24} className="text-vuie-white" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Account Section */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('account')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <User size={24} className="text-vuie-orange" />
                <h2 className="text-lg font-semibold text-vuie-white">Account</h2>
              </div>
              {expandedSections.has('account') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('account') && (
              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Username</label>
                    <input
                      type="text"
                      value={profileData.username}
                      onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Email</label>
                    <input
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="vuie-input w-full rounded-lg px-4 py-2 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg">
                    <Lock size={18} />
                    Change Password
                  </button>
                  <button className="btn-vuie-ghost flex items-center gap-2 px-4 py-2 rounded-lg">
                    <Shield size={18} />
                    Enable 2FA
                  </button>
                  <button className="btn-vuie-ghost flex items-center gap-2 px-4 py-2 rounded-lg">
                    <Smartphone size={18} />
                    Connected Accounts
                  </button>
                </div>

                <button
                  onClick={() => handleSave('Account')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Profile Section */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('profile')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <Camera size={24} className="text-vuie-orange" />
                <h2 className="text-lg font-semibold text-vuie-white">Profile</h2>
              </div>
              {expandedSections.has('profile') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('profile') && (
              <div className="px-6 pb-6 space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
                      alt="Profile"
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <button className="absolute -bottom-1 -right-1 p-2 bg-vuie-gradient text-vuie-white rounded-full">
                      <Camera size={16} />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-vuie-white font-semibold">Profile Picture</h3>
                    <p className="text-vuie-gray text-sm">Upload a new profile picture</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Display Name</label>
                    <input
                      type="text"
                      value={profileData.displayName}
                      onChange={(e) => setProfileData({...profileData, displayName: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Pronouns</label>
                    <select
                      value={profileData.pronouns}
                      onChange={(e) => setProfileData({...profileData, pronouns: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    >
                      <option value="he/him">he/him</option>
                      <option value="she/her">she/her</option>
                      <option value="they/them">they/them</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-vuie-gray mb-2">Bio</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                    className="vuie-input w-full rounded-lg px-4 py-2 h-24 resize-none"
                    placeholder="Tell people about yourself..."
                  />
                </div>

                <button
                  onClick={() => handleSave('Profile')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Business/Creator Settings */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('business')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <TrendingUp size={24} className="text-vuie-orange" />
                <div>
                  <h2 className="text-lg font-semibold text-vuie-white">Business/Creator Settings</h2>
                  {businessSettings.isCreatorAccount && (
                    <p className="text-sm text-vuie-orange">Creator Account Active</p>
                  )}
                </div>
              </div>
              {expandedSections.has('business') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('business') && (
              <div className="px-6 pb-6 space-y-6">
                {/* Creator Account Toggle */}
                <div className="flex items-center justify-between p-4 bg-vuie-dark-gray rounded-lg">
                  <div>
                    <h3 className="text-vuie-white font-semibold">Creator Account</h3>
                    <p className="text-vuie-gray text-sm">Enable creator tools and analytics</p>
                  </div>
                  <button
                    onClick={() => setBusinessSettings({...businessSettings, isCreatorAccount: !businessSettings.isCreatorAccount})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      businessSettings.isCreatorAccount ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                        businessSettings.isCreatorAccount ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {businessSettings.isCreatorAccount && (
                  <>
                    {/* Creator Tools */}
                    <div>
                      <h3 className="text-vuie-white font-semibold mb-4 flex items-center gap-2">
                        <BarChart3 size={20} className="text-vuie-indigo" />
                        Creator Tools
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                          onClick={() => setShowAnalytics(true)}
                          className="p-4 bg-vuie-indigo/20 border border-vuie-indigo/30 rounded-lg hover:bg-vuie-indigo/30 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <TrendingUp size={20} className="text-vuie-indigo" />
                            <span className="text-vuie-white font-medium">Analytics Dashboard</span>
                          </div>
                          <p className="text-vuie-gray text-sm">View detailed performance metrics</p>
                        </button>
                        
                        <button
                          onClick={() => setShowStoreManagement(true)}
                          className="p-4 bg-vuie-orange/20 border border-vuie-orange/30 rounded-lg hover:bg-vuie-orange/30 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Store size={20} className="text-vuie-orange" />
                            <span className="text-vuie-white font-medium">Store Management</span>
                          </div>
                          <p className="text-vuie-gray text-sm">Create and manage your creator store</p>
                        </button>
                        
                        <button
                          onClick={() => setShowStoreManagement(true)}
                          className="p-4 bg-vuie-purple/20 border border-vuie-purple/30 rounded-lg hover:bg-vuie-purple/30 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <ShoppingBag size={20} className="text-vuie-purple" />
                            <span className="text-vuie-white font-medium">Connect to Shop</span>
                          </div>
                          <p className="text-vuie-gray text-sm">Connect your store to the main shop</p>
                        </button>
                      </div>
                    </div>

                    {/* Monetization Options */}
                    <div>
                      <h3 className="text-vuie-white font-semibold mb-4 flex items-center gap-2">
                        <DollarSign size={20} className="text-green-500" />
                        Monetization
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                          <div>
                            <span className="text-vuie-white">Creator Fund</span>
                            <p className="text-xs text-vuie-gray">Earn from your content views</p>
                          </div>
                          <button
                            onClick={() => setBusinessSettings({...businessSettings, creatorFundEnabled: !businessSettings.creatorFundEnabled})}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              businessSettings.creatorFundEnabled ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                                businessSettings.creatorFundEnabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                          <div>
                            <span className="text-vuie-white">Live Gifts</span>
                            <p className="text-xs text-vuie-gray">Receive gifts during live streams</p>
                          </div>
                          <button
                            onClick={() => setBusinessSettings({...businessSettings, liveGiftsEnabled: !businessSettings.liveGiftsEnabled})}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              businessSettings.liveGiftsEnabled ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                                businessSettings.liveGiftsEnabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                          <div>
                            <span className="text-vuie-white">Brand Partnerships</span>
                            <p className="text-xs text-vuie-gray">Connect with brands for sponsorships</p>
                          </div>
                          <button
                            onClick={() => setBusinessSettings({...businessSettings, brandPartnershipsEnabled: !businessSettings.brandPartnershipsEnabled})}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              businessSettings.brandPartnershipsEnabled ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                                businessSettings.brandPartnershipsEnabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <button
                  onClick={() => handleSave('Business')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Business Settings
                </button>
              </div>
            )}
          </div>

          {/* Privacy & Security Section */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('privacy')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <Shield size={24} className="text-vuie-orange" />
                <h2 className="text-lg font-semibold text-vuie-white">Privacy & Security</h2>
              </div>
              {expandedSections.has('privacy') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('privacy') && (
              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Profile Visibility</label>
                    <select
                      value={privacySettings.profileVisibility}
                      onChange={(e) => setPrivacySettings({...privacySettings, profileVisibility: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    >
                      <option value="public">Public</option>
                      <option value="friends">Friends Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Who Can Message You</label>
                    <select
                      value={privacySettings.allowMessages}
                      onChange={(e) => setPrivacySettings({...privacySettings, allowMessages: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="following">People I Follow</option>
                      <option value="none">No One</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button className="btn-vuie-ghost flex items-center gap-2 px-4 py-2 rounded-lg">
                    <UserX size={18} />
                    Blocked Users
                  </button>
                  <button className="btn-vuie-ghost flex items-center gap-2 px-4 py-2 rounded-lg">
                    <Eye size={18} />
                    Login History
                  </button>
                  <button className="btn-vuie-ghost flex items-center gap-2 px-4 py-2 rounded-lg">
                    <Download size={18} />
                    Download Data
                  </button>
                </div>

                <button
                  onClick={() => handleSave('Privacy')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Notifications Section */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('notifications')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <Bell size={24} className="text-vuie-orange" />
                <h2 className="text-lg font-semibold text-vuie-white">Notifications</h2>
              </div>
              {expandedSections.has('notifications') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('notifications') && (
              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                    <span className="text-vuie-white">Push Notifications</span>
                    <button
                      onClick={() => setNotificationSettings({...notificationSettings, push: !notificationSettings.push})}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.push ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                          notificationSettings.push ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                    <span className="text-vuie-white">Email</span>
                    <button
                      onClick={() => setNotificationSettings({...notificationSettings, email: !notificationSettings.email})}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.email ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                          notificationSettings.email ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                    <span className="text-vuie-white">SMS</span>
                    <button
                      onClick={() => setNotificationSettings({...notificationSettings, sms: !notificationSettings.sms})}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.sms ? 'bg-vuie-gradient' : 'bg-vuie-dark-gray'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-vuie-white transition-transform ${
                          notificationSettings.sms ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => handleSave('Notifications')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* App Settings Section */}
          <div className="vuie-card rounded-lg">
            <button
              onClick={() => toggleSection('app')}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <SettingsIcon size={24} className="text-vuie-orange" />
                <h2 className="text-lg font-semibold text-vuie-white">App Settings</h2>
              </div>
              {expandedSections.has('app') ? 
                <ChevronDown size={20} className="text-vuie-gray" /> : 
                <ChevronRight size={20} className="text-vuie-gray" />
              }
            </button>
            
            {expandedSections.has('app') && (
              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Language</label>
                    <select
                      value={appSettings.language}
                      onChange={(e) => setAppSettings({...appSettings, language: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    >
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="fr">Français</option>
                      <option value="de">Deutsch</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Theme</label>
                    <select
                      value={appSettings.theme}
                      onChange={(e) => setAppSettings({...appSettings, theme: e.target.value})}
                      className="vuie-input w-full rounded-lg px-4 py-2"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={() => handleSave('App')}
                  className="btn-vuie flex items-center gap-2 px-4 py-2 rounded-lg"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Quick Actions Section */}
          <div className="vuie-card rounded-lg p-6">
            <h2 className="text-lg font-semibold text-vuie-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="flex items-center gap-2 px-4 py-3 bg-vuie-dark-gray text-vuie-white rounded-lg hover:bg-vuie-dark-gray/80 transition-colors vuie-gradient-glow">
                <UserX size={18} />
                Blocked Users
              </button>
              <button className="flex items-center gap-2 px-4 py-3 bg-vuie-dark-gray text-vuie-white rounded-lg hover:bg-vuie-dark-gray/80 transition-colors vuie-gradient-glow">
                <Download size={18} />
                Download Data
              </button>
              <button className="flex items-center gap-2 px-4 py-3 bg-vuie-dark-gray text-vuie-white rounded-lg hover:bg-vuie-dark-gray/80 transition-colors vuie-gradient-glow">
                <HelpCircle size={18} />
                Help & Support
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search History Modal */}
      {showSearchHistory && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4">
          <div className="vuie-modal w-full max-w-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-vuie-white">Search History</h3>
              <button onClick={() => setShowSearchHistory(false)} className="vuie-gradient-glow">
                <X size={24} className="text-vuie-white" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              {searchHistory.map((search, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
                  <div className="flex items-center gap-3">
                    <Search size={16} className="text-vuie-gray" />
                    <span className="text-vuie-white">{search.query}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-vuie-gray text-sm">{search.timestamp}</span>
                    <button className="p-1 hover:bg-vuie-dark-gray/80 rounded vuie-gradient-glow">
                      <X size={14} className="text-vuie-gray" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSearchHistory(false)}
                className="flex-1 px-4 py-2 bg-vuie-dark-gray text-vuie-white rounded-lg hover:bg-vuie-dark-gray/80"
              >
                Close
              </button>
              <button
                onClick={clearSearchHistory}
                className="flex-1 px-4 py-2 bg-vuie-pink text-vuie-white rounded-lg hover:bg-vuie-pink/90"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {showAnalytics && (
        <AnalyticsDashboard 
          onClose={() => setShowAnalytics(false)} 
          profileUser={{
            id: user?.id || '',
            name: user?.email?.split('@')[0] || 'User',
            username: user?.email?.split('@')[0] || 'user',
            avatar: `https://api.dicebear.com/7.x/avatars/svg?seed=${user?.id}`,
            bio: '',
            followers: '0',
            following: '0',
            likes: '0'
          }}
        />
      )}
    </div>
  );
}