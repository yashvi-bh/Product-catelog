'use client';

import { useState } from 'react';

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string;
  category: string;
  categoryIcon?: string | null;
  collections?: { name: string; id: string; }[];
  sku: string;
}

export default function ProductCard({
  id,
  name,
  description,
  price,
  stock,
  image,
  category,
  categoryIcon,
  collections = [],
  sku,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const inStock = stock > 0;

  return (
    <div className="group relative flex flex-col bg-white/60 backdrop-blur-sm rounded-2xl border border-beige/60 overflow-hidden transition-all duration-500 hover:border-rosegold/50 hover:shadow-md hover:-translate-y-1">
      {/* Top Tag and SKU Overlay */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        <span className="w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cream text-rosegold border border-rosegold/20 backdrop-blur-sm flex items-center gap-1 shadow-sm">
          {categoryIcon && <span>{categoryIcon}</span>}
          {category}
        </span>
        {collections.slice(0, 2).map(c => (
          <span key={c.id} className="w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/90 text-darkbrown/70 border border-beige backdrop-blur-sm shadow-sm">
            [{c.name}]
          </span>
        ))}
      </div>

      <div className="absolute top-3 right-3 z-10">
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-cream text-darkbrown/50 border border-beige/80 backdrop-blur-sm font-mono shadow-sm">
          {sku}
        </span>
      </div>

      {/* Product Image Area */}
      <div className="relative w-full h-56 bg-cream overflow-hidden flex items-center justify-center">
        {image && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-cream via-beige/20 to-cream flex flex-col items-center justify-center p-4">
            <svg
              className="w-12 h-12 text-beige group-hover:text-rosegold transition-colors duration-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <span className="text-[10px] text-darkbrown/40 mt-2.5 font-mono tracking-widest uppercase">
              No Preview
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-cream/10 via-transparent opacity-60 pointer-events-none" />
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-grow p-5">
        <h3 className="text-base font-medium text-darkbrown font-serif tracking-wide group-hover:text-rosegold transition-colors duration-300 line-clamp-1 mb-1.5">
          {name}
        </h3>
        <p className="text-darkbrown/65 text-xs leading-relaxed mb-4 line-clamp-2 flex-grow">
          {description}
        </p>

        {/* Pricing and Stock info */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex flex-col">
            <span className="text-[9px] text-darkbrown/40 uppercase tracking-widest font-mono">Retail Price</span>
            <span className="text-lg font-bold text-rosegold font-sans">
              ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-cream/70 border border-beige px-2.5 py-1 rounded-lg">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                inStock ? 'bg-rosegold animate-pulse' : 'bg-red-405'
              }`}
            />
            <span
              className={`text-[10px] font-semibold tracking-wide ${
                inStock ? 'text-rosegold' : 'text-red-455'
              }`}
            >
              {inStock ? `${stock} pieces` : 'Sold Out'}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          disabled={!inStock}
          className="w-full py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer disabled:cursor-not-allowed
            bg-rosegold hover:bg-rosegold/90 text-white border border-transparent shadow-sm disabled:bg-beige disabled:text-darkbrown/40"
        >
          {inStock ? 'Inquire Details' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
}
