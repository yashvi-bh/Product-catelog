'use client';

import { useState, useEffect, useRef } from 'react';
import { useCreateProduct, useUpdateProduct, useProduct } from '@/hooks/useProducts';
import { useCategories, useCreateCategory } from '@/hooks/useCategories';
import { useCollections } from '@/hooks/useCollections';
import { showToast } from '@/lib/toast';
import { validators } from '@/lib/validators';
import axios from 'axios';

interface ProductFormProps {
  productId?: string;
  onSuccess?: () => void;
}

interface FormErrors {
  name?: string;
  description?: string;
  price?: string;
  stock?: string;
  sku?: string;
  category?: string;
  image?: string;
}

export default function ProductForm({ productId, onSuccess }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    stock: 0,
    categoryId: '',
    sku: '',
    image: '',
    collections: [] as string[], // Array of Collection UUIDs
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [imageSource, setImageSource] = useState<'url' | 'upload'>('url');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Category state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const { data: existingProduct, isLoading: isLoadingProduct } = useProduct(productId || '');
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: collectionsData = [], isLoading: isLoadingCollections } = useCollections();

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const createCategoryMutation = useCreateCategory();

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (existingProduct) {
      setFormData({
        name: existingProduct.name || '',
        description: existingProduct.description || '',
        price: existingProduct.price || 0,
        stock: existingProduct.stock || 0,
        categoryId: existingProduct.category?.id || '',
        sku: existingProduct.sku || '',
        image: existingProduct.image || '',
        collections: existingProduct.collections?.map((c: any) => c.id) || [],
      });
      if (existingProduct.image && existingProduct.image.startsWith('/uploads/')) {
        setImageSource('upload');
      }
    }
  }, [existingProduct]);

  // Set default category when categories list loads
  useEffect(() => {
    if (categories.length > 0 && !formData.categoryId && !productId) {
      setFormData((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories, formData.categoryId, productId]);

  /**
   * Validate all form fields
   */
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const nameValidation = validators.productName(formData.name);
    if (!nameValidation.isValid) newErrors.name = nameValidation.error;

    const descriptionValidation = validators.description(formData.description);
    if (!descriptionValidation.isValid) newErrors.description = descriptionValidation.error;

    const priceValidation = validators.price(formData.price);
    if (!priceValidation.isValid) newErrors.price = priceValidation.error;

    const stockValidation = validators.stock(formData.stock);
    if (!stockValidation.isValid) newErrors.stock = stockValidation.error;

    const skuValidation = validators.sku(formData.sku);
    if (!skuValidation.isValid) newErrors.sku = skuValidation.error;

    const categoryValidation = validators.category(formData.categoryId);
    if (!categoryValidation.isValid) newErrors.category = categoryValidation.error;

    const imageValidation = validators.imageUrl(formData.image);
    if (!imageValidation.isValid) newErrors.image = imageValidation.error;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Validate individual fields in real-time
   */
  const validateField = (name: string, value: any) => {
    let validation: { isValid: boolean; error?: string } = { isValid: true };

    switch (name) {
      case 'name':
        validation = validators.productName(value);
        break;
      case 'description':
        validation = validators.description(value);
        break;
      case 'price':
        validation = validators.price(value);
        break;
      case 'stock':
        validation = validators.stock(value);
        break;
      case 'sku':
        validation = validators.sku(value);
        break;
      case 'categoryId':
        validation = validators.category(value);
        break;
      case 'image':
        validation = validators.imageUrl(value);
        break;
      default:
        break;
    }

    // Map 'categoryId' state name to 'category' error key
    const errorKey = name === 'categoryId' ? 'category' : name;

    setErrors((prev) => ({
      ...prev,
      [errorKey]: validation.isValid ? undefined : validation.error,
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const finalValue = name === 'price' || name === 'stock' ? (value === '' ? '' : parseFloat(value)) : value;

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));

    setTouched((prev) => {
      const copy = new Set(prev);
      copy.add(name);
      return copy;
    });

    validateField(name, finalValue);
  };

  const handleCollectionToggle = (collectionId: string) => {
    setFormData((prev) => {
      const isSelected = prev.collections.includes(collectionId);
      const newCollections = isSelected
        ? prev.collections.filter(id => id !== collectionId)
        : [...prev.collections, collectionId];
      return { ...prev, collections: newCollections };
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError('');
    const loadToastId = showToast.loading('Uploading catalog asset...');

    const fd = new FormData();
    fd.append('file', file);

    try {
      const response = await axios.post<{ url: string }>('/api/upload', fd, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setFormData((prev) => ({
        ...prev,
        image: response.data.url,
      }));
      validateField('image', response.data.url);
      showToast.dismiss(loadToastId);
      showToast.success('Asset uploaded successfully!');
    } catch (err: any) {
      const errMsg = err.response?.data?.error || 'File upload failed';
      setUploadError(errMsg);
      showToast.dismiss(loadToastId);
      showToast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateCategory = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      showToast.warning('Category name cannot be empty');
      return;
    }

    try {
      const newCat = await createCategoryMutation.mutateAsync({ name: newCategoryName.trim() });
      setFormData((prev) => ({ ...prev, categoryId: newCat.id }));
      validateField('categoryId', newCat.id);
      setNewCategoryName('');
      setShowAddCategory(false);
    } catch (err: any) {
      // Error handles in mutation onError toast
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(new Set(['name', 'description', 'price', 'stock', 'sku', 'categoryId', 'image']));

    try {
      if (!validateForm()) {
        showToast.error('Please resolve the validation errors');
        return;
      }

      const cleanData = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      };

      if (productId) {
        await updateMutation.mutateAsync({ id: productId, data: cleanData });
      } else {
        await createMutation.mutateAsync(cleanData);
      }

      onSuccess?.();
    } catch (error) {
      console.error('Submit form error:', error);
    }
  };

  if (productId && isLoadingProduct) {
    return (
      <div className="flex justify-center items-center py-20 bg-beige/20 border border-beige rounded-2xl mb-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rosegold"></div>
        <span className="ml-3 text-sm text-darkbrown/70 font-sans">Loading product details...</span>
      </div>
    );
  }

  const inStock = Number(formData.stock) > 0;
  
  // Find category name for preview
  const selectedCategoryName = categories.find(c => c.id === formData.categoryId)?.name || 'Category';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8 items-start">
      {/* Editor Form Column */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 bg-white/70 backdrop-blur-md border border-beige p-8 rounded-2xl shadow-sm transition-all duration-300"
      >
        <h2 className="text-xl font-bold text-darkbrown luxury-heading mb-6 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rosegold"></span>
          {productId ? 'Edit Product Specification' : 'Register New Jewelry Design'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Diamond Solitaire Ring"
              className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                errors.name && touched.has('name') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.name && touched.has('name') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              SKU Code (Unique ID) *
            </label>
            <input
              type="text"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              disabled={!!productId}
              placeholder="e.g. DIA-RNG-001"
              className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                errors.sku && touched.has('sku') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.sku && touched.has('sku') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.sku}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              Category *
            </label>
            <div className="flex gap-2">
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                  errors.category && touched.has('categoryId') ? 'border-red-400' : 'border-beige'
                }`}
              >
                {isLoadingCategories ? (
                  <option value="">Loading categories...</option>
                ) : categories.length === 0 ? (
                  <option value="">No categories defined</option>
                ) : (
                  <>
                    <option value="" disabled>Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-cream text-darkbrown">
                        {cat.name}
                      </option>
                    ))}
                  </>
                )}
              </select>

              <button
                type="button"
                onClick={() => setShowAddCategory(!showAddCategory)}
                className="px-3.5 bg-cream/65 border border-beige hover:border-rosegold hover:text-rosegold rounded-xl transition-colors duration-300 text-darkbrown/60 text-lg cursor-pointer"
                title="Add New Category inline"
              >
                +
              </button>
            </div>
            {errors.category && touched.has('categoryId') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.category}</p>
            )}

            {showAddCategory && (
              <div className="mt-3 p-3 bg-cream/70 border border-beige rounded-xl flex gap-2 items-center animate-in fade-in slide-in-from-top-2 duration-250">
                <input
                  type="text"
                  placeholder="New category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-beige rounded-lg text-xs text-darkbrown focus:outline-none focus:border-rosegold"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={createCategoryMutation.isPending}
                  className="px-3 py-1.5 bg-rosegold hover:bg-rosegold/90 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="text-xs text-darkbrown/65 hover:text-darkbrown px-1"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              Collections (Optional)
            </label>
            <div className="bg-cream/50 border border-beige rounded-xl p-3 max-h-32 overflow-y-auto custom-scrollbar">
              {isLoadingCollections ? (
                <span className="text-xs text-darkbrown/50">Loading collections...</span>
              ) : collectionsData.length === 0 ? (
                <span className="text-xs text-darkbrown/50">No collections defined</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {collectionsData.map(c => (
                    <label key={c.id} className="flex items-center gap-1.5 cursor-pointer hover:bg-beige/30 p-1.5 rounded-lg transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.collections.includes(c.id)}
                        onChange={() => handleCollectionToggle(c.id)}
                        className="rounded border-beige text-rosegold focus:ring-rosegold bg-white cursor-pointer"
                      />
                      <span className="text-xs text-darkbrown">{c.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              Stock Quantity *
            </label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              placeholder="e.g. 5"
              className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                errors.stock && touched.has('stock') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.stock && touched.has('stock') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.stock}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
              Price (₹) *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              placeholder="e.g. 75000.00"
              className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                errors.price && touched.has('price') ? 'border-red-400' : 'border-beige'
              }`}
            />
            {errors.price && touched.has('price') && (
              <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.price}</p>
            )}
          </div>

          {/* Image Source and Inputs */}
          <div className="md:col-span-2">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 font-sans">
                Product Image
              </label>
              <div className="flex gap-2 text-[10px] font-bold uppercase tracking-wider font-mono">
                <button
                  type="button"
                  onClick={() => setImageSource('url')}
                  className={`px-2 py-0.5 rounded ${
                    imageSource === 'url' ? 'bg-rosegold text-white' : 'text-darkbrown/50 hover:text-darkbrown'
                  } cursor-pointer`}
                >
                  URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageSource('upload')}
                  className={`px-2 py-0.5 rounded ${
                    imageSource === 'upload' ? 'bg-rosegold text-white' : 'text-darkbrown/50 hover:text-darkbrown'
                  } cursor-pointer`}
                >
                  Upload File
                </button>
              </div>
            </div>

            {imageSource === 'url' ? (
              <div>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="e.g. https://images.unsplash.com/..."
                  className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
                    errors.image && touched.has('image') ? 'border-red-400' : 'border-beige'
                  }`}
                />
                {errors.image && touched.has('image') && (
                  <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.image}</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 border border-dashed border-beige hover:border-rosegold/50 hover:bg-cream/25 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-rosegold"></div>
                      <span className="text-[10px] font-bold text-rosegold uppercase tracking-wider font-mono">
                        Uploading...
                      </span>
                    </div>
                  ) : formData.image && formData.image.startsWith('/uploads/') ? (
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xs text-rosegold font-bold mb-1 flex items-center gap-1 font-sans">
                        <span className="h-1.5 w-1.5 rounded-full bg-rosegold animate-pulse"></span>
                        Asset Attached!
                      </span>
                      <span className="text-[10px] text-darkbrown/50 font-mono truncate max-w-xs">
                        {formData.image}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center text-darkbrown/50">
                      <svg className="w-6 h-6 text-darkbrown/40 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      <span className="text-xs font-semibold hover:text-darkbrown">Click to upload image file</span>
                      <span className="text-[9px] text-darkbrown/40 mt-0.5">Supports PNG, JPG, WEBP</span>
                    </div>
                  )}
                </div>
                {uploadError && (
                  <span className="text-[10px] text-red-500 block font-semibold">{uploadError}</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
            Product Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe the jewelry design features, metal specifications, purity, and gemstones details..."
            className={`w-full px-4 py-2.5 bg-cream/50 border rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-all duration-300 ${
              errors.description && touched.has('description') ? 'border-red-400' : 'border-beige'
            }`}
          />
          {errors.description && touched.has('description') && (
            <p className="mt-1.5 text-xs text-red-500 font-medium">❌ {errors.description}</p>
          )}
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-3 bg-gradient-to-r from-rosegold to-rosegold/80 hover:from-rosegold/90 hover:to-rosegold text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isPending ? 'Saving to Database...' : productId ? 'Update Design' : 'Publish Design'}
          </button>

          {onSuccess && (
            <button
              type="button"
              onClick={onSuccess}
              className="px-6 py-3 bg-cream hover:bg-beige/30 text-darkbrown/80 rounded-xl text-xs font-bold uppercase tracking-wider border border-beige transition-colors duration-300 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Preview Column */}
      <div className="bg-white/70 backdrop-blur-md border border-beige p-8 rounded-2xl shadow-sm flex flex-col">
        <h3 className="text-xs font-bold uppercase tracking-widest text-darkbrown/50 font-mono mb-4 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rosegold animate-pulse"></span>
          Luxury Card Preview
        </h3>

        {/* Dynamic visual preview matching ProductCard styling */}
        <div className="group relative flex flex-col bg-white border border-beige/60 rounded-2xl overflow-hidden shadow-sm transition-all duration-300">
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
            <span className="w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cream text-rosegold border border-rosegold/20 backdrop-blur-sm shadow-sm">
              {selectedCategoryName}
            </span>
            {formData.collections.slice(0, 2).map(cId => {
              const cName = collectionsData.find(c => c.id === cId)?.name;
              return cName ? (
                <span key={cId} className="w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/90 text-darkbrown/70 border border-beige backdrop-blur-sm shadow-sm">
                  [{cName}]
                </span>
              ) : null;
            })}
          </div>

          <div className="absolute top-3 right-3 z-10">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-cream text-darkbrown/60 border border-beige backdrop-blur-sm font-mono shadow-sm">
              {formData.sku || 'SKU'}
            </span>
          </div>

          <div className="relative w-full h-48 bg-cream flex items-center justify-center">
            {formData.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={formData.image}
                alt={formData.name || 'Preview'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-cream via-beige/20 to-cream flex flex-col items-center justify-center p-4">
                <svg className="w-10 h-10 text-beige" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span className="text-[9px] text-darkbrown/45 mt-2 font-mono tracking-widest uppercase">No Image Uploaded</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-cream/20 via-transparent opacity-60 pointer-events-none" />
          </div>

          <div className="flex flex-col p-5">
            <h3 className="text-base font-medium text-darkbrown font-serif tracking-wide truncate mb-1.5">
              {formData.name || 'Design Title'}
            </h3>
            <p className="text-darkbrown/65 text-xs leading-relaxed mb-4 line-clamp-2 min-h-8">
              {formData.description || 'Provide a beautiful design description to preview details dynamically...'}
            </p>

            <div className="flex justify-between items-center mb-4">
              <div className="flex flex-col">
                <span className="text-[9px] text-darkbrown/50 uppercase tracking-widest font-mono">Retail Price</span>
                <span className="text-lg font-bold text-rosegold font-sans">
                  ₹{Number(formData.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-cream/70 border border-beige px-2.5 py-1 rounded-lg">
                <span className={`h-1.5 w-1.5 rounded-full ${inStock ? 'bg-rosegold animate-pulse' : 'bg-red-400'}`} />
                <span className={`text-[10px] font-semibold tracking-wide ${inStock ? 'text-rosegold' : 'text-red-400'}`}>
                  {inStock ? `${formData.stock} pieces` : 'Unavailable'}
                </span>
              </div>
            </div>

            <button
              disabled={!inStock}
              className="w-full py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase bg-rosegold text-white border border-transparent shadow-sm disabled:bg-beige disabled:text-darkbrown/40"
            >
              {inStock ? 'Inquire Details' : 'Sold Out'}
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl border border-beige bg-cream/35 text-xs text-darkbrown/70 leading-relaxed font-sans">
          <span className="text-rosegold font-bold block mb-1">Brand Consistency</span>
          The live rendering panel is fully configured to match the public storefront presentation, maintaining font hierarchies and spacing scales.
        </div>
      </div>
    </div>
  );
}
