import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, TrendingUp, Search, Heart, Users, Menu, ChevronRight, Store, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';

const CATEGORIES = [
  { id: 'fashion', name: 'Fashion & Apparel' },
  { id: 'beauty', name: 'Beauty & Personal Care' },
  { id: 'home', name: 'Home & Kitchen' },
  { id: 'collectibles', name: 'Collectibles' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'sports', name: 'Sports & Fitness' },
  { id: 'toys', name: 'Toys & Games' },
  { id: 'books', name: 'Books & Media' },
  { id: 'art', name: 'Art & Crafts' },
  { id: 'pets', name: 'Pet Supplies' }
];

interface Store {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  banner_url: string;
  categories: string[];
  user_id: string;
  creator: {
    username: string;
    avatar_url: string;
  };
}

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  category: string;
  in_stock: boolean;
  store: Store;
}

type Category = 'popular' | 'creators' | 'deals' | 'favorites';

interface ShopProps {
  onProfileClick?: (author: any) => void;
}

export function Shop({ onProfileClick }: ShopProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('popular');
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [selectedProductCategory, setSelectedProductCategory] = useState<string | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoresAndProducts();
  }, []);

  const loadStoresAndProducts = async () => {
    try {
      setLoading(true);

      // Load active stores with creator info
      const { data: storesData, error: storesError } = await supabase
        .from('stores')
        .select(`
          *,
          creator:profiles!stores_user_id_fkey (
            username,
            avatar_url
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (storesError) throw storesError;

      // Load products from active stores
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          *,
          store:stores!products_store_id_fkey (
            id,
            name,
            description,
            logo_url,
            banner_url,
            categories,
            user_id,
            creator:profiles!stores_user_id_fkey (
              username,
              avatar_url
            )
          )
        `)
        .eq('in_stock', true)
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;

      setStores(storesData || []);
      setProducts(productsData || []);
    } catch (error) {
      console.error('Error loading stores and products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase();
    let filtered = products;

    // Filter by search query
    if (query) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.store.name.toLowerCase().includes(query) ||
        product.store.creator.username.toLowerCase().includes(query)
      );
    }

    // Filter by product category
    if (selectedProductCategory) {
      filtered = filtered.filter(product => 
        product.category?.toLowerCase() === selectedProductCategory.toLowerCase()
      );
    }

    // Filter by main category
    switch (selectedCategory) {
      case 'popular':
        return filtered.sort((a, b) => new Date(b.store.created_at || 0).getTime() - new Date(a.store.created_at || 0).getTime());
      case 'creators':
        return filtered.filter(product => product.store.creator);
      case 'deals':
        return filtered.filter(product => product.price < 50); // Simple deals filter
      case 'favorites':
        return filtered.slice(0, 10);
      default:
        return filtered;
    }
  }, [searchQuery, selectedCategory, selectedProductCategory, products]);

  if (loading) {
    return (
      <div className="min-h-screen bg-vuie-black text-vuie-white pt-12 pb-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-gradient"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vuie-black text-vuie-white pt-12 pb-20">
      {/* Category Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 w-64 bg-vuie-deep-black transform transition-transform duration-300 ease-in-out z-50 pt-12 ${
          showCategoryMenu ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4">
          <h2 className="text-lg font-bold mb-4 mobile-text-lg text-vuie-white">Categories</h2>
          <div className="space-y-2">
            <button
              onClick={() => {
                setSelectedProductCategory(null);
                setShowCategoryMenu(false);
              }}
              className={`w-full p-3 rounded-xl text-left hover:bg-vuie-dark-gray transition-colors mobile-transition mobile-list-item ${
                !selectedProductCategory ? 'bg-vuie-gradient text-vuie-white' : 'text-vuie-gray'
              }`}
            >
              <span className="mobile-text-base">All Categories</span>
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedProductCategory(category.id);
                  setShowCategoryMenu(false);
                }}
                className={`w-full p-3 rounded-xl text-left hover:bg-vuie-dark-gray transition-colors mobile-transition mobile-list-item ${
                  selectedProductCategory === category.id ? 'bg-vuie-gradient text-vuie-white' : 'text-vuie-gray'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="mobile-text-base">{category.name}</span>
                  <ChevronRight size={16} className={selectedProductCategory === category.id ? 'text-vuie-white' : 'text-vuie-gray'} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {showCategoryMenu && (
        <div 
          className="fixed inset-0 bg-vuie-black/50 z-40"
          onClick={() => setShowCategoryMenu(false)}
        />
      )}

      {/* Search Bar */}
      <div className="px-4 space-y-4 mobile-content">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="vuie-input w-full rounded-full px-4 py-3 pl-12 mobile-input mobile-transition mobile-focus"
          />
          <Search className="absolute left-4 top-3.5 text-vuie-gray" size={18} />
        </div>

        {/* Category Buttons */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar py-2 scroll-container">
          {/* Category Menu Button */}
          <button
            onClick={() => setShowCategoryMenu(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
              showCategoryMenu ? 'bg-vuie-gradient text-vuie-white' : 'bg-vuie-dark-gray text-vuie-gray hover:bg-vuie-dark-gray/80'
            }`}
          >
            <Menu size={16} />
            <span className="mobile-text-sm">{selectedProductCategory ? CATEGORIES.find(c => c.id === selectedProductCategory)?.name : 'Categories'}</span>
          </button>

          <button
            onClick={() => setSelectedCategory('popular')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
              selectedCategory === 'popular'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'bg-vuie-dark-gray text-vuie-gray'
            }`}
          >
            <TrendingUp size={16} />
            <span className="mobile-text-sm">Popular</span>
          </button>
          <button
            onClick={() => setSelectedCategory('creators')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
              selectedCategory === 'creators'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'bg-vuie-dark-gray text-vuie-gray'
            }`}
          >
            <Users size={16} />
            <span className="mobile-text-sm">Creators</span>
          </button>
          <button
            onClick={() => setSelectedCategory('deals')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
              selectedCategory === 'deals'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'bg-vuie-dark-gray text-vuie-gray'
            }`}
          >
            <ShoppingBag size={16} />
            <span className="mobile-text-sm">Deals</span>
          </button>
          <button
            onClick={() => setSelectedCategory('favorites')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap mobile-button mobile-transition ${
              selectedCategory === 'favorites'
                ? 'bg-vuie-gradient text-vuie-white'
                : 'bg-vuie-dark-gray text-vuie-gray'
            }`}
          >
            <Heart size={16} />
            <span className="mobile-text-sm">Favorites</span>
          </button>
        </div>
      </div>

      {/* Featured Stores */}
      {stores.length > 0 && (
        <div className="px-4 mt-6 mobile-content">
          <h2 className="text-lg font-bold mb-4 mobile-text-lg text-vuie-white flex items-center gap-2">
            <Store size={20} className="text-vuie-orange" />
            Featured Stores
          </h2>
          <div className="overflow-x-auto hide-scrollbar pb-4 scroll-container">
            <div className="flex gap-4">
              {stores.map((store) => (
                <div key={store.id} className="vuie-card rounded-xl overflow-hidden flex-shrink-0 w-64 mobile-card mobile-shadow hover:scale-105 mobile-transition">
                  <div className="h-24 bg-vuie-dark-gray relative">
                    {store.banner_url ? (
                      <img
                        src={store.banner_url}
                        alt={store.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-vuie-gradient opacity-20"></div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-vuie-black to-transparent">
                      <h3 className="font-semibold text-vuie-white">{store.name}</h3>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={store.creator.avatar_url || `https://api.dicebear.com/7.x/avatars/svg?seed=${store.user_id}`}
                        alt={store.creator.username}
                        className="w-6 h-6 rounded-full"
                      />
                      <span className="text-sm text-vuie-gray">@{store.creator.username}</span>
                    </div>
                    <p className="text-sm text-vuie-gray line-clamp-2">{store.description}</p>
                    <div className="flex justify-between items-center mt-3">
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-vuie-orange" />
                        <span className="text-xs text-vuie-gray">New Store</span>
                      </div>
                      <button className="btn-vuie text-xs px-3 py-1 rounded-full hover:scale-105 mobile-transition">
                        Visit Store
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="px-4 mt-6 mobile-content">
        <h2 className="text-lg font-bold mb-4 mobile-text-lg text-vuie-white flex items-center gap-2">
          <ShoppingBag size={20} className="text-vuie-orange" />
          {selectedCategory === 'popular' ? 'Popular Products' : 
           selectedCategory === 'creators' ? 'Creator Products' :
           selectedCategory === 'deals' ? 'Deals & Discounts' : 'Favorite Products'}
        </h2>
        <div className="grid grid-cols-2 gap-3 mobile-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="vuie-card rounded-xl overflow-hidden mobile-card mobile-shadow hover:scale-105 mobile-transition cursor-pointer">
              <div className="relative">
                <img
                  src={product.image_url || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=300&h=300&fit=crop'}
                  alt={product.name}
                  className="w-full aspect-square object-cover"
                />
                {selectedCategory === 'deals' && (
                  <div className="absolute top-2 left-2 bg-vuie-gradient text-vuie-white text-xs font-medium px-2 py-1 rounded-full mobile-shadow">
                    SALE
                  </div>
                )}
                {selectedCategory === 'creators' && (
                  <div className="absolute bottom-2 left-2">
                    <img
                      src={product.store.creator.avatar_url || `https://api.dicebear.com/7.x/avatars/svg?seed=${product.store.user_id}`}
                      alt={product.store.creator.username}
                      className="w-6 h-6 rounded-full border-2 border-vuie-white mobile-shadow"
                    />
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-medium text-sm mobile-text-base truncate text-vuie-white">{product.name}</h3>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-vuie-orange font-bold mobile-text-base">${product.price.toFixed(2)}</span>
                  <button className="bg-vuie-gradient text-vuie-white p-2 rounded-full mobile-transition hover:scale-110">
                    <ShoppingBag size={16} />
                  </button>
                </div>
                <div className="mt-2 text-xs text-vuie-gray mobile-text-sm">
                  by @{product.store.creator.username}
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredProducts.length === 0 && (
          <div className="text-center text-vuie-gray py-8">
            <ShoppingBag size={48} className="mx-auto mb-4 opacity-50" />
            <p className="mobile-text-base">No products found matching your search.</p>
            <p className="text-sm mobile-text-sm mt-2">Try a different search term or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}