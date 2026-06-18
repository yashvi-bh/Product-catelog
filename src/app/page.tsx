'use client';

import { useState } from 'react';
import Header from '@/components/common/Header';
import ProductCard from '@/components/catalog/ProductCard';
import FilterSort from '@/components/catalog/FilterSort';
import { useProducts } from '@/hooks/useProducts';

export default function Home() {
  const [filters, setFilters] = useState<{
    search: string;
    category: string;
    collection: string;
    sortBy: string;
    order: 'asc' | 'desc';
    page: number;
  }>({
    search: '',
    category: '',
    collection: '',
    sortBy: 'name',
    order: 'asc',
    page: 1,
  });

  const { data, isLoading, isError } = useProducts(filters);

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-cream text-darkbrown flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Luxury Banner section */}
        <div className="relative mb-12 text-center md:text-left">
          <div className="absolute -top-10 -left-10 w-80 h-80 bg-rosegold/5 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute -bottom-10 -right-10 w-80 h-80 bg-beige/35 rounded-full blur-[100px] pointer-events-none"></div>

          <span className="text-[10px] font-bold uppercase tracking-widest text-rosegold font-mono mb-3 inline-block">
            Modern Luxury Collections
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium font-serif tracking-wide text-darkbrown mb-4">
            Exquisite Fine{' '}
            <span className="italic bg-gradient-to-r from-darkbrown via-rosegold to-darkbrown bg-clip-text text-transparent">
              Jewelry
            </span>
          </h1>
          <p className="text-darkbrown/75 text-sm md:text-base max-w-2xl leading-relaxed">
            Browse through our curated collection of gold, silver, diamonds, and precious gems. Crafted to achieve modern elegance and Instagram-ready visual aesthetics.
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <FilterSort onFilterChange={handleFilterChange} />

        {/* Catalog Showcase */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white/40 border border-beige/65 rounded-2xl h-[380px] animate-pulse flex flex-col"
              >
                <div className="bg-beige/30 w-full h-56 rounded-t-2xl"></div>
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="h-4 bg-beige/45 rounded-md w-3/4"></div>
                    <div className="h-3 bg-beige/35 rounded-md w-full"></div>
                    <div className="h-3 bg-beige/35 rounded-md w-5/6"></div>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div className="h-6 bg-beige/45 rounded-md w-1/3"></div>
                    <div className="h-6 bg-beige/45 rounded-full w-1/4"></div>
                  </div>
                  <div className="h-10 bg-beige/45 rounded-xl w-full mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 border border-beige/60 bg-white/40 rounded-3xl">
            <svg
              className="h-12 w-12 text-rosegold mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="text-lg font-bold text-darkbrown font-serif mb-2">Failed to load catalog</h3>
            <p className="text-darkbrown/60 text-sm">Please check your database connection or try reloading.</p>
          </div>
        ) : !data || data.products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-beige/60 bg-white/40 rounded-3xl">
            <svg
              className="h-12 w-12 text-darkbrown/40 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <h3 className="text-lg font-bold text-darkbrown font-serif mb-2">No designs found</h3>
            <p className="text-darkbrown/65 text-sm">Try modifying your search query or collection filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                description={product.description}
                price={product.price}
                stock={product.stock}
                image={product.image}
                category={product.category?.name || ''}
                categoryIcon={product.category?.icon}
                collections={product.collections}
                sku={product.sku}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-beige/60 bg-white/20 py-8 text-center text-xs text-darkbrown/65">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-serif">© {new Date().getFullYear()} AuraCatalog Exquisite Fine Jewelry. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
