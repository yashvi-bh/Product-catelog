'use client';

import { useState, useEffect } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useCollections } from '@/hooks/useCollections';

interface FilterSortProps {
  onFilterChange: (filters: {
    search: string;
    category: string;
    collection: string;
    sortBy: string;
    order: 'asc' | 'desc';
    page: number;
  }) => void;
}

export default function FilterSort({ onFilterChange }: FilterSortProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [collection, setCollection] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: collections = [], isLoading: isLoadingCollections } = useCollections();

  // Trigger filter change whenever any filter state changes
  useEffect(() => {
    const handler = setTimeout(() => {
      onFilterChange({ search, category, collection, sortBy, order, page: 1 });
    }, 300); // 300ms debounce for typing search

    return () => clearTimeout(handler);
  }, [search, category, collection, sortBy, order, onFilterChange]);

  return (
    <div className="bg-white/60 backdrop-blur-md border border-beige p-6 rounded-2xl shadow-sm mb-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Search Input */}
        <div className="md:col-span-12 lg:col-span-4 relative">
          <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
            Search Design
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-darkbrown/40"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search catalog..."
              className="w-full pl-9 pr-4 py-2 bg-cream/40 border border-beige rounded-xl text-sm text-darkbrown placeholder-darkbrown/40 focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-colors duration-300"
            />
          </div>
        </div>

        {/* Category Dropdown */}
        <div className="md:col-span-4 lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 bg-cream/40 border border-beige rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-colors duration-300"
          >
            <option value="" className="bg-cream text-darkbrown">All Categories</option>
            {isLoadingCategories ? (
              <option className="bg-cream text-darkbrown/50">Loading options...</option>
            ) : (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-cream text-darkbrown">
                  {cat.name}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Sort By Select */}
        <div className="md:col-span-4 lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-2 bg-cream/40 border border-beige rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-colors duration-300"
          >
            <option value="name" className="bg-cream text-darkbrown">Name</option>
            <option value="price" className="bg-cream text-darkbrown">Price</option>
            <option value="stock" className="bg-cream text-darkbrown">Stock</option>
            <option value="createdAt" className="bg-cream text-darkbrown">Newest</option>
          </select>
        </div>

        {/* Sort Order Select */}
        <div className="md:col-span-4 lg:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-2 font-sans">
            Order
          </label>
          <div className="flex gap-2">
            <select
              value={order}
              onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')}
              className="w-full px-4 py-2 bg-cream/40 border border-beige rounded-xl text-sm text-darkbrown focus:outline-none focus:border-rosegold focus:ring-1 focus:ring-rosegold transition-colors duration-300"
            >
              <option value="asc" className="bg-cream text-darkbrown">Ascending</option>
              <option value="desc" className="bg-cream text-darkbrown">Descending</option>
            </select>
            <button
              onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              title="Toggle Sort Order"
              className="px-3 py-2 bg-cream/40 border border-beige hover:border-rosegold hover:text-rosegold rounded-xl text-darkbrown/50 transition-colors duration-305 cursor-pointer"
            >
              <svg
                className={`h-4 w-4 transform transition-transform duration-300 ${
                  order === 'desc' ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Collection Filter */}
      <div className="mt-6 border-t border-beige pt-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-darkbrown/85 mb-3 font-sans">
          Filter by Collections
        </label>
        {isLoadingCollections ? (
          <span className="text-xs text-darkbrown/50">Loading collections...</span>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCollection('')}
              className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                collection === '' 
                  ? 'bg-rosegold text-white border-rosegold' 
                  : 'bg-white text-darkbrown/70 border-beige hover:border-rosegold/50'
              }`}
            >
              All Collections
            </button>
            {collections.map(c => (
              <button
                key={c.id}
                onClick={() => setCollection(c.id)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  collection === c.id 
                    ? 'bg-rosegold text-white border-rosegold' 
                    : 'bg-white text-darkbrown/70 border-beige hover:border-rosegold/50'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
