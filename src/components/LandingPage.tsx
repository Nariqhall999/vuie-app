import React from 'react';
import { ArrowRight, Zap, Users, Shield, Sparkles, Play, Star, TrendingUp, Music, MessageCircle, ShoppingBag, Video, Globe, Award, Heart, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
}

export function LandingPage({ onEnterApp }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-vuie-black via-vuie-deep-black to-vuie-black text-vuie-white overflow-x-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-vuie-orange/20 to-vuie-purple/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-vuie-purple/20 to-vuie-indigo/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-gradient-to-r from-vuie-pink/10 to-vuie-orange/10 rounded-full blur-3xl animate-pulse delay-500"></div>
        
        {/* Floating elements */}
        <div className="absolute top-20 left-10 w-4 h-4 bg-vuie-orange rounded-full animate-bounce delay-300"></div>
        <div className="absolute top-40 right-20 w-3 h-3 bg-vuie-purple rounded-full animate-bounce delay-700"></div>
        <div className="absolute bottom-40 left-20 w-5 h-5 bg-vuie-pink rounded-full animate-bounce delay-1000"></div>
        <div className="absolute bottom-20 right-10 w-3 h-3 bg-vuie-indigo rounded-full animate-bounce delay-500"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="flex justify-between items-center p-6 md:p-8">
          <div className="flex items-center space-x-3">
            <img
              src="/image0.png"
              alt="Vuie Logo"
              className="w-10 h-10 rounded-xl"
            />
            <span className="text-2xl font-bold text-vuie-white">Vuie</span>
          </div>
          
          <button
            onClick={onEnterApp}
            className="btn-vuie-outline px-6 py-2 rounded-full text-vuie-white hover:text-vuie-white transition-all duration-300 hover:scale-105"
          >
            Sign In
          </button>
        </header>

        {/* Hero Section */}
        <main className="px-6 md:px-8">
          {/* Main Hero */}
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-vuie-gradient/10 border border-vuie-orange/20 rounded-full px-4 py-2 mb-8 animate-fade-in">
                <Star size={16} className="text-vuie-orange" />
                <span className="text-vuie-orange font-medium">The Future of Creative Expression</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight animate-slide-up">
                <span className="bg-gradient-to-r from-vuie-orange via-vuie-purple to-vuie-indigo bg-clip-text text-transparent">
                  Create.
                </span>
                <br />
                <span className="bg-gradient-to-r from-vuie-purple via-vuie-indigo to-vuie-pink bg-clip-text text-transparent">
                  Connect.
                </span>
                <br />
                <span className="text-vuie-white">
                  Inspire.
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-xl md:text-2xl text-vuie-gray max-w-4xl mx-auto mb-12 leading-relaxed animate-slide-up delay-200">
                Join millions of creators on the world's most innovative platform. Share your story through 
                <span className="text-vuie-orange font-semibold"> videos</span>, 
                <span className="text-vuie-purple font-semibold"> music</span>, and 
                <span className="text-vuie-indigo font-semibold"> community</span>.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 animate-slide-up delay-400">
                <button
                  onClick={onEnterApp}
                  className="btn-vuie group relative px-8 py-4 md:px-12 md:py-5 rounded-full text-vuie-white font-semibold text-lg md:text-xl shadow-2xl shadow-vuie-orange/25 hover:shadow-vuie-orange/40 transition-all duration-300 hover:scale-105"
                >
                  <span className="relative z-10 flex items-center space-x-3">
                    <span>Start Creating</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-20 animate-slide-up delay-600">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-vuie-white mb-2">10M+</div>
                  <div className="text-vuie-gray">Active Creators</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-vuie-white mb-2">1B+</div>
                  <div className="text-vuie-gray">Videos Shared</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-vuie-white mb-2">50M+</div>
                  <div className="text-vuie-gray">Songs Uploaded</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-vuie-white mb-2">100+</div>
                  <div className="text-vuie-gray">Countries</div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 animate-slide-up delay-800">
              <div className="vuie-card rounded-2xl p-8 hover:bg-vuie-dark-gray transition-all duration-300 hover:scale-105 group">
                <div className="w-16 h-16 bg-gradient-to-br from-vuie-orange to-vuie-pink rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Video className="w-8 h-8 text-vuie-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-vuie-white">Short-Form Videos</h3>
                <p className="text-vuie-gray leading-relaxed">Create stunning videos with our advanced editing tools and AI-powered effects.</p>
              </div>

              <div className="vuie-card rounded-2xl p-8 hover:bg-vuie-dark-gray transition-all duration-300 hover:scale-105 group">
                <div className="w-16 h-16 bg-gradient-to-br from-vuie-purple to-vuie-indigo rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Music className="w-8 h-8 text-vuie-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-vuie-white">Music Platform</h3>
                <p className="text-vuie-gray leading-relaxed">Share your music, discover new artists, and collaborate with creators worldwide.</p>
              </div>

              <div className="vuie-card rounded-2xl p-8 hover:bg-vuie-dark-gray transition-all duration-300 hover:scale-105 group">
                <div className="w-16 h-16 bg-gradient-to-br from-vuie-indigo to-vuie-purple rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <MessageCircle className="w-8 h-8 text-vuie-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-vuie-white">Group Chats</h3>
                <p className="text-vuie-gray leading-relaxed">Build communities, join conversations, and connect with like-minded creators.</p>
              </div>

              <div className="vuie-card rounded-2xl p-8 hover:bg-vuie-dark-gray transition-all duration-300 hover:scale-105 group">
                <div className="w-16 h-16 bg-gradient-to-br from-vuie-pink to-vuie-orange rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <ShoppingBag className="w-8 h-8 text-vuie-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-vuie-white">Creator Stores</h3>
                <p className="text-vuie-gray leading-relaxed">Monetize your creativity with built-in e-commerce tools and direct fan support.</p>
              </div>
            </div>

            {/* Why Choose Veiewy */}
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-vuie-white">Why Creators Choose Veiewy</h2>
              <p className="text-xl text-vuie-gray max-w-3xl mx-auto mb-12">
                We're not just another social platform. We're a complete ecosystem designed for the next generation of creators.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-vuie-orange to-vuie-pink rounded-full flex items-center justify-center mx-auto mb-6">
                    <TrendingUp className="w-10 h-10 text-vuie-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-vuie-white">Grow Your Audience</h3>
                  <p className="text-vuie-gray leading-relaxed">
                    Our AI-powered algorithm helps your content reach the right audience at the right time.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-vuie-purple to-vuie-indigo rounded-full flex items-center justify-center mx-auto mb-6">
                    <Award className="w-10 h-10 text-vuie-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-vuie-white">Earn More</h3>
                  <p className="text-vuie-gray leading-relaxed">
                    Multiple monetization streams including creator funds, tips, and integrated e-commerce.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-vuie-indigo to-vuie-pink rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-10 h-10 text-vuie-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-vuie-white">Build Community</h3>
                  <p className="text-vuie-gray leading-relaxed">
                    Connect with fans through group chats, live streams, and exclusive content.
                  </p>
                </div>
              </div>
            </div>

            {/* Testimonials */}
            <div className="mb-20">
              <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-vuie-white">Loved by Creators Worldwide</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <div className="vuie-card rounded-2xl p-8">
                  <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={20} className="text-vuie-orange fill-vuie-orange" />
                    ))}
                  </div>
                  <p className="text-vuie-gray mb-6 leading-relaxed">
                    "Vuie changed my life. I went from 0 to 1M followers in just 6 months. The community here is incredible!"
                  </p>
                  <div className="flex items-center">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop&crop=face"
                      alt="Sarah"
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div>
                      <div className="font-semibold text-vuie-white">Sarah Johnson</div>
                      <div className="text-vuie-gray text-sm">@sarahcreates • 1.2M followers</div>
                    </div>
                  </div>
                </div>

                <div className="vuie-card rounded-2xl p-8">
                  <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={20} className="text-vuie-orange fill-vuie-orange" />
                    ))}
                  </div>
                  <p className="text-vuie-gray mb-6 leading-relaxed">
                    "The music features are game-changing. I can share my beats and collaborate with artists globally."
                  </p>
                  <div className="flex items-center">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face"
                      alt="Mike"
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div>
                      <div className="font-semibold text-vuie-white">Mike Ross</div>
                      <div className="text-vuie-gray text-sm">@mikebeats • 850K followers</div>
                    </div>
                  </div>
                </div>

                <div className="vuie-card rounded-2xl p-8">
                  <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={20} className="text-vuie-orange fill-vuie-orange" />
                    ))}
                  </div>
                  <p className="text-vuie-gray mb-6 leading-relaxed">
                    "Finally, a platform that actually helps creators make money. My store integration is seamless!"
                  </p>
                  <div className="flex items-center">
                    <img
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face"
                      alt="Emma"
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div>
                      <div className="font-semibold text-vuie-white">Emma Chen</div>
                      <div className="text-vuie-gray text-sm">@emmastyle • 2.1M followers</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Final CTA */}
            <div className="text-center mb-20">
              <div className="vuie-card rounded-3xl p-12 md:p-16 bg-gradient-to-r from-vuie-orange/10 to-vuie-purple/10 border border-vuie-orange/20">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-vuie-white">
                  Ready to Start Your Journey?
                </h2>
                <p className="text-xl text-vuie-gray mb-8 max-w-2xl mx-auto">
                  Join millions of creators who are already building their future on Veiewy. 
                  Your audience is waiting.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                  <button
                    onClick={onEnterApp}
                    className="btn-vuie group px-10 py-4 rounded-full text-vuie-white font-semibold text-xl shadow-2xl shadow-vuie-orange/25 hover:shadow-vuie-orange/40 transition-all duration-300 hover:scale-105"
                  >
                    <span className="flex items-center space-x-3">
                      <span>Join Vuie Now</span>
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-center space-x-6 text-vuie-gray">
                  <div className="flex items-center space-x-2">
                    <CheckCircle size={20} className="text-green-500" />
                    <span>Free to join</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle size={20} className="text-green-500" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle size={20} className="text-green-500" />
                    <span>Start earning immediately</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-vuie-purple/10 py-12">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-3 mb-4 md:mb-0">
                <div className="w-8 h-8 bg-vuie-gradient rounded-lg flex items-center justify-center">
                  <span className="text-vuie-white font-bold">V</span>
                </div>
                <span className="text-xl font-bold text-vuie-white">Veiewy</span>
              </div>
              
              <div className="flex items-center space-x-8 text-vuie-gray">
                <a href="#" className="hover:text-vuie-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-vuie-white transition-colors">Terms</a>
                <a href="#" className="hover:text-vuie-white transition-colors">Support</a>
                <a href="#" className="hover:text-vuie-white transition-colors">Careers</a>
              </div>
              
              <p className="text-vuie-gray text-sm mt-4 md:mt-0">
                © 2025 Vuie. Built for creators, by creators.
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from { 
            opacity: 0; 
            transform: translateY(50px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        
        @keyframes bounce {
          0%, 20%, 53%, 80%, 100% {
            transform: translate3d(0,0,0);
          }
          40%, 43% {
            transform: translate3d(0, -30px, 0);
          }
          70% {
            transform: translate3d(0, -15px, 0);
          }
          90% {
            transform: translate3d(0, -4px, 0);
          }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.8s ease-out forwards;
          opacity: 0;
        }
        
        .animate-bounce {
          animation: bounce 2s infinite;
        }
        
        .delay-200 {
          animation-delay: 0.2s;
        }
        
        .delay-300 {
          animation-delay: 0.3s;
        }
        
        .delay-400 {
          animation-delay: 0.4s;
        }
        
        .delay-500 {
          animation-delay: 0.5s;
        }
        
        .delay-600 {
          animation-delay: 0.6s;
        }
        
        .delay-700 {
          animation-delay: 0.7s;
        }
        
        .delay-800 {
          animation-delay: 0.8s;
        }
        
        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}