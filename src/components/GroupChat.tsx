import React, { useState, useEffect, useRef } from 'react';
import { Hash, Plus, Settings, Send, Menu, X, Users, Search, Edit2, Trash2, Info, Bell, Lock, HelpCircle, LogOut, MessageCircle, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Server, Channel, Message } from '../types';

const OFFICIAL_VEIEWY_GROUP: Server = {
  id: 'veiewy-official',
  name: 'Veiewy Official',
  icon: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=300&h=300&fit=crop',
  owner_id: 'system',
  created_at: new Date().toISOString()
};

const OFFICIAL_CHANNELS: Channel[] = [
  {
    id: 'announcements',
    server_id: OFFICIAL_VEIEWY_GROUP.id,
    name: 'announcements',
    type: 'text',
    description: 'Official Veiewy announcements',
    created_at: new Date().toISOString()
  },
  {
    id: 'guidelines',
    server_id: OFFICIAL_VEIEWY_GROUP.id,
    name: 'guidelines',
    type: 'text',
    description: 'Community guidelines and policies',
    created_at: new Date().toISOString()
  },
  {
    id: 'events',
    server_id: OFFICIAL_VEIEWY_GROUP.id,
    name: 'events',
    type: 'text',
    description: 'Upcoming events and special occasions',
    created_at: new Date().toISOString()
  }
];

const OFFICIAL_MESSAGES: Record<string, Message[]> = {
  announcements: [
    {
      id: '1',
      channel_id: 'announcements',
      content: "Welcome to Veiewy! We're excited to have you join our community. 🎉\n\nThis is the official Veiewy community where you can:\n• Get updates and announcements\n• Learn about new features\n• Connect with other creators\n• Share feedback and suggestions",
      created_at: new Date().toISOString(),
      user_id: 'system',
      author: {
        username: 'Veiewy Team',
        avatar: OFFICIAL_VEIEWY_GROUP.icon
      }
    }
  ],
  guidelines: [
    {
      id: '2',
      channel_id: 'guidelines',
      content: '📜 Community Guidelines:\n\n1. Be respectful to others\n2. No hate speech or harassment\n3. Keep content appropriate\n4. Follow local laws and regulations\n5. Protect your privacy\n6. No spam or self-promotion\n7. Use appropriate channels for discussions\n8. Report any issues to moderators',
      created_at: new Date().toISOString(),
      user_id: 'system',
      author: {
        username: 'Veiewy Team',
        avatar: OFFICIAL_VEIEWY_GROUP.icon
      }
    }
  ],
  events: [
    {
      id: '3',
      channel_id: 'events',
      content: '🎉 Upcoming Events & Features:\n\n• Creator monetization tools\n• Enhanced group chat features\n• Music collaboration tools\n• Store integration improvements\n\nStay tuned for more exciting updates!',
      created_at: new Date().toISOString(),
      user_id: 'system',
      author: {
        username: 'Veiewy Team',
        avatar: OFFICIAL_VEIEWY_GROUP.icon
      }
    }
  ]
};

export function GroupChat() {
  const { user } = useAuth();
  const [groupChats, setGroupChats] = useState<Server[]>([]);
  const [filteredGroupChats, setFilteredGroupChats] = useState<Server[]>([]);
  const [selectedGroupChat, setSelectedGroupChat] = useState<Server | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupIcon, setGroupIcon] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [isPublicGroup, setIsPublicGroup] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelType, setNewChannelType] = useState<'text' | 'voice'>('text');
  const [error, setError] = useState<string | null>(null);
  const [showPublicGroups, setShowPublicGroups] = useState(false);
  const [publicGroups, setPublicGroups] = useState<Server[]>([]);
  const [publicGroupsSearchQuery, setPublicGroupsSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchGroupChats();
    }
    const groupSubscription = supabase
      .channel('group-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'servers' }, fetchGroupChats)
      .subscribe();

    return () => {
      groupSubscription.unsubscribe();
    };
  }, [user]);

  useEffect(() => {
    if (selectedGroupChat) {
      setGroupName(selectedGroupChat.name);
      setGroupIcon(selectedGroupChat.icon || '');
      fetchChannels(selectedGroupChat.id);
      const channelSubscription = supabase
        .channel('channel-changes')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'channels',
          filter: `server_id=eq.${selectedGroupChat.id}`
        }, () => fetchChannels(selectedGroupChat.id))
        .subscribe();

      return () => {
        channelSubscription.unsubscribe();
      };
    }
  }, [selectedGroupChat]);

  useEffect(() => {
    if (selectedChannel) {
      fetchMessages(selectedChannel.id);
      const messageSubscription = supabase
        .channel('message-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${selectedChannel.id}`
        }, () => fetchMessages(selectedChannel.id))
        .subscribe();

      return () => {
        messageSubscription.unsubscribe();
      };
    }
  }, [selectedChannel]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const filtered = groupChats.filter(group => 
      group.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredGroupChats(filtered);
  }, [searchQuery, groupChats]);

  useEffect(() => {
    if (showPublicGroups) {
      fetchPublicGroups();
    }
  }, [showPublicGroups]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchGroupChats = async () => {
    try {
      if (!user) {
        console.log('No user found, skipping group chat fetch');
        return;
      }

      console.log('Fetching group chats for user:', user.id);
      
      const { data, error } = await supabase
        .from('servers')
        .select(`
          *,
          server_members!inner(
            user_id,
            role
          )
        `)
        .eq('server_members.user_id', user.id)
        .order('created_at');
      
      if (error) throw error;
      
      console.log('Fetched group chats:', data);
      
      const allGroups = [OFFICIAL_VEIEWY_GROUP, ...data];
      setGroupChats(allGroups);
      setFilteredGroupChats(allGroups);
      setError(null);
    } catch (err) {
      console.error('Error fetching group chats:', err);
      setError('Failed to load group chats. Please try again.');
      
      // Still show official group even if fetch fails
      const fallbackGroups = [OFFICIAL_VEIEWY_GROUP];
      setGroupChats(fallbackGroups);
      setFilteredGroupChats(fallbackGroups);
    }
  };

  const fetchChannels = async (groupId: string) => {
    if (groupId === OFFICIAL_VEIEWY_GROUP.id) {
      setChannels(OFFICIAL_CHANNELS);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('channels')
        .select('*')
        .eq('server_id', groupId)
        .order('name');
      
      if (error) throw error;
      
      setChannels(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching channels:', err);
      setError('Failed to load channels. Please try again.');
    }
  };

  const fetchMessages = async (channelId: string) => {
    if (OFFICIAL_MESSAGES[channelId]) {
      setMessages(OFFICIAL_MESSAGES[channelId]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          author:user_id (
            username,
            avatar
          )
        `)
        .eq('channel_id', channelId)
        .order('created_at');
      
      if (error) throw error;
      
      setMessages(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching messages:', err);
      setError('Failed to load messages. Please try again.');
    }
  };

  const fetchPublicGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('servers')
        .select(`
          *,
          members:server_members(count)
        `)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPublicGroups(data || []);
    } catch (err) {
      console.error('Error fetching public groups:', err);
      setError('Failed to load public groups');
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      setError('Group name is required');
      return;
    }

    if (!user) {
      setError('You must be signed in to create a group');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      console.log('Creating group with name:', newGroupName);
      console.log('User ID:', user.id);
      console.log('Is public:', isPublicGroup);

      const { data, error: serverError } = await supabase
        .from('servers')
        .insert({
          name: newGroupName.trim(),
          icon: groupIcon?.trim() || null,
          owner_id: user.id,
          is_public: isPublicGroup
        })
        .select()
        .single();

      if (serverError) {
        console.error('Server creation error:', serverError);
        throw serverError;
      }

      console.log('Server created successfully:', data);

      // Create default general channel
      const { error: channelError } = await supabase
        .from('channels')
        .insert({
          server_id: data.id,
          name: 'general',
          type: 'text',
          description: 'General discussion'
        });

      if (channelError) {
        console.error('Channel creation error:', channelError);
        // Don't fail the entire operation if channel creation fails
        console.warn('Channel creation failed, but server was created');
      }

      // Add creator as owner member
      const { error: memberError } = await supabase
        .from('server_members')
        .insert({
          server_id: data.id,
          user_id: user.id,
          role: 'owner'
        });

      if (memberError) {
        console.error('Member creation error:', memberError);
        // Don't fail if member creation fails - user can still access as owner
        console.warn('Member creation failed, but server was created');
      }

      // Reset form and close modal
      setNewGroupName('');
      setNewGroupDescription('');
      setGroupIcon(groupIcon || '');
      setIsPublicGroup(false);
      setShowGroupModal(false);
      setError(null);
      
      // Refresh group list and select new group
      await fetchGroupChats();
      setSelectedGroupChat(data);
      
      console.log('Group chat created successfully:', data.name);
      
      // Show success message
      alert(`Group "${data.name}" created successfully!`);
    } catch (err) {
      console.error('Error creating group chat:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create group chat';
      setError(errorMessage);
      console.error('Full error details:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim() || !selectedGroupChat) return;
    setError(null);

    try {
      const { error } = await supabase
        .from('channels')
        .insert({
          name: newChannelName.trim(),
          type: newChannelType,
          server_id: selectedGroupChat.id
        });

      if (error) throw error;

      setNewChannelName('');
      setShowChannelModal(false);
      fetchChannels(selectedGroupChat.id);
      setError(null);
    } catch (err) {
      console.error('Error creating channel:', err);
      setError('Failed to create channel. Please try again.');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChannel) return;
    setError(null);

    try {
      if (!user) {
        throw new Error('You must be signed in to send messages');
      }

      const { error } = await supabase
        .from('messages')
        .insert({
          channel_id: selectedChannel.id,
          content: newMessage.trim(),
          user_id: user.id
        });

      if (error) throw error;

      setNewMessage('');
      setError(null);
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err instanceof Error ? err.message : 'Failed to send message. Please try again.');
    }
  };

  const handleUpdateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupChat || !groupName.trim()) return;
    setError(null);

    try {
      const { error } = await supabase
        .from('servers')
        .update({
          name: groupName.trim(),
          icon: groupIcon.trim() || null
        })
        .eq('id', selectedGroupChat.id);

      if (error) throw error;

      setShowSettings(false);
      fetchGroupChats();
      setError(null);
    } catch (err) {
      console.error('Error updating group chat:', err);
      setError('Failed to update group chat. Please try again.');
    }
  };

  const handleDeleteGroup = async () => {
    if (!selectedGroupChat || !window.confirm('Are you sure you want to delete this group chat? This action cannot be undone.')) {
      return;
    }
    setError(null);

    try {
      const { error } = await supabase
        .from('servers')
        .delete()
        .eq('id', selectedGroupChat.id);

      if (error) throw error;

      setShowSettings(false);
      setSelectedGroupChat(null);
      fetchGroupChats();
      setError(null);
    } catch (err) {
      console.error('Error deleting group chat:', err);
      setError('Failed to delete group chat. Please try again.');
    }
  };

  const handleJoinGroup = async (serverId: string) => {
    try {
      const { error } = await supabase
        .from('server_members')
        .insert({
          server_id: serverId,
          user_id: user?.id,
          role: 'member'
        });

      if (error) throw error;

      fetchGroupChats();
      setShowPublicGroups(false);
    } catch (err) {
      console.error('Error joining group:', err);
      setError('Failed to join group');
    }
  };

  if (!user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center text-vuie-white mobile-content bg-vuie-black">
        <h2 className="text-xl font-bold mb-2 mobile-text-xl">Sign in to access Groups</h2>
        <p className="text-vuie-gray mobile-text-base text-center px-4">Join the conversation in group chats</p>
      </div>
    );
  }

  return (
    <div className="discord-layout bg-vuie-black text-vuie-white flex pt-12">
      {/* Error Message */}
      {error && (
        <div className="fixed top-16 left-1/2 transform -translate-x-1/2 bg-vuie-pink text-vuie-white px-4 py-2 rounded-lg z-50 mobile-shadow">
          {error}
        </div>
      )}

      {/* Group Chat List with Search */}
      <div className="discord-sidebar w-[240px] bg-vuie-deep-black flex flex-col">
        {/* Search Bar */}
        <div className="p-4">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search group chats..."
              className="vuie-input w-full px-4 py-2 pl-10 rounded-lg mobile-input mobile-transition mobile-focus"
            />
            <Search className="absolute left-3 top-2.5 text-vuie-gray" size={18} />
          </div>
        </div>

        {/* Browse Public Groups Button */}
        <button
          onClick={() => setShowPublicGroups(true)}
          className="btn-vuie mx-4 mb-4 py-2 rounded-lg flex items-center justify-center gap-2 mobile-button mobile-transition"
        >
          <Globe size={18} />
          <span className="mobile-text-sm">Browse Public Groups</span>
        </button>

        {/* Create Group Chat Button */}
        <button
          onClick={() => setShowGroupModal(true)}
          className="btn-vuie mx-4 mb-4 py-2 rounded-lg flex items-center justify-center space-x-2 mobile-button mobile-transition z-10"
        >
          <Plus size={20} />
          <span className="mobile-text-base">Create Group Chat</span>
        </button>

        {/* Group Chat List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-2 scroll-container">
          {filteredGroupChats.map((group) => (
            <button
              key={group.id}
              onClick={() => setSelectedGroupChat(group)}
              className={`w-full p-2 rounded-lg flex items-center space-x-3 transition-colors mobile-transition ${
                selectedGroupChat?.id === group.id
                  ? 'bg-vuie-gradient text-vuie-white'
                  : 'hover:bg-vuie-dark-gray'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                selectedGroupChat?.id === group.id ? 'bg-vuie-white/20' : 'bg-vuie-dark-gray'
              }`}>
                {group.icon ? (
                  <img
                    src={group.icon}
                    alt={group.name}
                    className="w-full h-full rounded-full"
                  />
                ) : (
                  <span className="text-lg font-semibold mobile-text-lg">
                    {group.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium truncate mobile-text-sm">{group.name}</span>
              {group.id === OFFICIAL_VEIEWY_GROUP.id && (
                <Bell size={16} className="text-vuie-pink flex-shrink-0" />
              )}
            </button>
          ))}
        </div>

      </div>

      {selectedGroupChat ? (
        <>
          {/* Channel List */}
          <div className="w-60 bg-vuie-deep-black flex flex-col">
            <div className="h-12 px-4 flex items-center justify-between border-b border-vuie-purple/10 shadow-sm">
              <h2 className="font-semibold truncate mobile-text-base">{selectedGroupChat.name}</h2>
              <div className="flex items-center space-x-2">
                {selectedGroupChat.id !== OFFICIAL_VEIEWY_GROUP.id && (
                  <button 
                    onClick={() => setShowSettings(true)}
                    className="mobile-transition hover:scale-110 vuie-gradient-glow"
                  >
                    <Settings size={20} className="text-vuie-gray hover:text-vuie-white transition-colors" />
                  </button>
                )}
                <button 
                  onClick={() => setShowMembers(!showMembers)}
                  className="mobile-transition hover:scale-110 vuie-gradient-glow"
                >
                  <Menu size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scroll-container">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannel(channel)}
                  className={`w-full px-3 h-10 flex items-center space-x-2 hover:bg-vuie-dark-gray mobile-transition ${
                    selectedChannel?.id === channel.id ? 'bg-vuie-gradient text-vuie-white' : ''
                  }`}
                >
                  <Hash size={20} className="text-vuie-gray flex-shrink-0" />
                  <span className="text-vuie-gray mobile-text-sm truncate">{channel.name}</span>
                  {channel.description && (
                    <Info size={16} className="text-vuie-gray ml-auto flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>

            {/* Add Channel Button */}
            {selectedGroupChat.id !== OFFICIAL_VEIEWY_GROUP.id && (
              <button
                onClick={() => setShowChannelModal(true)}
                className="btn-vuie m-4 py-2 rounded-lg flex items-center justify-center space-x-2 mobile-button mobile-transition"
              >
                <Plus size={20} />
                <span className="mobile-text-base">Add Channel</span>
              </button>
            )}
          </div>

          {/* Chat Area */}
          <div className="discord-main flex-1 flex flex-col h-full">
            {selectedChannel ? (
              <>
                {/* Channel Header */}
                <div className="h-12 px-4 flex items-center justify-between border-b border-vuie-purple/10 shadow-sm flex-shrink-0">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <Hash size={24} className="text-vuie-gray flex-shrink-0" />
                    <h3 className="font-semibold mobile-text-base truncate">{selectedChannel.name}</h3>
                    {selectedChannel.description && (
                      <span className="text-sm text-vuie-gray mobile-text-sm truncate hidden sm:inline">
                        - {selectedChannel.description}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={() => setShowMembers(!showMembers)}
                      className="mobile-transition hover:scale-110 vuie-gradient-glow"
                    >
                      <Users size={20} />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-container">
                  {messages.map((message) => (
                    <div key={message.id} className="flex space-x-4">
                      <img
                        src={message.author.avatar}
                        alt={message.author.username}
                        className="w-10 h-10 rounded-full flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold mobile-text-base truncate">
                            {message.author.username}
                          </span>
                          <span className="text-xs text-vuie-gray mobile-text-sm flex-shrink-0">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-vuie-gray whitespace-pre-wrap mobile-text-base break-words">{message.content}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                {selectedGroupChat.id !== OFFICIAL_VEIEWY_GROUP.id && (
                  <form onSubmit={handleSendMessage} className="p-4 flex-shrink-0">
                    <div className="flex items-center space-x-2 bg-vuie-dark-gray rounded-lg p-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={`Message #${selectedChannel.name}`}
                        className="flex-1 bg-transparent focus:outline-none mobile-text-base mobile-focus"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="p-2 hover:bg-vuie-black rounded-lg disabled:opacity-50 mobile-transition hover:scale-110 bg-vuie-gradient text-vuie-white"
                      >
                        <Send size={20} />
                      </button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-vuie-gray mobile-content">
                <div className="text-center">
                  <Hash size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="mobile-text-lg">Select a channel to start chatting</p>
                </div>
              </div>
            )}
          </div>

          {/* Members Sidebar */}
          {showMembers && (
            <div className="discord-members w-60 bg-vuie-deep-black border-l border-vuie-purple/10 flex flex-col">
              <div className="h-12 px-4 flex items-center justify-between border-b border-vuie-purple/10 flex-shrink-0">
                <h3 className="font-semibold mobile-text-base">Members</h3>
                <button 
                  onClick={() => setShowMembers(false)}
                  className="mobile-transition hover:scale-110 vuie-gradient-glow"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 scroll-container">
                <div className="text-center text-vuie-gray py-8">
                  <Users size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="mobile-text-base">No members to display</p>
                  <p className="text-sm mobile-text-sm mt-2">Invite others to join this group</p>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-vuie-gray mobile-content">
          <div className="text-center">
            <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
            <p className="mobile-text-lg">Select a group chat to start chatting</p>
            <p className="text-sm mobile-text-sm mt-2">Or create a new group using the button on the left</p>
          </div>
        </div>
      )}

      {/* Public Groups Modal */}
      {showPublicGroups && (
        <div className="fixed inset-0 bg-vuie-black z-50 modal-enter">
          <div className="h-full max-h-screen overflow-y-auto scroll-container">
            <div className="max-w-6xl mx-auto p-6 mobile-content">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold mobile-text-xl">Browse Public Groups</h2>
                <button 
                  onClick={() => setShowPublicGroups(false)}
                  className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Search Public Groups */}
              <div className="relative mb-6">
                <input
                  type="text"
                  value={publicGroupsSearchQuery}
                  onChange={(e) => setPublicGroupsSearchQuery(e.target.value)}
                  placeholder="Search public groups..."
                  className="vuie-input w-full rounded-xl pl-12 pr-4 py-3 mobile-input mobile-transition mobile-focus"
                />
                <Search className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
              </div>

              {/* Public Groups Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mobile-grid">
                {publicGroups
                  .filter(group => 
                    group.name.toLowerCase().includes(publicGroupsSearchQuery.toLowerCase())
                  )
                  .map(group => (
                    <div key={group.id} className="vuie-card rounded-xl p-4 mobile-card mobile-shadow">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="w-12 h-12 rounded-full bg-vuie-dark-gray flex items-center justify-center flex-shrink-0">
                          {group.icon ? (
                            <img
                              src={group.icon}
                              alt={group.name}
                              className="w-full h-full rounded-full"
                            />
                          ) : (
                            <span className="text-xl font-bold mobile-text-xl">
                              {group.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate mobile-text-base">{group.name}</h3>
                          <p className="text-sm text-vuie-gray mobile-text-sm">
                            {group.members?.[0]?.count || 0} members
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleJoinGroup(group.id)}
                        className="btn-vuie w-full py-2 rounded-lg font-medium mobile-button mobile-transition"
                      >
                        Join Group
                      </button>
                    </div>
                  ))}
              </div>

              {publicGroups.length === 0 && (
                <div className="text-center py-8 text-vuie-gray">
                  <Users size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="mobile-text-base">No public groups found</p>
                  <p className="text-sm mobile-text-sm mt-2">Try creating your own!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Group Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-vuie-black/50 flex items-center justify-center z-50 modal-enter">
          <div className="vuie-modal rounded-xl w-full max-w-md p-6 m-4 mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl">Group Chat Settings</h2>
              <button 
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm">
                  Group Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="vuie-input w-full px-4 py-3 rounded-lg mobile-input mobile-transition mobile-focus"
                  placeholder="Enter group name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm">
                  Group Icon URL
                </label>
                <input
                  type="text"
                  value={groupIcon}
                  onChange={(e) => setGroupIcon(e.target.value)}
                  className="vuie-input w-full px-4 py-3 rounded-lg mobile-input mobile-transition mobile-focus"
                  placeholder="Enter icon URL (optional)"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={handleDeleteGroup}
                  className="px-4 py-3 bg-vuie-pink hover:bg-vuie-pink/90 rounded-lg flex items-center space-x-2 mobile-button mobile-transition"
                >
                  <Trash2 size={20} />
                  <span className="mobile-text-base">Delete Group</span>
                </button>
                
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="px-4 py-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/90 rounded-lg mobile-button mobile-transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-vuie px-4 py-3 rounded-lg flex items-center space-x-2 mobile-button mobile-transition"
                  >
                    <Edit2 size={20} />
                    <span className="mobile-text-base">Save</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group Creation Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 modal-enter">
          <div className="h-full max-h-screen overflow-y-auto scroll-container">
            <div className="max-w-2xl mx-auto p-6 mobile-content">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold mobile-text-xl">Create New Group Chat</h2>
                <button 
                  onClick={() => setShowGroupModal(false)}
                  className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateGroup} className="space-y-6">
                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base">
                    Group Name
                  </label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="vuie-input w-full px-4 py-3 rounded-xl mobile-input mobile-transition mobile-focus"
                    placeholder="Enter group name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base">
                    Description
                  </label>
                  <textarea
                    value={newGroupDescription}
                    onChange={(e) => setNewGroupDescription(e.target.value)}
                    className="vuie-input w-full px-4 py-3 rounded-xl resize-none h-32 mobile-input mobile-transition mobile-focus"
                    placeholder="Describe your group (optional)"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base">
                    Group Icon URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={groupIcon}
                    onChange={(e) => setGroupIcon(e.target.value)}
                    className="vuie-input w-full px-4 py-3 rounded-xl mobile-input mobile-transition mobile-focus"
                    placeholder="https://example.com/icon.png"
                  />
                  <p className="text-vuie-gray text-sm mt-1 mobile-text-sm">
                    Add a URL to an image for your group icon
                  </p>
                </div>

                <div>
                  <label className="block text-lg font-medium mb-2 mobile-text-base">
                    Privacy Setting
                  </label>
                  <div className="flex gap-4 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIsPublicGroup(true)}
                      className={`flex items-center gap-3 px-6 py-3 rounded-xl mobile-button mobile-transition ${
                        isPublicGroup
                          ? 'bg-vuie-gradient text-vuie-white'
                          : 'bg-vuie-dark-gray text-vuie-gray'
                      }`}
                    >
                      <Globe size={24} />
                      <span className="mobile-text-base">Public</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPublicGroup(false)}
                      className={`flex items-center gap-3 px-6 py-3 rounded-xl mobile-button mobile-transition ${
                        !isPublicGroup
                          ? 'bg-vuie-gradient text-vuie-white'
                          : 'bg-vuie-dark-gray text-vuie-gray'
                      }`}
                    >
                      <Lock size={24} />
                      <span className="mobile-text-base">Private</span>
                    </button>
                  </div>
                  <p className="mt-2 text-vuie-gray mobile-text-sm">
                    {isPublicGroup
                      ? 'Anyone can find and join this group'
                      : 'Only people with an invite can join'}
                  </p>
                </div>

                {error && (
                  <div className="bg-vuie-pink/10 border border-vuie-pink text-vuie-pink px-4 py-3 rounded-xl mobile-card">
                    {error}
                  </div>
                )}

                <div className="flex justify-end space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={() => setShowGroupModal(false)}
                    className="px-6 py-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/90 rounded-xl mobile-button mobile-transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newGroupName.trim()}
                    className="btn-vuie px-6 py-3 rounded-xl font-medium mobile-button mobile-transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Creating...' : 'Create Group'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Channel Creation Modal */}
      {showChannelModal && (
        <div className="fixed inset-0 bg-vuie-black/50 flex items-center justify-center z-50 modal-enter">
          <div className="vuie-modal rounded-xl w-full max-w-md p-6 m-4 mobile-card mobile-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold mobile-text-xl">Create New Channel</h2>
              <button 
                onClick={() => setShowChannelModal(false)}
                className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm">
                  Channel Name
                </label>
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  className="vuie-input w-full px-4 py-3 rounded-lg mobile-input mobile-transition mobile-focus"
                  placeholder="Enter channel name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 mobile-text-sm">
                  Channel Type
                </label>
                <select
                  value={newChannelType}
                  onChange={(e) => setNewChannelType(e.target.value as 'text' | 'voice')}
                  className="vuie-input w-full px-4 py-3 rounded-lg mobile-input mobile-transition mobile-focus"
                >
                  <option value="text">Text Channel</option>
                  <option value="voice">Voice Channel</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowChannelModal(false)}
                  className="px-4 py-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/90 rounded-lg mobile-button mobile-transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-vuie px-4 py-3 rounded-lg mobile-button mobile-transition"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}