import React, { useState, useEffect } from 'react';
import { X, Store, Plus, Edit3, Trash2, Upload, Save, Eye, EyeOff, Package, DollarSign, Image as ImageIcon, Loader } from 'lucide-react';
import { createStore, updateStore, deleteStore, createProduct, updateProduct, deleteProduct, getUserStore } from '../lib/api';
import { uploadFile } from '../lib/storage';

interface StoreManagementProps {
  onClose: () => void;
}

interface Store {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  banner_url: string;
  categories: string[];
  is_active: boolean;
  products: Product[];
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  in_stock: boolean;
}

const PRODUCT_CATEGORIES = [
  'Fashion & Apparel',
  'Beauty & Personal Care',
  'Home & Kitchen',
  'Electronics',
  'Sports & Fitness',
  'Art & Crafts',
  'Books & Media',
  'Toys & Games',
  'Collectibles',
  'Other'
];

export function StoreManagement({ onClose }: StoreManagementProps) {
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'store' | 'products'>('store');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Store form state
  const [storeForm, setStoreForm] = useState({
    name: '',
    description: '',
    logo_url: '',
    banner_url: '',
    categories: [] as string[],
    is_active: false
  });

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    image_url: '',
    category: '',
    in_stock: true
  });

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);

  useEffect(() => {
    loadStore();
  }, []);

  const loadStore = async () => {
    try {
      setLoading(true);
      const storeData = await getUserStore();
      if (storeData) {
        setStore(storeData);
        setStoreForm({
          name: storeData.name,
          description: storeData.description || '',
          logo_url: storeData.logo_url || '',
          banner_url: storeData.banner_url || '',
          categories: storeData.categories || [],
          is_active: storeData.is_active
        });
      }
    } catch (err) {
      console.error('Error loading store:', err);
      setError('Failed to load store data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStore = async () => {
    if (!storeForm.name.trim()) {
      setError('Store name is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      const result = await createStore(storeForm);
      if (result) {
        setSuccess('Store created successfully!');
        await loadStore();
      }
    } catch (err) {
      console.error('Error creating store:', err);
      setError(err instanceof Error ? err.message : 'Failed to create store');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStore = async () => {
    if (!store || !storeForm.name.trim()) {
      setError('Store name is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      await updateStore(store.id, storeForm);
      setSuccess('Store updated successfully!');
      await loadStore();
    } catch (err) {
      console.error('Error updating store:', err);
      setError(err instanceof Error ? err.message : 'Failed to update store');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStore = async () => {
    if (!store || !window.confirm('Are you sure you want to delete your store? This action cannot be undone.')) {
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      await deleteStore(store.id);
      setSuccess('Store deleted successfully!');
      setStore(null);
      setStoreForm({
        name: '',
        description: '',
        logo_url: '',
        banner_url: '',
        categories: [],
        is_active: false
      });
    } catch (err) {
      console.error('Error deleting store:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete store');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'logo' | 'banner' | 'product') => {
    try {
      if (type === 'logo') setUploadingLogo(true);
      if (type === 'banner') setUploadingBanner(true);
      if (type === 'product') setUploadingProductImage(true);

      const url = await uploadFile({
        bucket: 'profiles',
        file,
        onProgress: () => {}
      });

      if (type === 'logo') {
        setStoreForm(prev => ({ ...prev, logo_url: url }));
      } else if (type === 'banner') {
        setStoreForm(prev => ({ ...prev, banner_url: url }));
      } else if (type === 'product') {
        setProductForm(prev => ({ ...prev, image_url: url }));
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      setError('Failed to upload image');
    } finally {
      if (type === 'logo') setUploadingLogo(false);
      if (type === 'banner') setUploadingBanner(false);
      if (type === 'product') setUploadingProductImage(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!store || !productForm.name.trim() || productForm.price <= 0) {
      setError('Product name and valid price are required');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      await createProduct(store.id, productForm);
      setSuccess('Product created successfully!');
      setShowProductModal(false);
      setProductForm({
        name: '',
        description: '',
        price: 0,
        image_url: '',
        category: '',
        in_stock: true
      });
      await loadStore();
    } catch (err) {
      console.error('Error creating product:', err);
      setError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct || !productForm.name.trim() || productForm.price <= 0) {
      setError('Product name and valid price are required');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      await updateProduct(editingProduct.id, productForm);
      setSuccess('Product updated successfully!');
      setShowProductModal(false);
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: 0,
        image_url: '',
        category: '',
        in_stock: true
      });
      await loadStore();
    } catch (err) {
      console.error('Error updating product:', err);
      setError(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      await deleteProduct(productId);
      setSuccess('Product deleted successfully!');
      await loadStore();
    } catch (err) {
      console.error('Error deleting product:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete product');
    } finally {
      setSaving(false);
    }
  };

  const openProductModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name,
        description: product.description || '',
        price: product.price,
        image_url: product.image_url || '',
        category: product.category || '',
        in_stock: product.in_stock
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: 0,
        image_url: '',
        category: '',
        in_stock: true
      });
    }
    setShowProductModal(true);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vuie-gradient"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-vuie-black/90 z-50 overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-vuie-white flex items-center gap-3">
            <Store size={28} className="text-vuie-orange" />
            Store Management
          </h1>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-vuie-dark-gray rounded-full vuie-gradient-glow"
          >
            <X size={24} className="text-vuie-white" />
          </button>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-vuie-pink/10 border border-vuie-pink text-vuie-pink px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500 text-green-500 px-4 py-3 rounded-xl mb-6">
            {success}
          </div>
        )}

        {!store ? (
          /* Create Store Form */
          <div className="vuie-card rounded-xl p-6">
            <h2 className="text-xl font-bold text-vuie-white mb-6">Create Your Store</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Store Name *</label>
                <input
                  type="text"
                  value={storeForm.name}
                  onChange={(e) => setStoreForm(prev => ({ ...prev, name: e.target.value }))}
                  className="vuie-input w-full rounded-xl px-4 py-3"
                  placeholder="Enter your store name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Description</label>
                <textarea
                  value={storeForm.description}
                  onChange={(e) => setStoreForm(prev => ({ ...prev, description: e.target.value }))}
                  className="vuie-input w-full rounded-xl px-4 py-3 h-24 resize-none"
                  placeholder="Describe your store and what you sell"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-vuie-gray mb-2">Store Logo</label>
                  <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                      className="hidden"
                      id="logo-upload"
                    />
                    <label htmlFor="logo-upload" className="cursor-pointer">
                      {uploadingLogo ? (
                        <Loader className="animate-spin mx-auto mb-2" size={24} />
                      ) : storeForm.logo_url ? (
                        <img src={storeForm.logo_url} alt="Logo" className="w-16 h-16 mx-auto mb-2 rounded-lg object-cover" />
                      ) : (
                        <ImageIcon size={24} className="text-vuie-gray mx-auto mb-2" />
                      )}
                      <span className="text-sm text-vuie-gray">Click to upload logo</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-vuie-gray mb-2">Store Banner</label>
                  <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
                      className="hidden"
                      id="banner-upload"
                    />
                    <label htmlFor="banner-upload" className="cursor-pointer">
                      {uploadingBanner ? (
                        <Loader className="animate-spin mx-auto mb-2" size={24} />
                      ) : storeForm.banner_url ? (
                        <img src={storeForm.banner_url} alt="Banner" className="w-full h-16 mx-auto mb-2 rounded-lg object-cover" />
                      ) : (
                        <ImageIcon size={24} className="text-vuie-gray mx-auto mb-2" />
                      )}
                      <span className="text-sm text-vuie-gray">Click to upload banner</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Categories</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <label key={category} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={storeForm.categories.includes(category)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setStoreForm(prev => ({ ...prev, categories: [...prev.categories, category] }));
                          } else {
                            setStoreForm(prev => ({ ...prev, categories: prev.categories.filter(c => c !== category) }));
                          }
                        }}
                        className="rounded border-vuie-gray"
                      />
                      <span className="text-sm text-vuie-gray">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateStore}
                disabled={saving || !storeForm.name.trim()}
                className="btn-vuie w-full py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader className="animate-spin" size={18} />
                    Creating Store...
                  </>
                ) : (
                  <>
                    <Store size={18} />
                    Create Store
                  </>
                )}
              </button>
              
              <div className="mt-4 p-4 bg-vuie-purple/10 border border-vuie-purple/20 rounded-xl">
                <h4 className="text-vuie-white font-semibold mb-2">Store Benefits</h4>
                <ul className="text-vuie-gray text-sm space-y-1">
                  <li>• Sell products directly to your audience</li>
                  <li>• Integrated with your creator profile</li>
                  <li>• Automatic connection to main shop</li>
                  <li>• Analytics and earnings tracking</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* Manage Existing Store */
          <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-vuie-dark-gray rounded-lg p-1">
              <button
                onClick={() => setActiveTab('store')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'store'
                    ? 'bg-vuie-gradient text-vuie-white'
                    : 'text-vuie-gray hover:text-vuie-white'
                }`}
              >
                Store Settings
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'products'
                    ? 'bg-vuie-gradient text-vuie-white'
                    : 'text-vuie-gray hover:text-vuie-white'
                }`}
              >
                Products ({store.products?.length || 0})
              </button>
            </div>

            {activeTab === 'store' ? (
              /* Store Settings Tab */
              <div className="vuie-card rounded-xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-vuie-white">Store Settings</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-vuie-gray">Store Status:</span>
                    <button
                      onClick={() => setStoreForm(prev => ({ ...prev, is_active: !prev.is_active }))}
                      className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                        storeForm.is_active
                          ? 'bg-green-500/20 text-green-500'
                          : 'bg-vuie-dark-gray text-vuie-gray'
                      }`}
                    >
                      {storeForm.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                      {storeForm.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Store Name *</label>
                    <input
                      type="text"
                      value={storeForm.name}
                      onChange={(e) => setStoreForm(prev => ({ ...prev, name: e.target.value }))}
                      className="vuie-input w-full rounded-xl px-4 py-3"
                      placeholder="Enter your store name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Description</label>
                    <textarea
                      value={storeForm.description}
                      onChange={(e) => setStoreForm(prev => ({ ...prev, description: e.target.value }))}
                      className="vuie-input w-full rounded-xl px-4 py-3 h-24 resize-none"
                      placeholder="Describe your store and what you sell"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-vuie-gray mb-2">Store Logo</label>
                      <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                          className="hidden"
                          id="logo-upload-edit"
                        />
                        <label htmlFor="logo-upload-edit" className="cursor-pointer">
                          {uploadingLogo ? (
                            <Loader className="animate-spin mx-auto mb-2" size={24} />
                          ) : storeForm.logo_url ? (
                            <img src={storeForm.logo_url} alt="Logo" className="w-16 h-16 mx-auto mb-2 rounded-lg object-cover" />
                          ) : (
                            <ImageIcon size={24} className="text-vuie-gray mx-auto mb-2" />
                          )}
                          <span className="text-sm text-vuie-gray">Click to upload logo</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-vuie-gray mb-2">Store Banner</label>
                      <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
                          className="hidden"
                          id="banner-upload-edit"
                        />
                        <label htmlFor="banner-upload-edit" className="cursor-pointer">
                          {uploadingBanner ? (
                            <Loader className="animate-spin mx-auto mb-2" size={24} />
                          ) : storeForm.banner_url ? (
                            <img src={storeForm.banner_url} alt="Banner" className="w-full h-16 mx-auto mb-2 rounded-lg object-cover" />
                          ) : (
                            <ImageIcon size={24} className="text-vuie-gray mx-auto mb-2" />
                          )}
                          <span className="text-sm text-vuie-gray">Click to upload banner</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-vuie-gray mb-2">Categories</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {PRODUCT_CATEGORIES.map((category) => (
                        <label key={category} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={storeForm.categories.includes(category)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setStoreForm(prev => ({ ...prev, categories: [...prev.categories, category] }));
                              } else {
                                setStoreForm(prev => ({ ...prev, categories: prev.categories.filter(c => c !== category) }));
                              }
                            }}
                            className="rounded border-vuie-gray"
                          />
                          <span className="text-sm text-vuie-gray">{category}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleUpdateStore}
                      disabled={saving || !storeForm.name.trim()}
                      className="btn-vuie flex-1 py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {saving ? (
                        <>
                          <Loader className="animate-spin" size={18} />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Save Changes
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDeleteStore}
                      disabled={saving}
                      className="px-6 py-3 bg-vuie-pink hover:bg-vuie-pink/90 text-vuie-white rounded-xl disabled:opacity-50 flex items-center gap-2"
                    >
                      <Trash2 size={18} />
                      Delete Store
                    </button>
                  </div>
                  
                  <div className="mt-6 p-4 bg-vuie-indigo/10 border border-vuie-indigo/20 rounded-xl">
                    <h4 className="text-vuie-white font-semibold mb-2">Store Connection Status</h4>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${storeForm.is_active ? 'bg-green-500' : 'bg-vuie-gray'}`}></div>
                      <span className="text-vuie-gray text-sm">
                        {storeForm.is_active ? 'Connected to main shop' : 'Not connected to main shop'}
                      </span>
                    </div>
                    <p className="text-vuie-gray text-sm mt-2">
                      {storeForm.is_active 
                        ? 'Your store is visible in the main shop and users can discover your products.'
                        : 'Activate your store to make it visible in the main shop.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* Products Tab */
              <div className="vuie-card rounded-xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-vuie-white">Products</h2>
                  <button
                    onClick={() => openProductModal()}
                    className="btn-vuie px-4 py-2 rounded-xl flex items-center gap-2"
                  >
                    <Plus size={18} />
                    Add Product
                  </button>
                </div>

                {store.products && store.products.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {store.products.map((product) => (
                      <div key={product.id} className="bg-vuie-dark-gray rounded-xl overflow-hidden">
                        <div className="aspect-square relative">
                          <img
                            src={product.image_url || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=300&h=300&fit=crop'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2 flex gap-1">
                            <button
                              onClick={() => openProductModal(product)}
                              className="p-1 bg-vuie-black/50 rounded-full hover:bg-vuie-black/75"
                            >
                              <Edit3 size={14} className="text-vuie-white" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1 bg-vuie-black/50 rounded-full hover:bg-vuie-black/75"
                            >
                              <Trash2 size={14} className="text-vuie-pink" />
                            </button>
                          </div>
                        </div>
                        <div className="p-3">
                          <h3 className="font-semibold text-vuie-white truncate">{product.name}</h3>
                          <p className="text-vuie-gray text-sm truncate">{product.description}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-vuie-orange font-bold">${product.price.toFixed(2)}</span>
                            <span className={`text-xs px-2 py-1 rounded-full ${product.in_stock ? 'bg-green-500/20 text-green-500' : 'bg-vuie-pink/20 text-vuie-pink'}`}>
                              {product.in_stock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package size={48} className="text-vuie-gray mx-auto mb-4 opacity-50" />
                    <p className="text-vuie-gray mb-4">No products yet</p>
                    <button
                      onClick={() => openProductModal()}
                      className="btn-vuie px-4 py-2 rounded-xl inline-flex items-center gap-2"
                    >
                      <Plus size={18} />
                      Add Your First Product
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-vuie-black/90 z-50 flex items-center justify-center p-4">
          <div className="vuie-modal w-full max-w-lg rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-vuie-white">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button 
                onClick={() => {
                  setShowProductModal(false);
                  setEditingProduct(null);
                }}
                className="p-2 hover:bg-vuie-dark-gray rounded-full vuie-gradient-glow"
              >
                <X size={24} className="text-vuie-white" />
              </button>
            </div>

            {error && (
              <div className="bg-vuie-pink/10 border border-vuie-pink text-vuie-pink px-4 py-3 rounded-xl mb-6">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Product Name *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                  className="vuie-input w-full rounded-xl px-4 py-3"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Description</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                  className="vuie-input w-full rounded-xl px-4 py-3 h-24 resize-none"
                  placeholder="Describe your product"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-vuie-gray mb-2">Price *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-vuie-gray">$</span>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      className="vuie-input w-full rounded-xl pl-8 pr-4 py-3"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-vuie-gray mb-2">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm(prev => ({ ...prev, category: e.target.value }))}
                    className="vuie-input w-full rounded-xl px-4 py-3"
                  >
                    <option value="">Select Category</option>
                    {PRODUCT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-vuie-gray mb-2">Product Image</label>
                <div className="border-2 border-dashed border-vuie-purple/20 rounded-xl p-6 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'product')}
                    className="hidden"
                    id="product-image-upload"
                  />
                  <label htmlFor="product-image-upload" className="cursor-pointer">
                    {uploadingProductImage ? (
                      <Loader className="animate-spin mx-auto mb-2" size={24} />
                    ) : productForm.image_url ? (
                      <img src={productForm.image_url} alt="Product" className="w-32 h-32 mx-auto mb-2 rounded-lg object-cover" />
                    ) : (
                      <ImageIcon size={24} className="text-vuie-gray mx-auto mb-2" />
                    )}
                    <span className="text-sm text-vuie-gray">Click to upload product image</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.in_stock}
                    onChange={(e) => setProductForm(prev => ({ ...prev, in_stock: e.target.checked }))}
                    className="rounded border-vuie-gray"
                  />
                  <span className="text-sm text-vuie-gray">Product is in stock</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowProductModal(false);
                    setEditingProduct(null);
                  }}
                  className="px-6 py-3 bg-vuie-dark-gray hover:bg-vuie-dark-gray/80 text-vuie-white rounded-xl flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={editingProduct ? handleUpdateProduct : handleCreateProduct}
                  disabled={saving || !productForm.name.trim() || productForm.price <= 0}
                  className="btn-vuie flex-1 py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader className="animate-spin" size={18} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}