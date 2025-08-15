import React, { useState } from 'react';
import { Search, ArrowLeft, Send, Check, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import type { Author } from '../types';

interface MessagesProps {
  onBack: () => void;
  onProfileClick: (author: Author) => void;
}

interface Message {
  id: number;
  user: {
    name: string;
    username: string;
    avatar: string;
    bio?: string;
    followers?: string;
    following?: string;
    likes?: string;
  };
  lastMessage: string;
  time: string;
  unread: boolean;
}

interface Chat {
  id: number;
  messages: {
    id: number;
    content: string;
    sender: string;
    timestamp: string;
  }[];
}

const SAMPLE_MESSAGES: Message[] = [
  {
    id: 1,
    user: {
      name: 'Sarah Johnson',
      username: 'sarahj',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      bio: '✨ Creating awesome content',
      followers: '10.5K',
      following: '1,234',
      likes: '100K'
    },
    lastMessage: 'Thanks for the follow! 🙌',
    time: '2m ago',
    unread: true
  },
  {
    id: 2,
    user: {
      name: 'Mike Ross',
      username: 'mikeross',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      bio: '📸 Photographer | 🌍 Traveler',
      followers: '8.2K',
      following: '945',
      likes: '75K'
    },
    lastMessage: 'Great video! What camera do you use?',
    time: '1h ago',
    unread: false
  }
];

const SAMPLE_CHATS: Record<number, Chat> = {
  1: {
    id: 1,
    messages: [
      {
        id: 1,
        content: 'Hey! Thanks for following me! 🙌',
        sender: 'Sarah Johnson',
        timestamp: '2m ago'
      },
      {
        id: 2,
        content: 'Your content is amazing!',
        sender: 'Sarah Johnson',
        timestamp: '2m ago'
      }
    ]
  },
  2: {
    id: 2,
    messages: [
      {
        id: 1,
        content: 'Your latest video was awesome!',
        sender: 'Mike Ross',
        timestamp: '1h ago'
      },
      {
        id: 2,
        content: 'What camera setup do you use?',
        sender: 'Mike Ross',
        timestamp: '1h ago'
      }
    ]
  }
};

export function Messages({ onBack, onProfileClick }: MessagesProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChat, setSelectedChat] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);

  const handleMarkAsRead = (messageId: number) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId ? { ...msg, unread: false } : msg
      )
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !newMessage.trim()) return;

    const chat = SAMPLE_CHATS[selectedChat];
    const newMsg = {
      id: chat.messages.length + 1,
      content: newMessage.trim(),
      sender: user?.email?.split('@')[0] || 'You',
      timestamp: 'Just now'
    };

    SAMPLE_CHATS[selectedChat].messages.push(newMsg);
    setNewMessage('');
  };

  const handleUserClick = (message: Message) => {
    const author: Author = {
      name: message.user.name,
      username: message.user.username,
      avatar: message.user.avatar,
      bio: message.user.bio || '',
      followers: message.user.followers || '0',
      following: message.user.following || '0',
      likes: message.user.likes || '0'
    };
    onProfileClick(author);
  };

  const filteredMessages = messages.filter(message =>
    message.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (selectedChat) {
    const chat = SAMPLE_CHATS[selectedChat];
    const recipient = messages.find(m => m.id === selectedChat)?.user;

    return (
      <div className="min-h-screen bg-vuie-black text-vuie-white">
        {/* Chat Header */}
        <div className="fixed top-0 left-0 right-0 bg-vuie-dark-gray border-b border-vuie-purple/10 z-10 mobile-header">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                onClick={() => setSelectedChat(null)}
                className="p-2 hover:bg-vuie-black rounded-full mobile-transition mobile-focus vuie-gradient-glow flex-shrink-0"
              >
                <ArrowLeft size={20} />
              </button>
              <button
                onClick={() => handleUserClick(messages.find(m => m.id === selectedChat)!)}
                className="flex items-center gap-2 min-w-0 flex-1 mobile-transition hover:bg-vuie-black rounded-lg p-2 vuie-gradient-glow"
              >
                <img
                  src={recipient?.avatar}
                  alt={recipient?.name}
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
                <span className="font-medium mobile-text-base truncate">{recipient?.name}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="pt-20 pb-20 px-4 space-y-4 mobile-content scroll-container">
          {chat.messages.map(message => (
            <div
              key={message.id}
              className={`flex ${
                message.sender === 'You' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 mobile-shadow ${
                  message.sender === 'You'
                    ? 'bg-vuie-gradient text-vuie-white'
                    : 'bg-vuie-dark-gray text-vuie-white'
                }`}
              >
                <p className="mobile-text-base break-words">{message.content}</p>
                <p className="text-xs mt-1 opacity-70 mobile-text-sm">{message.timestamp}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="fixed bottom-0 left-0 right-0 bg-vuie-dark-gray border-t border-vuie-purple/10 p-4">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="vuie-input flex-1 rounded-full px-4 py-3 mobile-input mobile-transition mobile-focus"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="btn-vuie p-3 rounded-full disabled:opacity-50 mobile-transition hover:scale-105 mobile-focus"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vuie-black text-vuie-white pb-20">
      {/* Header */}
      <div className="p-4 border-b border-vuie-purple/10 flex justify-between items-center mobile-header">
        <h1 className="text-xl font-bold mobile-text-xl">Messages</h1>
        <button
          onClick={onBack}
          className="p-2 hover:bg-vuie-dark-gray rounded-full mobile-transition mobile-focus vuie-gradient-glow"
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="vuie-input rounded-full px-4 py-3 flex items-center mobile-shadow">
          <Search size={20} className="text-vuie-gray mr-3 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages"
            className="bg-transparent w-full focus:outline-none mobile-text-base mobile-focus"
          />
        </div>
      </div>

      {/* Message List */}
      <div className="divide-y divide-vuie-purple/10">
        {filteredMessages.map((message) => (
          <div
            key={message.id}
            className="flex items-center p-4 hover:bg-vuie-dark-gray mobile-transition mobile-list-item"
          >
            <button
              onClick={() => handleUserClick(message)}
              className="flex items-center flex-shrink-0 mobile-transition hover:scale-105 vuie-gradient-glow"
            >
              <img
                src={message.user.avatar}
                alt={message.user.name}
                className="w-12 h-12 rounded-full"
              />
            </button>
            <div
              className="ml-4 flex-1 cursor-pointer min-w-0"
              onClick={() => {
                setSelectedChat(message.id);
                handleMarkAsRead(message.id);
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-medium mobile-text-base truncate">{message.user.name}</h3>
                <span className="text-xs text-vuie-gray mobile-text-sm flex-shrink-0">{message.time}</span>
              </div>
              <div className="flex justify-between items-center">
                <p className={`text-sm truncate ${message.unread ? 'text-vuie-white' : 'text-vuie-gray'} mobile-text-sm`}>
                  {message.lastMessage}
                </p>
                {message.unread ? (
                  <div className="w-2 h-2 bg-vuie-gradient rounded-full flex-shrink-0 ml-2"></div>
                ) : (
                  <Check size={16} className="text-vuie-gray flex-shrink-0 ml-2" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}