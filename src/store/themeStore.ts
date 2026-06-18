import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      selectedCategory: '',
      setSelectedCategory: (category: string) => {
        set({ selectedCategory: category });
      },
    }),
    {
      name: 'jewelry-theme-storage',
    }
  )
);
