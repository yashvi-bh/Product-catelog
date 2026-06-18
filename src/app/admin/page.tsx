'use client';

import { useState } from 'react';
import Header from '@/components/common/Header';
import ProductForm from '@/components/admin/ProductForm';
import { useProducts, useDeleteProduct } from '@/hooks/useProducts';
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '@/hooks/useCategories';
import { useCollections, useCreateCollection, useDeleteCollection, useUpdateCollection } from '@/hooks/useCollections';
import { validators } from '@/lib/validators';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'collections'>('products');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Categories CRUD state
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catErrors, setCatErrors] = useState<{name?: string, icon?: string}>({});

  // Collections CRUD state
  const [newColName, setNewColName] = useState('');
  const [newColIcon, setNewColIcon] = useState('');
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [colErrors, setColErrors] = useState<{name?: string, icon?: string}>({});

  // Queries/Mutations
  const { data: productsData, isLoading: isLoadingProducts } = useProducts({ limit: 100 });
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: collections = [], isLoading: isLoadingCollections } = useCollections();

  const deleteProductMutation = useDeleteProduct();
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const createCollectionMutation = useCreateCollection();
  const updateCollectionMutation = useUpdateCollection();
  const deleteCollectionMutation = useDeleteCollection();

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this design configuration?')) {
      try {
        await deleteProductMutation.mutateAsync(id);
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const validateCategory = () => {
    const nameVal = validators.categoryName(newCatName);
    const iconVal = validators.icon(newCatIcon);
    setCatErrors({
      name: nameVal.isValid ? undefined : nameVal.error,
      icon: iconVal.isValid ? undefined : iconVal.error
    });
    return nameVal.isValid && iconVal.isValid;
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCategory()) return;

    try {
      if (editingCatId) {
        await updateCategoryMutation.mutateAsync({ id: editingCatId, data: { name: newCatName.trim(), icon: newCatIcon.trim() } });
      } else {
        await createCategoryMutation.mutateAsync({ name: newCatName.trim(), icon: newCatIcon.trim() });
      }
      setNewCatName('');
      setNewCatIcon('');
      setEditingCatId(null);
      setCatErrors({});
    } catch (err: any) {
      // Error handled in mutation
    }
  };

  const handleEditCategory = (cat: any) => {
    setEditingCatId(cat.id);
    setNewCatName(cat.name);
    setNewCatIcon(cat.icon || '');
    setCatErrors({});
  };

  const handleCancelCatEdit = () => {
    setEditingCatId(null);
    setNewCatName('');
    setNewCatIcon('');
    setCatErrors({});
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this category? If any product uses it, deletion will fail.')) {
      try {
        await deleteCategoryMutation.mutateAsync(id);
      } catch (err) {
        console.error('Delete category failed:', err);
      }
    }
  };

  const validateCollection = () => {
    const nameVal = validators.collectionName(newColName);
    const iconVal = validators.icon(newColIcon);
    setColErrors({
      name: nameVal.isValid ? undefined : nameVal.error,
      icon: iconVal.isValid ? undefined : iconVal.error
    });
    return nameVal.isValid && iconVal.isValid;
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCollection()) return;

    try {
      if (editingColId) {
        await updateCollectionMutation.mutateAsync({ id: editingColId, data: { name: newColName.trim(), icon: newColIcon.trim() } });
      } else {
        await createCollectionMutation.mutateAsync({ name: newColName.trim(), icon: newColIcon.trim() });
      }
      setNewColName('');
      setNewColIcon('');
      setEditingColId(null);
      setColErrors({});
    } catch (err: any) {
      // Error handled in mutation
    }
  };

  const handleEditCollection = (col: any) => {
    setEditingColId(col.id);
    setNewColName(col.name);
    setNewColIcon(col.icon || '');
    setColErrors({});
  };

  const handleCancelColEdit = () => {
    setEditingColId(null);
    setNewColName('');
    setNewColIcon('');
    setColErrors({});
  };

  const handleDeleteCollection = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this collection? If any product uses it, deletion will fail.')) {
      try {
        await deleteCollectionMutation.mutateAsync(id);
      } catch (err) {
        console.error('Delete collection failed:', err);
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const startEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
    setActiveTab('products'); // Ensure we are on products tab to see editor
  };

  return (
    <div className="min-h-screen bg-cream text-darkbrown flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Banner Section */}
        <div className="mb-8 relative">
          <div className="absolute -top-6 -left-6 w-32 h-32 bg-rosegold/5 rounded-full blur-2xl pointer-events-none"></div>
          <h1 className="text-3xl font-medium tracking-wide text-darkbrown font-serif">
            Catalog Management Control
          </h1>
          <p className="text-darkbrown/65 text-sm mt-1">
            Configure collections, catalog items, and image listings for modern jewelry showcase.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-beige mb-8 justify-between items-center overflow-x-auto custom-scrollbar">
          <div className="flex gap-6 min-w-max">
            <button
              onClick={() => setActiveTab('products')}
              className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all duration-300 relative font-sans cursor-pointer ${
                activeTab === 'products' ? 'text-rosegold' : 'text-darkbrown/50 hover:text-darkbrown'
              }`}
            >
              Designs Showcase
              {activeTab === 'products' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rosegold shadow-[0_0_8px_rgba(183,110,121,0.5)] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all duration-300 relative font-sans cursor-pointer ${
                activeTab === 'categories' ? 'text-rosegold' : 'text-darkbrown/50 hover:text-darkbrown'
              }`}
            >
              Categories
              {activeTab === 'categories' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rosegold shadow-[0_0_8px_rgba(183,110,121,0.5)] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('collections')}
              className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all duration-300 relative font-sans cursor-pointer ${
                activeTab === 'collections' ? 'text-rosegold' : 'text-darkbrown/50 hover:text-darkbrown'
              }`}
            >
              Collections
              {activeTab === 'collections' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rosegold shadow-[0_0_8px_rgba(183,110,121,0.5)] rounded-full" />
              )}
            </button>
          </div>

          {activeTab === 'products' && (
            <button
              onClick={() => {
                setShowForm(!showForm);
                setEditingId(null);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all duration-300 cursor-pointer whitespace-nowrap ml-4"
            >
              {showForm ? 'Close Editor' : 'Register New Design'}
            </button>
          )}
        </div>

        {/* Form panel for products */}
        {activeTab === 'products' && showForm && (
          <div className="relative animate-in fade-in slide-in-from-top-4 duration-300">
            <ProductForm productId={editingId || undefined} onSuccess={handleFormSuccess} />
          </div>
        )}

        {/* Products Management Tab View */}
        {activeTab === 'products' && (
          <div className="bg-white/65 backdrop-blur-md border border-beige rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-beige bg-cream/40">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      Design Asset
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      SKU Code
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/80 font-sans">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige/40">
                  {isLoadingProducts ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-beige/30 rounded-lg shrink-0"></div>
                            <div className="h-4 bg-beige/35 rounded w-28"></div>
                          </div>
                        </td>
                        <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-16"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-20"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-16"></div></td>
                        <td className="px-6 py-4"><div className="h-6 bg-beige/35 rounded-full w-12"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-24"></div></td>
                      </tr>
                    ))
                  ) : !productsData || productsData.products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-darkbrown/50 text-sm font-sans">
                        No jewelry designs registered. Click &quot;Register New Design&quot; to begin.
                      </td>
                    </tr>
                  ) : (
                    productsData.products.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-cream/30 transition-colors duration-200 text-darkbrown"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {product.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-10 w-10 object-cover rounded-lg bg-cream border border-beige"
                              />
                            ) : (
                              <div className="h-10 w-10 bg-cream rounded-lg flex items-center justify-center border border-beige text-darkbrown/30">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                              </div>
                            )}
                            <span className="font-medium font-serif tracking-wide text-darkbrown text-sm line-clamp-1">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-mono text-darkbrown/65">
                          {product.sku}
                        </td>
                        <td className="px-6 py-4 text-xs text-darkbrown/80">
                          <span className="px-2 py-1 rounded-md bg-cream border border-beige text-darkbrown/60">
                            {product.category?.name || ''}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-darkbrown">
                          ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              product.stock > 0
                                ? 'bg-rosegold/10 text-rosegold border border-rosegold/20'
                                : 'bg-red-400/10 text-red-500 border border-red-400/20'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${product.stock > 0 ? 'bg-rosegold animate-pulse' : 'bg-red-500'}`} />
                            {product.stock} units
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex gap-4">
                            <button
                              onClick={() => startEdit(product.id)}
                              className="text-rosegold hover:text-rosegold/80 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="text-red-500 hover:text-red-700 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Categories Management Tab View */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="bg-white border border-beige rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-darkbrown mb-4 uppercase tracking-wider font-sans flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rosegold"></span>
                {editingCatId ? 'Edit Category' : 'Add Category'}
              </h3>
              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-darkbrown/60 mb-2 font-sans">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => {
                      setNewCatName(e.target.value);
                      if (catErrors.name) setCatErrors({ ...catErrors, name: undefined });
                    }}
                    placeholder="e.g. Earrings"
                    className={`w-full px-4 py-2 bg-cream/35 border rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${catErrors.name ? 'border-red-400' : 'border-beige'}`}
                  />
                  {catErrors.name && <p className="mt-1 text-xs text-red-500">{catErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-darkbrown/60 mb-2 font-sans">
                    Icon (Optional)
                  </label>
                  <input
                    type="text"
                    value={newCatIcon}
                    onChange={(e) => {
                      setNewCatIcon(e.target.value);
                      if (catErrors.icon) setCatErrors({ ...catErrors, icon: undefined });
                    }}
                    placeholder="e.g. 💍"
                    className={`w-full px-4 py-2 bg-cream/35 border rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${catErrors.icon ? 'border-red-400' : 'border-beige'}`}
                  />
                  {catErrors.icon && <p className="mt-1 text-xs text-red-500">{catErrors.icon}</p>}
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                    className="flex-1 py-2.5 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                    {editingCatId ? (updateCategoryMutation.isPending ? 'Saving...' : 'Save') : (createCategoryMutation.isPending ? 'Adding...' : 'Add Category')}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={handleCancelCatEdit}
                      className="flex-1 py-2.5 bg-beige text-darkbrown hover:bg-beige/80 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="md:col-span-2 bg-white border border-beige rounded-2xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-beige bg-cream/20">
                <h3 className="text-sm font-bold text-darkbrown uppercase tracking-wider font-sans">
                  Configured Categories
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-beige bg-cream/40">
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Icon
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Category Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige/40">
                    {isLoadingCategories ? (
                      [...Array(3)].map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-8"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-1/3"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-16"></div></td>
                        </tr>
                      ))
                    ) : categories.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-darkbrown/50 text-sm font-sans">
                          No categories configured. Create one to display selection options.
                        </td>
                      </tr>
                    ) : (
                      categories.map((category) => (
                        <tr
                          key={category.id}
                          className="hover:bg-cream/30 transition-colors duration-200 text-darkbrown"
                        >
                          <td className="px-6 py-4 text-sm text-darkbrown/80">
                            {category.icon || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-darkbrown">
                            {category.name}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex gap-4">
                              <button
                                onClick={() => handleEditCategory(category)}
                                className="text-rosegold hover:text-rosegold/80 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category.id)}
                                className="text-red-500 hover:text-red-750 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Collections Management Tab View */}
        {activeTab === 'collections' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="bg-white border border-beige rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-darkbrown mb-4 uppercase tracking-wider font-sans flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rosegold"></span>
                {editingColId ? 'Edit Collection' : 'Add Collection'}
              </h3>
              <form onSubmit={handleSaveCollection} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-darkbrown/60 mb-2 font-sans">
                    Collection Name
                  </label>
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => {
                      setNewColName(e.target.value);
                      if (colErrors.name) setColErrors({ ...colErrors, name: undefined });
                    }}
                    placeholder="e.g. Festival Look"
                    className={`w-full px-4 py-2 bg-cream/35 border rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${colErrors.name ? 'border-red-400' : 'border-beige'}`}
                  />
                  {colErrors.name && <p className="mt-1 text-xs text-red-500">{colErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-darkbrown/60 mb-2 font-sans">
                    Icon (Optional)
                  </label>
                  <input
                    type="text"
                    value={newColIcon}
                    onChange={(e) => {
                      setNewColIcon(e.target.value);
                      if (colErrors.icon) setColErrors({ ...colErrors, icon: undefined });
                    }}
                    placeholder="e.g. ✨"
                    className={`w-full px-4 py-2 bg-cream/35 border rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${colErrors.icon ? 'border-red-400' : 'border-beige'}`}
                  />
                  {colErrors.icon && <p className="mt-1 text-xs text-red-500">{colErrors.icon}</p>}
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={createCollectionMutation.isPending || updateCollectionMutation.isPending}
                    className="flex-1 py-2.5 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                    {editingColId ? (updateCollectionMutation.isPending ? 'Saving...' : 'Save') : (createCollectionMutation.isPending ? 'Adding...' : 'Add Collection')}
                  </button>
                  {editingColId && (
                    <button
                      type="button"
                      onClick={handleCancelColEdit}
                      className="flex-1 py-2.5 bg-beige text-darkbrown hover:bg-beige/80 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="md:col-span-2 bg-white border border-beige rounded-2xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-beige bg-cream/20">
                <h3 className="text-sm font-bold text-darkbrown uppercase tracking-wider font-sans">
                  Configured Collections
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-beige bg-cream/40">
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Icon
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Collection Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige/40">
                    {isLoadingCollections ? (
                      [...Array(3)].map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-8"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-1/3"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-beige/35 rounded w-16"></div></td>
                        </tr>
                      ))
                    ) : collections.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-darkbrown/50 text-sm font-sans">
                          No collections configured. Create one to display selection options.
                        </td>
                      </tr>
                    ) : (
                      collections.map((col) => (
                        <tr
                          key={col.id}
                          className="hover:bg-cream/30 transition-colors duration-200 text-darkbrown"
                        >
                          <td className="px-6 py-4 text-sm text-darkbrown/80">
                            {col.icon || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-darkbrown">
                            {col.name}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex gap-4">
                              <button
                                onClick={() => handleEditCollection(col)}
                                className="text-rosegold hover:text-rosegold/80 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCollection(col.id)}
                                className="text-red-500 hover:text-red-750 font-bold text-xs tracking-wider uppercase transition-colors duration-200 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
