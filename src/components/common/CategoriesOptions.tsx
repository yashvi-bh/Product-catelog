'use client';

import { useThemeStore } from '@/store/themeStore';
import { useCategories } from '@/hooks/useCategories';

// Premium SVG Icons mapping for each jewelry category
const LotusIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" strokeDasharray="3 3" opacity="0.2" />
    <path d="M12 2C12 2 9 8 3 9c6 1 9 7 9 13 0-6 3-12 9-13-6-1-9-7-9-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EarringIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="12" r="3" />
    <circle cx="15" cy="12" r="3" />
    <path d="M9 9V6a3 3 0 0 1 6 0v3" />
  </svg>
);

const NecklaceIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a8 8 0 0 0-8 8c0 4 3 7 8 10 5-3 8-6 8-10a8 8 0 0 0-8-8z" />
    <circle cx="12" cy="13" r="2.5" />
  </svg>
);

const RingIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="14" r="5" />
    <path d="M12 9V5l-2.5-2h5L12 5" />
  </svg>
);

const BraceletIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="10" width="18" height="4" rx="2" />
    <path d="M7 10V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
    <path d="M7 14v2a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2" />
  </svg>
);

const PendantIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3l7 7 7-7" />
    <path d="M12 10l-3 4h6z" />
    <circle cx="12" cy="17" r="2" />
  </svg>
);

const AnkletIcon = () => (
  <svg className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12c4 2 14 2 18 0" />
    <circle cx="6" cy="13" r="1" />
    <circle cx="12" cy="14" r="1" />
    <circle cx="18" cy="13" r="1" />
  </svg>
);

const getIconComponent = (name: string) => {
  const norm = name.toLowerCase();
  if (norm.includes('earring')) return EarringIcon;
  if (norm.includes('necklace')) return NecklaceIcon;
  if (norm.includes('ring')) return RingIcon;
  if (norm.includes('bracelet')) return BraceletIcon;
  if (norm.includes('pendant')) return PendantIcon;
  if (norm.includes('anklet')) return AnkletIcon;
  return LotusIcon;
};

export default function CategoriesOptions() {
  const selectedCategory = useThemeStore((state) => state.selectedCategory);
  const setSelectedCategory = useThemeStore((state) => state.setSelectedCategory);

  const { data: categories = [], isLoading } = useCategories();

  return (
    <div className="w-full border-b border-border/40 bg-surface/85 backdrop-blur-md sticky top-[68px] z-45 transition-all duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary font-mono block mb-0.5">
              Curated Collections
            </span>
            <h2 className="text-base font-semibold text-foreground font-serif">
              Select Category
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2 w-full md:w-auto">
            {/* All Categories Option */}
            <button
              onClick={() => setSelectedCategory('')}
              className={`group relative flex items-center justify-center sm:justify-start gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border text-[10px] sm:text-xs font-semibold tracking-wide uppercase transition-all duration-300 cursor-pointer overflow-hidden ${selectedCategory === ''
                  ? 'text-white border-transparent'
                  : 'bg-white/40 text-foreground/80 border-border hover:bg-white/90 hover:text-foreground hover:border-primary/50 hover:-translate-y-0.5'
                }`}
              style={
                selectedCategory === ''
                  ? {
                    backgroundColor: 'var(--primary)',
                    borderColor: 'var(--primary)',
                    color: '#ffffff',
                    boxShadow: '0 4px 14px color-mix(in srgb, var(--primary) 25%, transparent)',
                  }
                  : {}
              }
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="flex items-center justify-center">
                <LotusIcon />
              </span>
              <span className="truncate">All</span>
            </button>

            {/* Dynamic DB Categories */}
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id || selectedCategory === cat.name;
              const Icon = getIconComponent(cat.name);
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`group relative flex items-center justify-center sm:justify-start gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border text-[10px] sm:text-xs font-semibold tracking-wide uppercase transition-all duration-300 cursor-pointer overflow-hidden ${isActive
                      ? 'text-white border-transparent'
                      : 'bg-white/40 text-foreground/80 border-border hover:bg-white/90 hover:text-foreground hover:border-primary/50 hover:-translate-y-0.5'
                    }`}
                  style={
                    isActive
                      ? {
                        backgroundColor: 'var(--primary)',
                        borderColor: 'var(--primary)',
                        color: '#ffffff',
                        boxShadow: '0 4px 14px color-mix(in srgb, var(--primary) 25%, transparent)',
                      }
                      : {}
                  }
                >
                  <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="flex items-center justify-center">
                    {cat.icon ? <span>{cat.icon}</span> : <Icon />}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

