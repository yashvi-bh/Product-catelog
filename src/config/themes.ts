export interface JewelryTheme {
  id: string;
  name: string;
  category: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    border: string;
    buttonBg: string;
    buttonText: string;
    iconColor: string;
  };
  background: {
    type: 'gradient' | 'solid' | 'image';
    value: string;
  };
  typography: {
    fontFamily: string;
    headingFont: string;
  };
  effects: {
    shadowColor: string;
    shadowIntensity: 'light' | 'medium' | 'strong';
    sparkleEffect: boolean;
  };
  tagline: string;
  icon: string;
}

export const JEWELRY_THEMES: Record<string, JewelryTheme> = {
  lotus: {
    id: 'lotus',
    name: 'Lotus Collection',
    category: 'Lotus',
    colors: {
      primary: '#5B263C', // Vibrant Lotus Pink
      secondary: '#FFF0F3', // Soft Pink Cream (Surface/Secondary)
      accent: '#B83E58', // Deep Plum/Rose Accent for text/contrast highlights
      background: '#FFF6F8', // Soft light pink-white background
      text: '#2B1419', // Dark Cherry/Plum Brown for extremely high readability (contrast ratio > 10:1)
      border: '#F4C2CC', // Delicate Rose Gold/Pink border
      buttonBg: '#E25B7B',
      buttonText: '#FFFFFF', // High contrast white text on buttons
      iconColor: '#E25B7B',
    },
    background: {
      type: 'gradient',
      value: 'linear-gradient(180deg, #FFF0F3 0%, #FFF9FA 100%)',
    },
    typography: {
      fontFamily: 'var(--font-inter), sans-serif',
      headingFont: 'var(--font-playfair), Georgia, serif',
    },
    effects: {
      shadowColor: '#E25B7B',
      shadowIntensity: 'medium',
      sparkleEffect: true,
    },
    tagline: '🪷 Pure Lotus Serenity',
    icon: '🪷',
  },
};

export const DEFAULT_THEME = JEWELRY_THEMES.lotus;
