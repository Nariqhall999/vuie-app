import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Users, Eye, Heart, MessageCircle, Share2, Calendar, Download, BarChart3, PieChart, Activity, DollarSign, Target, Award, Clock, ArrowUp, ArrowDown, Filter, RefreshCw } from 'lucide-react';
import type { Author } from '../types';

interface AnalyticsDashboardProps {
  onClose: () => void;
  profileUser?: Author;
}

interface AnalyticsData {
  overview: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    followers: number;
    engagement: number;
  };
  recentPosts: Array<{
    id: string;
    title: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    date: string;
    thumbnail: string;
  }>;
  audienceData: {
    demographics: Array<{
      age: string;
      percentage: number;
    }>;
    locations: Array<{
      country: string;
      percentage: number;
    }>;
    interests: Array<{
      category: string;
      percentage: number;
    }>;
  };
  performanceData: Array<{
    date: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }>;
  earnings: {
    totalEarnings: number;
    monthlyEarnings: number;
    sources: Array<{
      source: string;
      amount: number;
      percentage: number;
    }>;
  };
}

export function AnalyticsDashboard({ onClose, profileUser }: AnalyticsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'audience' | 'performance' | 'earnings'>('overview');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData>({
    overview: {
      totalViews: 0,
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      followers: 0,
      engagement: 0
    },
    recentPosts: [],
    audienceData: {
      demographics: [],
      locations: [],
      interests: []
    },
    performanceData: [],
    earnings: {
      totalEarnings: 0,
      monthlyEarnings: 0,
      sources: []
    }
  });

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    
    // Simulate API call with mock data
    setTimeout(() => {
      const mockData: AnalyticsData = {
        overview: {
          totalViews: 1250000,
          totalLikes: 89500,
          totalComments: 12300,
          totalShares: 5600,
          followers: parseInt(profileUser?.followers || '0'),
          engagement: 7.2
        },
        recentPosts: [
          {
            id: '1',
            title: 'Morning Workout Routine',
            views: 125000,
            likes: 8900,
            comments: 450,
            shares: 230,
            date: '2024-01-15',
            thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop'
          },
          {
            id: '2',
            title: 'Healthy Breakfast Ideas',
            views: 98000,
            likes: 7200,
            comments: 380,
            shares: 190,
            date: '2024-01-14',
            thumbnail: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=300&h=300&fit=crop'
          },
          {
            id: '3',
            title: 'Travel Vlog: Tokyo',
            views: 156000,
            likes: 11200,
            comments: 620,
            shares: 340,
            date: '2024-01-13',
            thumbnail: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&h=300&fit=crop'
          }
        ],
        audienceData: {
          demographics: [
            { age: '18-24', percentage: 35 },
            { age: '25-34', percentage: 42 },
            { age: '35-44', percentage: 18 },
            { age: '45+', percentage: 5 }
          ],
          locations: [
            { country: 'United States', percentage: 45 },
            { country: 'United Kingdom', percentage: 15 },
            { country: 'Canada', percentage: 12 },
            { country: 'Australia', percentage: 8 },
            { country: 'Germany', percentage: 6 },
            { country: 'Other', percentage: 14 }
          ],
          interests: [
            { category: 'Fitness', percentage: 28 },
            { category: 'Lifestyle', percentage: 22 },
            { category: 'Travel', percentage: 18 },
            { category: 'Food', percentage: 15 },
            { category: 'Fashion', percentage: 10 },
            { category: 'Other', percentage: 7 }
          ]
        },
        performanceData: [
          { date: '2024-01-01', views: 45000, likes: 3200, comments: 180, shares: 95 },
          { date: '2024-01-02', views: 52000, likes: 3800, comments: 220, shares: 110 },
          { date: '2024-01-03', views: 48000, likes: 3400, comments: 190, shares: 100 },
          { date: '2024-01-04', views: 61000, likes: 4300, comments: 250, shares: 130 },
          { date: '2024-01-05', views: 55000, likes: 3900, comments: 210, shares: 115 },
          { date: '2024-01-06', views: 58000, likes: 4100, comments: 230, shares: 120 },
          { date: '2024-01-07', views: 63000, likes: 4500, comments: 270, shares: 140 }
        ],
        earnings: {
          totalEarnings: 12450,
          monthlyEarnings: 3200,
          sources: [
            { source: 'Creator Fund', amount: 1800, percentage: 56 },
            { source: 'Brand Partnerships', amount: 950, percentage: 30 },
            { source: 'Live Gifts', amount: 320, percentage: 10 },
            { source: 'Store Sales', amount: 130, percentage: 4 }
          ]
        }
      };
      
      setData(mockData);
      setLoading(false);
    }, 1000);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getEngagementColor = (rate: number) => {
    if (rate >= 7) return 'text-green-500';
    if (rate >= 4) return 'text-vuie-orange';
    return 'text-vuie-pink';
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="vuie-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <Eye size={20} className="text-vuie-indigo" />
            <ArrowUp size={16} className="text-green-500" />
          </div>
          <div className="text-2xl font-bold text-vuie-white mb-1">
            {formatNumber(data.overview.totalViews)}
          </div>
          <div className="text-sm text-vuie-gray">Total Views</div>
        </div>

        <div className="vuie-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <Heart size={20} className="text-vuie-pink" />
            <ArrowUp size={16} className="text-green-500" />
          </div>
          <div className="text-2xl font-bold text-vuie-white mb-1">
            {formatNumber(data.overview.totalLikes)}
          </div>
          <div className="text-sm text-vuie-gray">Total Likes</div>
        </div>

        <div className="vuie-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <MessageCircle size={20} className="text-vuie-purple" />
            <ArrowUp size={16} className="text-green-500" />
          </div>
          <div className="text-2xl font-bold text-vuie-white mb-1">
            {formatNumber(data.overview.totalComments)}
          </div>
          <div className="text-sm text-vuie-gray">Comments</div>
        </div>

        <div className="vuie-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <Users size={20} className="text-vuie-orange" />
            <ArrowUp size={16} className="text-green-500" />
          </div>
          <div className="text-2xl font-bold text-vuie-white mb-1">
            {formatNumber(data.overview.followers)}
          </div>
          <div className="text-sm text-vuie-gray">Followers</div>
        </div>
      </div>

      {/* Engagement Rate */}
      <div className="vuie-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-vuie-white">Engagement Rate</h3>
          <div className={`text-2xl font-bold ${getEngagementColor(data.overview.engagement)}`}>
            {data.overview.engagement}%
          </div>
        </div>
        <div className="w-full bg-vuie-dark-gray rounded-full h-3">
          <div 
            className="bg-vuie-gradient h-3 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(data.overview.engagement * 10, 100)}%` }}
          ></div>
        </div>
        <p className="text-sm text-vuie-gray mt-2">
          Your engagement rate is {data.overview.engagement >= 7 ? 'excellent' : data.overview.engagement >= 4 ? 'good' : 'needs improvement'}
        </p>
      </div>

      {/* Recent Posts Performance */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Recent Posts Performance</h3>
        <div className="space-y-4">
          {data.recentPosts?.map((post) => (
            <div key={post.id} className="flex items-center space-x-4 p-3 bg-vuie-dark-gray rounded-lg">
              <img
                src={post.thumbnail}
                alt={post.title}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-vuie-white truncate">{post.title}</h4>
                <p className="text-sm text-vuie-gray">{new Date(post.date).toLocaleDateString()}</p>
              </div>
              <div className="flex space-x-4 text-sm">
                <div className="text-center">
                  <div className="text-vuie-white font-medium">{formatNumber(post.views)}</div>
                  <div className="text-vuie-gray">Views</div>
                </div>
                <div className="text-center">
                  <div className="text-vuie-white font-medium">{formatNumber(post.likes)}</div>
                  <div className="text-vuie-gray">Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-vuie-white font-medium">{formatNumber(post.comments)}</div>
                  <div className="text-vuie-gray">Comments</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAudience = () => (
    <div className="space-y-6">
      {/* Demographics */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Age Demographics</h3>
        <div className="space-y-3">
          {data.audienceData?.demographics?.map((demo) => (
            <div key={demo.age} className="flex items-center justify-between">
              <span className="text-vuie-gray">{demo.age}</span>
              <div className="flex items-center space-x-3 flex-1 ml-4">
                <div className="flex-1 bg-vuie-dark-gray rounded-full h-2">
                  <div 
                    className="bg-vuie-gradient h-2 rounded-full transition-all duration-500"
                    style={{ width: `${demo.percentage}%` }}
                  ></div>
                </div>
                <span className="text-vuie-white font-medium w-12 text-right">{demo.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Locations */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Top Locations</h3>
        <div className="space-y-3">
          {data.audienceData?.locations?.map((location) => (
            <div key={location.country} className="flex items-center justify-between">
              <span className="text-vuie-gray">{location.country}</span>
              <div className="flex items-center space-x-3 flex-1 ml-4">
                <div className="flex-1 bg-vuie-dark-gray rounded-full h-2">
                  <div 
                    className="bg-vuie-gradient h-2 rounded-full transition-all duration-500"
                    style={{ width: `${location.percentage}%` }}
                  ></div>
                </div>
                <span className="text-vuie-white font-medium w-12 text-right">{location.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Audience Interests</h3>
        <div className="space-y-3">
          {data.audienceData?.interests?.map((interest) => (
            <div key={interest.category} className="flex items-center justify-between">
              <span className="text-vuie-gray">{interest.category}</span>
              <div className="flex items-center space-x-3 flex-1 ml-4">
                <div className="flex-1 bg-vuie-dark-gray rounded-full h-2">
                  <div 
                    className="bg-vuie-gradient h-2 rounded-full transition-all duration-500"
                    style={{ width: `${interest.percentage}%` }}
                  ></div>
                </div>
                <span className="text-vuie-white font-medium w-12 text-right">{interest.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-6">
      {/* Performance Chart Placeholder */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Performance Over Time</h3>
        <div className="h-64 bg-vuie-dark-gray rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 size={48} className="text-vuie-gray mx-auto mb-4 opacity-50" />
            <p className="text-vuie-gray">Performance chart would be displayed here</p>
            <p className="text-sm text-vuie-gray mt-2">Integration with charting library needed</p>
          </div>
        </div>
      </div>

      {/* Performance Data Table */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Daily Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-vuie-dark-gray">
                <th className="pb-3 text-vuie-gray">Date</th>
                <th className="pb-3 text-vuie-gray">Views</th>
                <th className="pb-3 text-vuie-gray">Likes</th>
                <th className="pb-3 text-vuie-gray">Comments</th>
                <th className="pb-3 text-vuie-gray">Shares</th>
              </tr>
            </thead>
            <tbody>
              {data.performanceData?.map((day) => (
                <tr key={day.date} className="border-b border-vuie-dark-gray/50">
                  <td className="py-3 text-vuie-white">
                    {new Date(day.date).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-vuie-white">{formatNumber(day.views)}</td>
                  <td className="py-3 text-vuie-white">{formatNumber(day.likes)}</td>
                  <td className="py-3 text-vuie-white">{formatNumber(day.comments)}</td>
                  <td className="py-3 text-vuie-white">{formatNumber(day.shares)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderEarnings = () => (
    <div className="space-y-6">
      {/* Earnings Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="vuie-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-vuie-white">Total Earnings</h3>
            <DollarSign size={24} className="text-green-500" />
          </div>
          <div className="text-3xl font-bold text-green-500 mb-2">
            {formatCurrency(data.earnings.totalEarnings)}
          </div>
          <p className="text-sm text-vuie-gray">All time earnings</p>
        </div>

        <div className="vuie-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-vuie-white">This Month</h3>
            <TrendingUp size={24} className="text-vuie-orange" />
          </div>
          <div className="text-3xl font-bold text-vuie-orange mb-2">
            {formatCurrency(data.earnings.monthlyEarnings)}
          </div>
          <p className="text-sm text-vuie-gray">Current month earnings</p>
        </div>
      </div>

      {/* Earnings Sources */}
      <div className="vuie-card rounded-xl p-6">
        <h3 className="text-lg font-semibold text-vuie-white mb-4">Earnings Sources</h3>
        <div className="space-y-4">
          {data.earnings?.sources?.map((source) => (
            <div key={source.source} className="flex items-center justify-between p-3 bg-vuie-dark-gray rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-vuie-gradient rounded-full"></div>
                <span className="text-vuie-white">{source.source}</span>
              </div>
              <div className="text-right">
                <div className="text-vuie-white font-medium">{formatCurrency(source.amount)}</div>
                <div className="text-sm text-vuie-gray">{source.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Earnings Tips */}
      <div className="vuie-card rounded-xl p-6 bg-vuie-indigo/10 border border-vuie-indigo/20">
        <h3 className="text-lg font-semibold text-vuie-white mb-4 flex items-center gap-2">
          <Award size={20} className="text-vuie-indigo" />
          Boost Your Earnings
        </h3>
        <ul className="space-y-2 text-vuie-gray">
          <li>• Post consistently to maintain audience engagement</li>
          <li>• Collaborate with brands for partnership opportunities</li>
          <li>• Enable live streaming to receive gifts from viewers</li>
          <li>• Create and sell products in your creator store</li>
          <li>• Engage with your audience through comments and messages</li>
        </ul>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-gradient mb-4"></div>
          <p className="text-vuie-white">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-vuie-black/90 z-50 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-vuie-white flex items-center gap-3">
              <BarChart3 size={28} className="text-vuie-indigo" />
              Analytics Dashboard
            </h1>
            {profileUser && (
              <p className="text-vuie-gray mt-1">Analytics for @{profileUser.username}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="vuie-input rounded-lg px-3 py-2 text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button
              onClick={loadAnalyticsData}
              className="p-2 hover:bg-vuie-dark-gray rounded-lg vuie-gradient-glow"
            >
              <RefreshCw size={20} className="text-vuie-white" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-vuie-dark-gray rounded-lg vuie-gradient-glow"
            >
              <X size={24} className="text-vuie-white" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-vuie-dark-gray rounded-lg p-1 mb-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'text-vuie-gray hover:text-vuie-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('audience')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'audience'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'text-vuie-gray hover:text-vuie-white'
            }`}
          >
            Audience
          </button>
          <button
            onClick={() => setActiveTab('performance')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'performance'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'text-vuie-gray hover:text-vuie-white'
            }`}
          >
            Performance
          </button>
          <button
            onClick={() => setActiveTab('earnings')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'earnings'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'text-vuie-gray hover:text-vuie-white'
            }`}
          >
            Earnings
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'audience' && renderAudience()}
        {activeTab === 'performance' && renderPerformance()}
        {activeTab === 'earnings' && renderEarnings()}
      </div>
    </div>
  );
}